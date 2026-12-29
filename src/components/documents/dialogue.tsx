"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, FormControl, InputLabel, MenuItem, Select, Slider, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import { trackTool } from "@/app/analytics";
import { SERVER_MAX_CHARS, SERVER_VOICES, serverVoices } from "@/components/free-tts/server-voice";
import { VOICE_BY_ID, VOICE_CATALOG } from "@/lib/server-voice/voice-catalog";
import { requestSpeechBatch } from "@/lib/speech-client";
import { useVoiceCatalog } from "@/lib/use-voice-catalog";

type Line = { speaker: "A" | "B"; text: string };

const ERRORS: Record<string, string> = {
  verification_failed: "Please complete the verification check to generate audio.",
  verification_required: "Please complete the verification check to generate audio.",
  text_too_long: "The combined total of all parts is limited to 5,000 characters. Shorten the text and try again.",
  too_many_parts: "Too many parts. Generate fewer parts at a time.",
};

const INITIAL: Line[] = [
  { speaker: "A", text: "Did the last ferry leave already?" },
  { speaker: "B", text: "Yes, at dusk. Nina found a second route home." },
  { speaker: "A", text: "Then we should follow the path beside the harbour." },
  { speaker: "B", text: "Good idea. Bring the map!" },
];

export default function Dialogue() {
  const [lines, setLines] = useState(INITIAL);
  const [engine, setEngine] = useState<"server" | "browser">("server");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceA, setVoiceA] = useState("");
  const [voiceB, setVoiceB] = useState("");
  const [serverA, setServerA] = useState<string>(SERVER_VOICES[0].id);
  const [serverB, setServerB] = useState<string>(SERVER_VOICES[1].id);
  const [rate, setRate] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [downloadSize, setDownloadSize] = useState(0);
  const [paused, setPaused] = useState(false);
  const [generatedFor, setGeneratedFor] = useState("");
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const request = useRef<AbortController | null>(null);
  const url = useRef<string | null>(null);
  const catalog = useVoiceCatalog();
  const options = useMemo(() => catalog === VOICE_CATALOG ? SERVER_VOICES : serverVoices(catalog), [catalog]);
  const handoff = useRef<{ A?: string; B?: string }>({});

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("ai-readers-dialogue-handoff");
      if (!saved) return;
      sessionStorage.removeItem("ai-readers-dialogue-handoff");
      const data = JSON.parse(saved) as { lines?: Line[]; voiceA?: string; voiceB?: string };
      const lines = (data.lines || [])
        .filter((line) => line && (line.speaker === "A" || line.speaker === "B") && typeof line.text === "string")
        .slice(0, 12)
        .map((line) => ({ speaker: line.speaker, text: line.text.slice(0, 500) }));
      if (lines.length) setLines(lines);
      if (data.voiceA && VOICE_BY_ID.has(data.voiceA)) setServerA(data.voiceA);
      else if (data.voiceA) handoff.current.A = data.voiceA;
      if (data.voiceB && VOICE_BY_ID.has(data.voiceB)) setServerB(data.voiceB);
      else if (data.voiceB) handoff.current.B = data.voiceB;
    } catch {
      // Keep the default dialogue if stored data cannot be read.
    }
  }, []);

  useEffect(() => {
    if (catalog === VOICE_CATALOG) return;
    const available = (id: string) => catalog.some((voice) => voice.id === id);
    const { A, B } = handoff.current;
    handoff.current = {};
    setServerA((current) => {
      if (A && current === SERVER_VOICES[0].id && available(A)) return A;
      return available(current) ? current : SERVER_VOICES[0].id;
    });
    setServerB((current) => {
      if (B && current === SERVER_VOICES[1].id && available(B)) return B;
      return available(current) ? current : (catalog[1] || catalog[0]).id;
    });
  }, [catalog]);

  useEffect(() => {
    const sync = () => {
      const list = window.speechSynthesis?.getVoices() ?? [];
      setVoices(list);
      const local = list.filter((voice) => voice.localService && voice.lang.toLowerCase().startsWith("en"));
      const english = list.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
      const pool = local.length >= 2 ? local : english.length >= 2 ? english : list;
      setVoiceA((value) => value || pool[0]?.voiceURI || "");
      setVoiceB((value) => value || pool.find((voice) => voice.voiceURI !== pool[0]?.voiceURI)?.voiceURI || pool[0]?.voiceURI || "");
    };
    sync();
    window.speechSynthesis?.addEventListener("voiceschanged", sync);
    const element = audio.current;
    return () => {
      run.current += 1;
      request.current?.abort();
      element?.pause();
      if (url.current) URL.revokeObjectURL(url.current);
      window.speechSynthesis?.removeEventListener("voiceschanged", sync);
      window.speechSynthesis?.cancel();
    };
  }, []);

  function clearDownload() {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setDownloadUrl("");
    setDownloadSize(0);
    setGeneratedFor("");
  }

  function stop() {
    run.current += 1;
    request.current?.abort();
    request.current = null;
    window.speechSynthesis?.cancel();
    if (audio.current) {
      audio.current.pause();
      audio.current.currentTime = 0;
    }
    setPlaying(false);
    setPaused(false);
    setGenerating(false);
    setCurrent(-1);
  }

  const signature = JSON.stringify({ lines, serverA, serverB });

  async function playServer() {
    const queue = lines.map((line, index) => ({ ...line, index })).filter((line) => line.text.trim());
    if (!queue.length) {
      setError("Write at least one speaker line before playing.");
      return;
    }
    const bodies = queue.map((line) => ({
      text: line.text.trim(),
      voice: line.speaker === "A" ? serverA : serverB,
      rate: "1",
    }));
    if (bodies.reduce((total, body) => total + body.text.length, 0) > SERVER_MAX_CHARS) {
      setError(ERRORS.text_too_long);
      return;
    }
    stop();
    clearDownload();
    setError("");
    const token = run.current;
    const controller = new AbortController();
    request.current = controller;
    setGenerating(true);
    const parts: Blob[] = [];
    try {
      const responses = await requestSpeechBatch(bodies, controller.signal);
      for (const response of responses) {
        if (token !== run.current) return;
        if (!response.ok || !(response.headers.get("content-type") || "").includes("audio/mpeg")) {
          const data = await response.json().catch(() => ({})) as { error?: string };
          throw new Error(data.error || "provider_failed");
        }
        const blob = await response.blob();
        if (blob.size < 100) throw new Error("invalid_audio");
        parts.push(blob);
      }
      if (token !== run.current) return;
      const combined = new Blob(parts, { type: "audio/mpeg" });
      const objectUrl = URL.createObjectURL(combined);
      url.current = objectUrl;
      setDownloadUrl(objectUrl);
      setDownloadSize(combined.size);
      setGeneratedFor(signature);
      setCurrent(-1);
      if (audio.current) {
        audio.current.src = objectUrl;
        audio.current.load();
        audio.current.playbackRate = rate;
        await audio.current.play().catch(() => {
          setError("The dialogue audio was generated. Press Play dialogue again to listen.");
        });
      }
    } catch (failure) {
      if (token !== run.current || (failure as Error)?.name === "AbortError") return;
      setPlaying(false);
      setCurrent(-1);
      const code = (failure as Error)?.message;
      setError(
        Object.prototype.hasOwnProperty.call(ERRORS, code)
          ? ERRORS[code]
          : code === "quota_exhausted" || code === "rate_limited" || code === "busy"
          ? "The server voice is busy or has reached its limit. Try again later, or choose browser voices."
          : "The dialogue could not be generated with the server voices. Try again, or choose browser voices.",
      );
      trackTool({ name: "tool_error", reason: "provider_failed" });
    } finally {
      if (token === run.current) {
        setGenerating(false);
        request.current = null;
      }
    }
  }

  function playBrowser() {
    if (!window.speechSynthesis) {
      setError("This browser does not support speech playback.");
      trackTool({ name: "tool_error", reason: "unsupported" });
      return;
    }
    const queue = lines.map((line, index) => ({ ...line, index })).filter((line) => line.text.trim());
    if (!queue.length) {
      setError("Write at least one speaker line before playing.");
      return;
    }
    stop();
    setError("");
    const token = run.current;
    setPlaying(true);
    let started = false;

    const next = (position: number) => {
      if (token !== run.current) return;
      if (position >= queue.length) {
        setPlaying(false);
        setCurrent(-1);
        return;
      }
      const line = queue[position];
      const utterance = new SpeechSynthesisUtterance(line.text.trim());
      const voice = voices.find((item) => item.voiceURI === (line.speaker === "A" ? voiceA : voiceB));
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
      utterance.rate = rate;
      utterance.onstart = () => {
        if (token !== run.current) return;
        setCurrent(line.index);
        if (!started) {
          started = true;
          trackTool({ name: "tool_play_success", engine: "device" });
        }
      };
      utterance.onend = () => next(position + 1);
      utterance.onerror = (event) => {
        if (token !== run.current) return;
        if (event.error === "interrupted" || event.error === "canceled") return;
        setPlaying(false);
        setCurrent(-1);
        setError(`Line ${line.index + 1} could not be played. Choose another voice or try again.`);
        trackTool({ name: "tool_error", reason: "playback" });
      };
      window.speechSynthesis.speak(utterance);
    };
    next(0);
  }

  function replayGenerated() {
    if (!audio.current || !downloadUrl) return;
    setError("");
    const element = audio.current;
    if (!element.paused || element.ended) element.currentTime = 0;
    audio.current.playbackRate = rate;
    void audio.current.play().catch((failure: Error) => {
      if (failure?.name !== "AbortError") setError("The dialogue audio was generated. Press Play dialogue again to listen.");
    });
  }

  const browserVoiceSelect = (label: string, value: string, change: (value: string) => void) => (
    <FormControl fullWidth size="small">
      <InputLabel id={`${label.replace(/\s+/g, "-").toLowerCase()}-voice`}>{label}</InputLabel>
      <Select labelId={`${label.replace(/\s+/g, "-").toLowerCase()}-voice`} inputProps={{ "aria-label": label }} label={label} value={value} onChange={(event) => change(event.target.value)}>
        {voices.map((voice) => (
          <MenuItem key={voice.voiceURI} value={voice.voiceURI}>
            {voice.name}{voice.localService ? " · Device" : " · Online"} ({voice.lang})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const serverVoiceSelect = (label: string, value: string, change: (value: string) => void) => (
    <FormControl fullWidth size="small">
      <InputLabel id={`${label.replace(/\s+/g, "-").toLowerCase()}-server`}>{label}</InputLabel>
      <Select labelId={`${label.replace(/\s+/g, "-").toLowerCase()}-server`} inputProps={{ "aria-label": label }} label={label} value={value} onChange={(event) => change(event.target.value)}>
        {options.map((voice) => (
          <MenuItem key={voice.id} value={voice.id}>{voice.label}</MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const downloadCurrent = Boolean(downloadUrl) && generatedFor === signature;
  const sameVoice = engine === "server" ? serverA === serverB : Boolean(voiceA && voiceA === voiceB);

  return (
    <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography component="h2" variant="h5">Preview a two-voice dialogue</Typography>
      <Typography variant="body2" color="text.secondary">
        Each line plays in order with the voice assigned to its speaker. The recommended Microsoft neural voices are generated by Microsoft’s speech service and can be downloaded as one MP3. Generating or downloading with those voices sends the dialogue lines to that service. <Link href="/privacy-policy">Privacy policy</Link> Browser voices remain available. Neither option is a recorded extension voice.
      </Typography>
      <FormControl fullWidth size="small">
        <InputLabel id="dialogue-engine">Speech engine</InputLabel>
        <Select
          labelId="dialogue-engine"
          label="Speech engine"
          value={engine}
          onChange={(event) => {
            stop();
            setEngine(event.target.value as "server" | "browser");
          }}
        >
          <MenuItem value="server">Microsoft neural voices · Online server voices (recommended)</MenuItem>
          <MenuItem value="browser">Browser voices · Device or online system voices</MenuItem>
        </Select>
      </FormControl>
      {engine === "server" && (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ "& > *": { minWidth: 0, flex: "1 1 0%" } }}>
          {serverVoiceSelect("Speaker A voice", serverA, setServerA)}
          {serverVoiceSelect("Speaker B voice", serverB, setServerB)}
        </Stack>
      )}
      {engine === "browser" && (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ "& > *": { minWidth: 0, flex: "1 1 0%" } }}>
          {browserVoiceSelect("Speaker A voice", voiceA, setVoiceA)}
          {browserVoiceSelect("Speaker B voice", voiceB, setVoiceB)}
        </Stack>
      )}
      {sameVoice && <Alert severity="info">Both speakers use the same voice. Choose a different voice for Speaker B to hear the change.</Alert>}
      {lines.map((line, index) => (
        <Stack key={index} direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ p: 1, borderRadius: 1, bgcolor: current === index ? "action.selected" : "transparent" }}>
          <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 210 }, flexShrink: 0 }}>
            <InputLabel id={`speaker-${index}`}>Speaker for line {index + 1}</InputLabel>
            <Select
              labelId={`speaker-${index}`}
              label={`Speaker for line ${index + 1}`}
              value={line.speaker}
              onChange={(event) => setLines(lines.map((item, i) => i === index ? { ...item, speaker: event.target.value as "A" | "B" } : item))}
            >
              <MenuItem value="A">Speaker A</MenuItem>
              <MenuItem value="B">Speaker B</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            size="small"
            label={`Line ${index + 1}`}
            value={line.text}
            onChange={(event) => setLines(lines.map((item, i) => i === index ? { ...item, text: event.target.value.slice(0, 500) } : item))}
          />
          <Button sx={{ flexShrink: 0 }} aria-label={`Remove line ${index + 1}`} onClick={() => setLines(lines.filter((_, i) => i !== index))}>Remove</Button>
        </Stack>
      ))}
      <Button variant="outlined" sx={{ alignSelf: "flex-start" }} disabled={lines.length >= 12} onClick={() => setLines([...lines, { speaker: lines.length % 2 ? "B" : "A", text: "" }])}>Add line</Button>
      <Typography variant="caption">Speed: {rate.toFixed(1)}x</Typography>
      <Slider
        aria-label="Playback speed"
        min={0.5}
        max={2}
        step={0.1}
        value={rate}
        onChange={(_, value) => {
          setRate(value as number);
          if (audio.current) audio.current.playbackRate = value as number;
        }}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button
          variant="contained"
          disabled={generating}
          onClick={() => {
            if (engine === "browser") playBrowser();
            else if (downloadCurrent) replayGenerated();
            else void playServer();
          }}
        >
          {generating ? "Generating dialogue…" : playing ? "Restart dialogue" : "Play dialogue"}
        </Button>
        {engine === "server" && playing && (
          <Button variant="outlined" onClick={() => audio.current?.pause()}>Pause</Button>
        )}
        <Button variant="outlined" onClick={stop} disabled={!playing && !generating && !paused}>Stop</Button>
        {engine === "server" && (
          <Button
            variant="outlined"
            component="a"
            href={downloadCurrent ? downloadUrl : undefined}
            download="voice-dialogue.mp3"
            disabled={!downloadCurrent}
          >
            Download dialogue MP3
          </Button>
        )}
      </Stack>
      {generating && <Typography role="status" variant="body2">Generating all dialogue lines…</Typography>}
      {downloadCurrent && <Typography role="status" variant="caption">Dialogue MP3 ready · {downloadSize.toLocaleString()} bytes · audio/mpeg</Typography>}
      {downloadUrl && !downloadCurrent && <Typography variant="caption">The dialogue changed. Play it again to generate updated audio.</Typography>}
      {engine === "browser" && <Typography variant="caption">Browser voice playback does not create a downloadable audio file.</Typography>}
      {error && <Alert severity="warning">{error}</Alert>}
      <audio
        ref={audio}
        preload="none"
        style={{ display: "none" }}
        onLoadedMetadata={(event) => { event.currentTarget.playbackRate = rate; }}
        onPlay={() => {
          setPlaying(true);
          setPaused(false);
          trackTool({ name: "tool_play_success", engine: "server" });
        }}
        onPause={(event) => {
          const element = event.currentTarget;
          setPlaying(false);
          setPaused(element.currentTime > 0 && !element.ended);
        }}
        onEnded={() => {
          setPlaying(false);
          setPaused(false);
        }}
      />
      <Typography variant="body2">
        Download other passages on the <Link href="/text-to-mp3">text to MP3 page</Link>. To save audio from an extension, see <Link href="/gpt-reader">ChatGPT Reader</Link>. Compare recordings on <Link href="/compare-voices">the voice comparison page</Link>.
      </Typography>
    </Stack>
  );
}
