"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Alert, Button, FormControl, InputLabel, MenuItem, Select, Slider, Stack, Typography } from "@mui/material";
import { trackTool } from "@/app/analytics";
import ServerVoiceControls, { useServerVoice } from "@/components/free-tts/server-voice";

type VoiceOption = { id: string; name: string; lang: string; local: boolean };

export function useDeviceSpeech() {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [voiceId, setVoiceId] = useState("");
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState("");
  const active = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const sync = () => {
      const list = (window.speechSynthesis?.getVoices() ?? [])
        .map((voice) => ({
          id: voice.voiceURI,
          name: `${voice.name}${voice.localService ? " · Device" : " · Online"}`,
          lang: voice.lang,
          local: voice.localService,
        }))
        .sort((a, b) => Number(b.local) - Number(a.local) || a.lang.localeCompare(b.lang));
      setVoices(list);
      setVoiceId((current) => (
        list.some((voice) => voice.id === current)
          ? current
          : list.find((voice) => voice.local && voice.lang.toLowerCase().startsWith("en"))?.id
            || list.find((voice) => voice.lang.toLowerCase().startsWith("en"))?.id
            || list.find((voice) => voice.local)?.id
            || list[0]?.id
            || ""
      ));
    };
    sync();
    window.speechSynthesis?.addEventListener("voiceschanged", sync);
    return () => {
      window.speechSynthesis?.removeEventListener("voiceschanged", sync);
      active.current = null;
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stop() {
    active.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setPaused(false);
  }

  function speak(text: string, options: { voiceId?: string; onEnd?: () => void } = {}) {
    const value = text.trim();
    if (!value) {
      setError("Add some text before playing.");
      trackTool({ name: "tool_error", reason: "playback" });
      return;
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setError("This browser does not support speech playback.");
      trackTool({ name: "tool_error", reason: "unsupported" });
      return;
    }
    stop();
    setError("");
    const utterance = new SpeechSynthesisUtterance(value.slice(0, 20000));
    const selected = window.speechSynthesis.getVoices().find((voice) => voice.voiceURI === (options.voiceId || voiceId));
    if (selected) {
      utterance.voice = selected;
      utterance.lang = selected.lang;
    }
    utterance.rate = rate;
    active.current = utterance;
    utterance.onstart = () => {
      if (active.current !== utterance) return;
      setSpeaking(true);
      trackTool({ name: "tool_play_success", engine: "device" });
    };
    utterance.onend = () => {
      if (active.current !== utterance) return;
      active.current = null;
      setSpeaking(false);
      setPaused(false);
      options.onEnd?.();
    };
    utterance.onerror = (event) => {
      if (active.current !== utterance) return;
      active.current = null;
      setSpeaking(false);
      setPaused(false);
      if (event.error === "interrupted" || event.error === "canceled") return;
      setError("Playback failed. Choose a device voice, check the sound output, or try a shorter section.");
      trackTool({ name: "tool_error", reason: "playback" });
    };
    window.speechSynthesis.speak(utterance);
  }

  function pause() {
    if (!speaking) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  }

  return { voices, voiceId, setVoiceId, rate, setRate, speaking, paused, error, setError, speak, stop, pause };
}

export default function SpeechControls({
  speech,
  text,
  label = "Play",
  filename = "speech.mp3",
}: {
  speech: ReturnType<typeof useDeviceSpeech>;
  text: string;
  label?: string;
  filename?: string;
}) {
  const [engine, setEngine] = useState<"server" | "browser">("server");
  const engineLabel = useId();
  const stopDevice = useCallback(() => speech.stop(), [speech]);
  const server = useServerVoice(stopDevice);
  const stopServer = server.stop;
  useEffect(() => {
    stopServer();
  }, [text, stopServer]);
  return (
    <Stack spacing={1.5}>
      <FormControl fullWidth size="small">
        <InputLabel id={engineLabel}>Speech engine</InputLabel>
        <Select
          labelId={engineLabel}
          label="Speech engine"
          value={engine}
          onChange={(event) => {
            speech.stop();
            server.stop();
            setEngine(event.target.value as "server" | "browser");
          }}
        >
          <MenuItem value="server">Microsoft neural voice · Online server voice (recommended)</MenuItem>
          <MenuItem value="browser">Browser voice · Device or online system voice</MenuItem>
        </Select>
      </FormControl>
      {engine === "server" ? <ServerVoiceControls server={server} text={text} filename={filename} /> : <BrowserControls speech={speech} text={text} label={label} />}
    </Stack>
  );
}

function BrowserControls({
  speech,
  text,
  label,
}: {
  speech: ReturnType<typeof useDeviceSpeech>;
  text: string;
  label: string;
}) {
  return (
    <Stack spacing={1.5}>
      <FormControl fullWidth size="small">
        <InputLabel id="device-voice-label">Browser voice</InputLabel>
        <Select
          labelId="device-voice-label"
          label="Browser voice"
          value={speech.voiceId}
          onChange={(event) => speech.setVoiceId(event.target.value)}
          disabled={!speech.voices.length}
        >
          {speech.voices.map((voice) => (
            <MenuItem key={voice.id} value={voice.id}>{voice.name} ({voice.lang})</MenuItem>
          ))}
        </Select>
      </FormControl>
      <Typography variant="caption" color="text.secondary">
        Voices marked Device use local speech. Voices marked Online may send the text to a speech service.
        Speed: {speech.rate.toFixed(1)}x
      </Typography>
      <Slider aria-label="Playback speed" min={0.5} max={2} step={0.1} value={speech.rate} onChange={(_, value) => speech.setRate(value as number)} />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="contained" onClick={() => speech.speak(text)} disabled={!text.trim()}>{speech.speaking ? "Restart" : label}</Button>
        <Button variant="outlined" onClick={speech.pause} disabled={!speech.speaking}>{speech.paused ? "Resume" : "Pause"}</Button>
        <Button variant="outlined" onClick={speech.stop} disabled={!speech.speaking}>Stop</Button>
      </Stack>
      {speech.error && <Alert severity="warning">{speech.error}</Alert>}
    </Stack>
  );
}
