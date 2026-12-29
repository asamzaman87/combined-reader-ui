"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Slider,
  Stack,
  Typography,
} from "@mui/material";
import { trackTool } from "@/app/analytics";
import { VOICE_CATALOG, voiceLabel as catalogVoiceLabel, type CatalogVoice } from "@/lib/server-voice/voice-catalog";
import { useVoiceCatalog } from "@/lib/use-voice-catalog";
import { requestSpeech } from "@/lib/speech-client";

export function serverVoices(voices: readonly CatalogVoice[]): readonly { id: string; label: string }[] {
  return voices.map((voice) => ({
    id: voice.id,
    label: `${catalogVoiceLabel(voice)} · Microsoft neural voice${voice.id === "en-US-AvaMultilingualNeural" ? " (recommended)" : ""}`,
  }));
}

export const SERVER_VOICES = serverVoices(VOICE_CATALOG);

export const SERVER_MAX_CHARS = 5000;

const ERRORS: Record<string, string> = {
  empty_text: "Add some text before generating audio.",
  text_too_long: `Server voice supports up to ${SERVER_MAX_CHARS.toLocaleString()} characters at a time. Shorten the text or choose a browser voice.`,
  quota_exhausted: "The server voice has reached its daily limit. Choose a browser voice to keep listening on this device.",
  rate_limited: "Too many server voice requests. Wait a minute and try again, or choose a browser voice.",
  busy: "The server voice is busy. Try again shortly, or choose a browser voice.",
  quota_unavailable: "The server voice is unavailable right now. Choose a browser voice to listen on this device.",
  timeout: "The server voice took too long to respond. Try a shorter passage, or choose a browser voice.",
  provider_restricted: "The server voice is unavailable right now. Choose a browser voice to listen on this device.",
  provider_failed: "The server voice could not generate audio. Try again, or choose a browser voice.",
  invalid_audio: "The server voice returned audio that could not be played. Try again, or choose a browser voice.",
  verification_failed: "Please complete the verification check to generate audio.",
  verification_required: "Please complete the verification check to generate audio.",
  disabled: "The server voice is turned off. Choose a browser voice to listen on this device.",
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function useServerVoice(onBeforePlay?: () => void) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const [voice, setVoice] = useState<string>(SERVER_VOICES[0].id);
  const [rate, setRate] = useState(1);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [fileSize, setFileSize] = useState(0);
  const [sourceText, setSourceText] = useState("");

  const voices = useVoiceCatalog();
  const requestedRef = useRef<string | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("voice");
    if (requested && VOICE_CATALOG.some((voice) => voice.id === requested)) setVoice(requested);
    else requestedRef.current = requested;
  }, []);

  useEffect(() => {
    if (voices === VOICE_CATALOG) return;
    const available = (id: string) => voices.some((item) => item.id === id);
    const requested = requestedRef.current;
    requestedRef.current = null;
    setVoice((current) => {
      if (requested && current === SERVER_VOICES[0].id && available(requested)) return requested;
      return available(current) ? current : SERVER_VOICES[0].id;
    });
  }, [voices]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const clearAudio = useCallback(() => {
    audioRef.current?.pause();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    blobRef.current = null;
    setReady(false);
    setPlaying(false);
    setPosition(0);
    setDuration(0);
    setFileSize(0);
  }, []);

  const stop = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setLoading(false);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlaying(false);
    setPosition(0);
  }, []);

  const generate = useCallback(async (text: string, options: { play?: boolean; voice?: string; style?: string; pitch?: string; rate?: string } = {}) => {
    const value = text.trim();
    setError("");
    if (!value) {
      setError(ERRORS.empty_text);
      return null;
    }
    if (value.length > SERVER_MAX_CHARS) {
      setError(ERRORS.text_too_long);
      trackTool({ name: "tool_error", reason: "quota_exhausted" });
      return null;
    }
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    onBeforePlay?.();
    audioRef.current?.pause();
    setPlaying(false);
    setLoading(true);
    try {
      const response = await requestSpeech({
        text: value,
        voice: options.voice || voice,
        rate: options.rate || "1",
        ...(options.style ? { style: options.style } : {}),
        ...(options.pitch ? { pitch: options.pitch } : {}),
      }, controller.signal);
      if (!response.ok) {
        const data = await response.json().catch(() => ({})) as { error?: string };
        const code = data.error || "provider_failed";
        setError(ERRORS[code] || ERRORS.provider_failed);
        trackTool({ name: "tool_error", reason: code === "quota_exhausted" ? "quota_exhausted" : "provider_failed" });
        return null;
      }
      const type = response.headers.get("content-type") || "";
      const blob = await response.blob();
      if (!type.includes("audio/mpeg") || blob.size < 100) {
        setError(ERRORS.invalid_audio);
        trackTool({ name: "tool_error", reason: "provider_failed" });
        return null;
      }
      if (controller.signal.aborted) return null;
      clearAudio();
      const url = URL.createObjectURL(new Blob([blob], { type: "audio/mpeg" }));
      urlRef.current = url;
      blobRef.current = blob;
      setFileSize(blob.size);
      setSourceText(value);
      setReady(true);
      trackTool({ name: "audio_source", source: "generation" });
      const audio = audioRef.current;
      if (audio) {
        audio.src = url;
        audio.playbackRate = rate;
        audio.load();
        if (options.play !== false) {
          try {
            await audio.play();
          } catch {
            setError("Audio was generated. Press Play to listen.");
          }
        }
      }
      return blob;
    } catch (failure) {
      if ((failure as Error)?.name === "AbortError") return null;
      setError(ERRORS.provider_failed);
      trackTool({ name: "tool_error", reason: "provider_failed" });
      return null;
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, [clearAudio, onBeforePlay, rate, voice]);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !urlRef.current) return;
    if (audio.paused) {
      onBeforePlay?.();
      try {
        await audio.play();
      } catch {
        setError("Playback failed. Check your audio output and try again.");
      }
    } else {
      audio.pause();
    }
  }, [onBeforePlay]);

  const seek = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setPosition(value);
  }, []);

  const changeRate = useCallback((value: number) => {
    setRate(value);
    if (audioRef.current) audioRef.current.playbackRate = value;
  }, []);

  const download = useCallback((filename = "speech.mp3") => {
    const blob = blobRef.current;
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    trackTool({ name: "export_success", format: "mp3" });
  }, []);

  const attach = useCallback((element: HTMLAudioElement | null) => {
    audioRef.current = element;
    // Switching speech engines remounts the player, so restore the generated clip.
    if (element && urlRef.current && element.getAttribute("src") !== urlRef.current) {
      element.src = urlRef.current;
    }
  }, []);

  return {
    voices,
    voice,
    setVoice,
    rate,
    changeRate,
    loading,
    playing,
    setPlaying,
    error,
    setError,
    ready,
    duration,
    setDuration,
    position,
    setPosition,
    fileSize,
    sourceText,
    generate,
    toggle,
    seek,
    stop,
    download,
    clearAudio,
    attach,
  };
}

export type ServerVoiceState = ReturnType<typeof useServerVoice>;

export default function ServerVoiceControls({
  server,
  text,
  filename = "speech.mp3",
  showVoice = true,
  voiceLabel = "Voice",
}: {
  server: ServerVoiceState;
  text: string;
  filename?: string;
  showVoice?: boolean;
  voiceLabel?: string;
}) {
  const stale = server.ready && server.sourceText !== text.trim();
  const labelId = useId();
  const sortedVoices = useMemo(() => [...server.voices]
    .sort((a, b) => (a.language === "English" ? 0 : 1) - (b.language === "English" ? 0 : 1) || a.language.localeCompare(b.language)), [server.voices]);
  return (
    <Stack spacing={1.5}>
      <Typography variant="body2" color="text.secondary">
        Microsoft neural voices are generated by Microsoft’s speech service in the language of the selected voice. Changing the voice keeps the text you entered. Selecting “Generate and play” or downloading sends the text to that service. <Link href="/privacy-policy">Privacy policy</Link> These voices are separate from ChatGPT voices and from recorded extension samples.
      </Typography>
      {showVoice && (
        <FormControl fullWidth size="small">
          <InputLabel id={labelId}>{voiceLabel}</InputLabel>
          <Select
            labelId={labelId}
            label={voiceLabel}
            value={server.voice}
            onChange={(event) => {
              server.setVoice(event.target.value);
              trackTool({ name: "preset_selected", preset: event.target.value });
            }}
          >
            {sortedVoices.map((voice) => (
                <MenuItem key={voice.id} value={voice.id}>
                  {catalogVoiceLabel(voice)}{voice.id === "en-US-AvaMultilingualNeural" ? " (recommended)" : ""}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
      )}
      <Box px={1}>
        <Typography variant="caption" color="text.secondary" id="server-speed-label">
          Playback speed: {server.rate.toFixed(2).replace(/0$/, "")}x · {formatTime(server.position)} / {formatTime(server.duration)}
        </Typography>
        <Slider
          aria-label="Playback position"
          min={0}
          max={server.duration || 0}
          step={0.1}
          value={Math.min(server.position, server.duration || 0)}
          onChange={(_, value) => server.seek(value as number)}
          disabled={!server.ready}
          size="small"
        />
        <Slider
          aria-label="Playback speed"
          min={0.5}
          max={2}
          step={0.25}
          value={server.rate}
          onChange={(_, value) => server.changeRate(value as number)}
          size="small"
        />
      </Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="contained" onClick={() => server.generate(text)} disabled={!text.trim() || server.loading}>
          {server.loading ? "Generating…" : server.ready ? "Generate again and play" : "Generate and play"}
        </Button>
        <Button variant="outlined" onClick={server.toggle} disabled={!server.ready || stale}>
          {server.playing ? "Pause" : "Play"}
        </Button>
        <Button variant="outlined" onClick={server.stop} disabled={!server.ready && !server.loading}>
          Stop
        </Button>
        <Button variant="outlined" onClick={() => server.download(filename)} disabled={!server.ready || stale}>
          Download MP3
        </Button>
      </Stack>
      {server.ready && (
        <Typography variant="caption" color="text.secondary" role="status">
          MP3 ready · {server.fileSize.toLocaleString()} bytes · audio/mpeg
          {stale ? " · The text changed. Generate again to update the audio." : ""}
        </Typography>
      )}
      {server.error && <Alert severity="warning">{server.error}</Alert>}
      <audio
        ref={server.attach}
        preload="none"
        onPlay={() => {
          server.setPlaying(true);
          trackTool({ name: "tool_play_success", engine: "server" });
        }}
        onPause={() => server.setPlaying(false)}
        onEnded={() => {
          server.setPlaying(false);
          server.setPosition(0);
        }}
        onTimeUpdate={(event) => server.setPosition(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          server.setDuration(event.currentTarget.duration);
          event.currentTarget.playbackRate = server.rate;
        }}
        onError={() => {
          if (server.ready) {
            server.setError("Playback failed. Generate the audio again or choose a browser voice.");
            trackTool({ name: "tool_error", reason: "playback" });
          }
        }}
        style={{ display: "none" }}
      />
    </Stack>
  );
}
