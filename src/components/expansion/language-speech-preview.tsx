"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Alert, Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { requestSpeech } from "@/lib/speech-client";

export type PreviewVoice = { id: string; label: string; locale: string };

const ERRORS: Record<string, string> = {
  empty_text: "Add some text before generating audio.",
  text_too_long: "This text is longer than 5,000 characters. Shorten it and try again.",
  quota_exhausted: "The speech service has reached its daily limit. Try again later, or use the device voice preview.",
  rate_limited: "Too many requests. Wait a minute and try again, or use the device voice preview.",
  busy: "The speech service is busy. Try again shortly, or use the device voice preview.",
  timeout: "The speech service took too long. Try a shorter passage.",
  unsupported_voice: "That voice is not available. Choose another voice.",
  unsupported_rate: "That speed is not available. Choose another speed.",
  verification_failed: "Please complete the verification check to generate audio.",
  verification_required: "Please complete the verification check to generate audio.",
  disabled: "Online speech generation is turned off right now. Use the device voice preview if a matching voice is installed.",
};

export default function LanguageSpeechPreview({
  initialVoice, onVoice,
  labels,
  initialText,
  voices,
  direction,
  lang,
  languageName,
  filename,
  sourceLabel = "Microsoft neural voice",
  textLabel = "Text to read (editable)",
}: {
  initialVoice?: string;
  onVoice?: (voice:string)=>void;
  labels?: Record<string,string>;
  initialText: string;
  voices: PreviewVoice[];
  direction: "ltr" | "rtl";
  lang: string;
  languageName: string;
  filename: string;
  sourceLabel?: string;
  textLabel?: string;
}) {
  const [text, setText] = useState(initialText);
  useEffect(()=>{ setText(initialText); },[initialText]);
  const [voice, setVoice] = useState(initialVoice || voices[0]?.id || "");
  const [rate, setRate] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [clip, setClip] = useState<{ url: string; blob: Blob; text: string; voice: string; rate: string } | null>(null);
  const [deviceStatus, setDeviceStatus] = useState("");
  const [deviceVoices, setDeviceVoices] = useState<SpeechSynthesisVoice[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef("");
  const device = useRef<SpeechSynthesisUtterance | null>(null);
  const voiceId = useId();
  const rateId = useId();
  const selected = voices.find((item) => item.id === voice) || voices[0];

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); };
    const load = () => setDeviceVoices(synth.getVoices());
    load();
    synth.addEventListener("voiceschanged", load);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      device.current = null;
      synth.cancel();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function generate() {
    const value = text.trim();
    setError("");
    if (!value) {
      setError(labels?.empty || ERRORS.empty_text);
      return;
    }
    if (!selected) {
      setError(labels?.error || "No Microsoft voice is listed for this language.");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const response = await requestSpeech({ text: value, voice: selected.id, locale: selected.locale, rate }, controller.signal);
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(ERRORS[data.error || ""] || labels?.error || "Audio could not be generated. Try again, or use the device voice preview.");
        return;
      }
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      if (!(response.headers.get("content-type") || "").includes("audio/mpeg") || blob.size < 100) {
        setError(labels?.error || "The generated file could not be played.");
        return;
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(new Blob([blob], { type: "audio/mpeg" }));
      urlRef.current = url;
      setClip({ url, blob, text: value, voice: selected.id, rate });
      window.setTimeout(() => void audio.current?.play().catch(() => undefined), 50);
    } catch {
      if (controller.signal.aborted) return;
      setError(labels?.error || "Audio could not be generated. Check your connection and try again, or use the device voice preview.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  function download() {
    if (!clip) return;
    const url = URL.createObjectURL(clip.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${filename}.mp3`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const localePrefix = (selected?.locale || lang).split("-")[0].toLowerCase();
  const matchingDevice = deviceVoices.filter((item) => item.lang.toLowerCase().replace("_", "-").startsWith(localePrefix));

  function stopDevice() {
    const active = device.current;
    device.current = null;
    window.speechSynthesis?.cancel();
    if (active) setDeviceStatus("");
  }

  function playDevice() {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      setDeviceStatus(labels?.unavailable || "This browser does not provide device speech playback.");
      return;
    }
    const value = text.trim();
    if (!value) {
      setDeviceStatus(labels?.empty || ERRORS.empty_text);
      return;
    }
    if (!matchingDevice.length) {
      setDeviceStatus(labels?.unavailable || `No ${languageName} device voice is available in this browser. Install a ${languageName} voice in your operating system, or use online generation with a Microsoft voice.`);
      return;
    }
    stopDevice();
    document.querySelectorAll("audio").forEach((item) => item.pause());
    const utterance = new SpeechSynthesisUtterance(value);
    const chosen = matchingDevice.find((item) => item.lang.toLowerCase().replace("_", "-") === selected?.locale.toLowerCase()) || matchingDevice[0];
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
    utterance.rate = Number(rate) || 1;
    device.current = utterance;
    utterance.onend = () => {
      if (device.current !== utterance) return;
      device.current = null;
      setDeviceStatus(labels ? "" : `Finished the device voice preview with ${chosen.name}.`);
    };
    utterance.onerror = (event) => {
      if (device.current !== utterance) return;
      device.current = null;
      if (event.error === "interrupted" || event.error === "canceled") {
        setDeviceStatus("");
        return;
      }
      setDeviceStatus(labels?.unavailable || "The device voice could not play this passage.");
    };
    setDeviceStatus(labels ? labels.device+" · "+chosen.name : `Playing the device voice preview with ${chosen.name} (${chosen.lang}). This is a device voice, not Microsoft speech and not a ChatGPT recording.`);
    synth.speak(utterance);
  }

  const stale = clip && (clip.text !== text.trim() || clip.voice !== voice || clip.rate !== rate);

  return (
    <Stack spacing={2}>
      <TextField
        label={textLabel}
        multiline
        minRows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        inputProps={{ dir: direction, lang, maxLength: 5000, style: { textAlign: direction === "rtl" ? "right" : "left" } }}
        helperText={labels ? text.length+" / 5,000" : `${text.length.toLocaleString()} / 5,000 characters.`}
      />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel id={voiceId}>Voice</InputLabel>
          <Select labelId={voiceId} label="Voice" value={voice} onChange={(event) => {setVoice(String(event.target.value));onVoice?.(String(event.target.value));}}>
            {voices.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id={rateId}>Speed</InputLabel>
          <Select labelId={rateId} label="Speed" value={rate} onChange={(event) => setRate(String(event.target.value))}>
            <MenuItem value="0.75">0.75×</MenuItem>
            <MenuItem value="1">1×</MenuItem>
            <MenuItem value="1.25">1.25×</MenuItem>
            <MenuItem value="1.5">1.5×</MenuItem>
          </Select>
        </FormControl>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {labels?labels.consent:<>Online generation uses {sourceLabel} and starts only when you select Generate and play. The text in the editor is sent to Microsoft’s speech service for that request. Generated audio can be downloaded as an MP3.</>}
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="contained" onClick={() => void generate()} disabled={loading || !text.trim()}>
          {loading ? "Generating…" : clip ? "Generate again" : "Generate and play"}
        </Button>
        <Button variant="outlined" onClick={download} disabled={!clip || Boolean(stale)}>Download MP3</Button>
        <Button variant="outlined" onClick={playDevice}>Play device voice preview</Button>
        <Button variant="text" onClick={() => { stopDevice(); audio.current?.pause(); }}>Stop</Button>
      </Stack>
      {clip && (
        <Box>
          <audio ref={audio} controls preload="none" src={clip.url} aria-label={labels?labels.audio+" · "+languageName:`${sourceLabel} audio for ${languageName}`} onPlay={() => stopDevice()} style={{ width: "100%" }} />
          <Typography variant="caption" component="p" color="text.secondary">
            {labels?<>Microsoft · {clip.rate}× · MP3</>:<>Generated with {voices.find((item) => item.id === clip.voice)?.label || clip.voice} at {clip.rate}× · {sourceLabel} · MP3</>}
            {stale ? labels?.stale || " · The text, voice or speed changed. Generate again to update this audio." : ""}
          </Typography>
        </Box>
      )}
      {error && <Alert severity="warning">{error}</Alert>}
      {deviceStatus && <Typography role="status" variant="body2">{deviceStatus}</Typography>}
      <Typography variant="caption" color="text.secondary">
        {labels ? matchingDevice.map(v=>v.name).join(", ") : matchingDevice.length
          ? `Device voices available for ${languageName}: ${matchingDevice.map((item) => item.name).join(", ")}.`
          : `Device voices are listed here after the browser reports them. If no ${languageName} device voice is installed, the device preview reports that limitation.`}
      </Typography>
    </Stack>
  );
}
