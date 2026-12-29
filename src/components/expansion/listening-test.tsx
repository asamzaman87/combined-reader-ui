"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { trackTool } from "@/app/analytics";
import { VOICE_BY_ID, voiceLabel } from "@/lib/server-voice/voice-catalog";
import { requestSpeech, requestSpeechBatch } from "@/lib/speech-client";

export type ListeningOption = {
  key: string;
  voice: string;
  label?: string;
  style?: string;
  pitch?: string;
  rate?: string;
  note?: string;
};

type Clip = {
  url: string;
  blob: Blob;
  text: string;
  duration: number;
  rms: number;
  size: number;
};

const ERRORS: Record<string, string> = {
  empty_text: "Add some text before generating audio.",
  text_too_long: "This text is longer than 5,000 characters. Shorten it and try again.",
  quota_exhausted: "The speech service has reached its daily limit. Try again later.",
  rate_limited: "Too many requests. Wait a minute and try again.",
  busy: "The speech service is busy. Try again shortly.",
  timeout: "The speech service took too long. Try a shorter passage.",
  unsupported_voice: "That voice is not available. Choose another voice.",
  unsupported_style: "That speaking style is not available for this voice.",
  verification_failed: "Please complete the verification check to generate audio.",
  verification_required: "Please complete the verification check to generate audio.",
  disabled: "Online speech generation is turned off right now.",
};

const BATCH_MAX_CHARS = 5000;
const BATCH_LOADING = "__batch__";

const BATCH_ERRORS: Record<string, string> = {
  ...ERRORS,
  text_too_long: "Each reading counts toward the combined limit of 5,000 characters. Shorten the text or generate one reading at a time.",
  too_many_parts: "Too many parts. Generate fewer parts at a time.",
};

function speechBody(option: ListeningOption, text: string) {
  return {
    text,
    voice: option.voice,
    locale: VOICE_BY_ID.get(option.voice)?.locale,
    rate: option.rate || "1",
    ...(option.style ? { style: option.style } : {}),
    ...(option.pitch ? { pitch: option.pitch } : {}),
  };
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.round(seconds * 10) / 10;
  return `${whole.toFixed(1)} s`;
}

async function measure(blob: Blob) {
  const Context = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Context) return { duration: 0, rms: 0 };
  const context = new Context();
  try {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    let sum = 0;
    let count = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        if (Math.abs(data[i]) > 0.01) {
          sum += data[i] * data[i];
          count++;
        }
      }
    }
    return { duration: buffer.duration, rms: count ? Math.sqrt(sum / count) : 0 };
  } catch {
    return { duration: 0, rms: 0 };
  } finally {
    void context.close();
  }
}

function optionName(option: ListeningOption) {
  if (option.label) return option.label;
  const voice = VOICE_BY_ID.get(option.voice);
  const base = voice ? voiceLabel(voice) : option.voice;
  const extras = [
    option.style ? `${option.style} style` : "",
    option.pitch && option.pitch !== "default" ? `pitch ${option.pitch}` : "",
    option.rate && option.rate !== "1" ? `speed ${option.rate}x` : "",
  ].filter(Boolean);
  return extras.length ? `${base} · ${extras.join(" · ")}` : base;
}

export default function ListeningTest({
  initialText,
  options,
  direction = "ltr",
  lang,
  textLabel = "Text to read",
  filename = "listening-test",
  matchLoudnessDefault = true,
  toolHref = "/free-text-to-speech",
  toolLabel = "Open the free text to speech tool",
}: {
  initialText: string;
  options: ListeningOption[];
  direction?: "ltr" | "rtl";
  lang?: string;
  textLabel?: string;
  filename?: string;
  matchLoudnessDefault?: boolean;
  toolHref?: string;
  toolLabel?: string;
}) {
  const [text, setText] = useState(initialText);
  const [clips, setClips] = useState<Record<string, Clip>>({});
  const [loading, setLoading] = useState("");
  const [batchError, setBatchError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [playing, setPlaying] = useState("");
  const [match, setMatch] = useState(matchLoudnessDefault);
  const players = useRef<Record<string, HTMLAudioElement | null>>({});
  const urls = useRef<string[]>([]);
  const requests = useRef<Record<string, AbortController>>({});
  const loudnessId = useId();

  useEffect(() => {
    const currentPlayers = players.current;
    const currentRequests = requests.current;
    const currentUrls = urls.current;
    return () => {
      Object.values(currentRequests).forEach((request) => request.abort());
      Object.values(currentPlayers).forEach((audio) => audio?.pause());
      currentUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const gains = (() => {
    const levels = Object.values(clips).map((clip) => clip.rms).filter((value) => value > 0);
    const target = levels.length ? Math.min(...levels) : 0;
    const result: Record<string, number> = {};
    for (const [key, clip] of Object.entries(clips)) {
      result[key] = match && target > 0 && clip.rms > 0 ? Math.min(1, target / clip.rms) : 1;
    }
    return result;
  })();

  useEffect(() => {
    for (const [key, audio] of Object.entries(players.current)) {
      if (audio) audio.volume = gains[key] ?? 1;
    }
  });

  const accept = useCallback(async (option: ListeningOption, value: string, response: Response, signal: AbortSignal, play: boolean, messages: Record<string, string>) => {
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setErrors((current) => ({ ...current, [option.key]: messages[data.error || ""] || "Audio could not be generated. Try again." }));
      trackTool({ name: "tool_error", reason: data.error === "quota_exhausted" ? "quota_exhausted" : "provider_failed" });
      return;
    }
    const blob = await response.blob();
    if (!(response.headers.get("content-type") || "").includes("audio/mpeg") || blob.size < 100) {
      setErrors((current) => ({ ...current, [option.key]: "The generated file could not be played." }));
      return;
    }
    if (signal.aborted) return;
    const measured = await measure(blob);
    if (signal.aborted) return;
    const url = URL.createObjectURL(new Blob([blob], { type: "audio/mpeg" }));
    urls.current.push(url);
    setClips((current) => ({
      ...current,
      [option.key]: { url, blob, text: value, duration: measured.duration, rms: measured.rms, size: blob.size },
    }));
    trackTool({ name: "audio_source", source: "generation" });
    trackTool({ name: "preset_selected", preset: option.key });
    if (play) {
      window.setTimeout(() => {
        const audio = players.current[option.key];
        if (audio) void audio.play().catch(() => undefined);
      }, 50);
    }
  }, []);

  const generate = useCallback(async (option: ListeningOption, play: boolean) => {
    const value = text.trim();
    setBatchError("");
    setErrors((current) => ({ ...current, [option.key]: "" }));
    if (!value) {
      setErrors((current) => ({ ...current, [option.key]: ERRORS.empty_text }));
      return;
    }
    requests.current[option.key]?.abort();
    const controller = new AbortController();
    requests.current[option.key] = controller;
    setLoading(option.key);
    try {
      const response = await requestSpeech(speechBody(option, value), controller.signal);
      await accept(option, value, response, controller.signal, play, ERRORS);
    } catch (failure) {
      if ((failure as Error)?.name !== "AbortError") {
        setErrors((current) => ({ ...current, [option.key]: "Audio could not be generated. Check your connection and try again." }));
      }
    } finally {
      if (requests.current[option.key] === controller) {
        delete requests.current[option.key];
        setLoading((current) => (current === option.key ? "" : current));
      }
    }
  }, [accept, text]);

  function download(option: ListeningOption) {
    const clip = clips[option.key];
    if (!clip) return;
    const url = URL.createObjectURL(clip.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${filename}-${option.key}.mp3`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    trackTool({ name: "export_success", format: "mp3" });
  }

  async function generateAll() {
    const value = text.trim();
    const keys = options.map((option) => option.key);
    setBatchError("");
    if (!keys.length) return;
    setErrors((current) => ({ ...current, ...Object.fromEntries(keys.map((key) => [key, ""])) }));
    if (!value) {
      setBatchError(BATCH_ERRORS.empty_text);
      return;
    }
    if (value.length * options.length > BATCH_MAX_CHARS) {
      setBatchError(BATCH_ERRORS.text_too_long);
      return;
    }
    keys.forEach((key) => requests.current[key]?.abort());
    const controller = new AbortController();
    keys.forEach((key) => { requests.current[key] = controller; });
    setLoading(BATCH_LOADING);
    try {
      const responses = await requestSpeechBatch(options.map((option) => speechBody(option, value)), controller.signal);
      if (controller.signal.aborted) return;
      const failed = responses.find((response) => !response.ok);
      if (failed) {
        const data = (await failed.json().catch(() => ({}))) as { error?: string };
        setBatchError(BATCH_ERRORS[data.error || ""] || "Audio could not be generated. Try again.");
        trackTool({ name: "tool_error", reason: data.error === "quota_exhausted" ? "quota_exhausted" : "provider_failed" });
        return;
      }
      for (let index = 0; index < options.length; index++) {
        if (controller.signal.aborted) return;
        await accept(options[index], value, responses[index], controller.signal, false, BATCH_ERRORS);
      }
    } catch (failure) {
      if ((failure as Error)?.name !== "AbortError" && !controller.signal.aborted) {
        setBatchError("Audio could not be generated. Check your connection and try again.");
      }
    } finally {
      keys.forEach((key) => { if (requests.current[key] === controller) delete requests.current[key]; });
      setLoading((current) => (current === BATCH_LOADING ? "" : current));
    }
  }

  const selected = options[0];

  return (
    <Stack spacing={2}>
      <TextField
        label={textLabel}
        multiline
        minRows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        inputProps={{ dir: direction, lang, maxLength: 5000, style: { textAlign: direction === "rtl" ? "right" : "left" } }}
        helperText={`${text.length.toLocaleString()} / 5,000 characters. Generated audio is an MP3 file from Microsoft’s speech service.`}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        <Button variant="contained" onClick={() => void generateAll()} disabled={Boolean(loading) || !text.trim()}>
          {loading ? "Generating…" : `Generate all ${options.length} readings`}
        </Button>
        <FormControlLabel
          control={<Checkbox id={loudnessId} checked={match} onChange={(event) => setMatch(event.target.checked)} />}
          label="Match loudness during playback"
        />
        <Button variant="outlined" onClick={() => Object.values(players.current).forEach((audio) => audio?.pause())} disabled={!playing}>
          Pause
        </Button>
      </Stack>
      {batchError && <Alert severity="warning">{batchError}</Alert>}
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: options.length > 1 ? "1fr 1fr" : "1fr" } }}>
        {options.map((option) => {
          const clip = clips[option.key];
          const stale = clip && clip.text !== text.trim();
          return (
            <Box key={option.key} component="section" aria-label={optionName(option)} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, minWidth: 0 }}>
              <Typography component="p" variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>{optionName(option)}</Typography>
              {option.note && <Typography variant="body2" color="text.secondary" gutterBottom>{option.note}</Typography>}
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                <Button size="small" variant="outlined" onClick={() => void generate(option, true)} disabled={Boolean(loading) || !text.trim()}>
                  {loading === option.key || loading === BATCH_LOADING ? "Generating…" : clip ? "Generate again" : "Generate and play"}
                </Button>
                <Button size="small" variant="outlined" onClick={() => download(option)} disabled={!clip || Boolean(stale)}>
                  Download MP3
                </Button>
              </Stack>
              {clip ? (
                <>
                  <audio
                    ref={(element) => { players.current[option.key] = element; }}
                    controls
                    preload="none"
                    src={clip.url}
                    aria-label={`${optionName(option)} audio`}
                    style={{ width: "100%" }}
                    onPlay={() => {
                      Object.entries(players.current).forEach(([key, audio]) => {
                        if (key !== option.key) audio?.pause();
                      });
                      setPlaying(option.key);
                      trackTool({ name: "tool_play_success", engine: "server" });
                    }}
                    onPause={() => setPlaying((current) => (current === option.key ? "" : current))}
                    onEnded={() => setPlaying((current) => (current === option.key ? "" : current))}
                  />
                  <Typography variant="caption" color="text.secondary" component="p" role="status">
                    Duration {formatTime(clip.duration)} · {clip.size.toLocaleString()} bytes · MP3
                    {match && gains[option.key] < 0.999 ? ` · playback volume reduced to ${Math.round(gains[option.key] * 100)}% to match loudness` : ""}
                    {stale ? " · The text changed. Generate again to update this audio." : ""}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" component="p">
                    Transcript: <span dir={direction} lang={lang}>{clip.text}</span>
                  </Typography>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">Audio appears here after you generate it.</Typography>
              )}
              {errors[option.key] && <Alert severity="warning" sx={{ mt: 1 }}>{errors[option.key]}</Alert>}
            </Box>
          );
        })}
      </Box>
      {selected && (
        <Typography variant="body2">
          <Link href={`${toolHref}?voice=${encodeURIComponent(selected.voice)}`}>{toolLabel} with {VOICE_BY_ID.get(selected.voice)?.name || "this voice"} selected</Link>
        </Typography>
      )}
    </Stack>
  );
}
