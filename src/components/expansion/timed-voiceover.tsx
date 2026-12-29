"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { trackTool } from "@/app/analytics";
import { VOICE_CATALOG, voiceLabel, type CatalogVoice } from "@/lib/server-voice/voice-catalog";
import { requestSpeech, requestSpeechBatch } from "@/lib/speech-client";
import { useVoiceCatalog } from "@/lib/use-voice-catalog";

type Mode = "voiceover" | "voicemail" | "youtube";

export type Scene = { id: number; name: string; visual: string; text: string; slot: number };

type Result = { url: string; blob: Blob; duration: number; text: string; voice: string; rate: string };

const INITIAL: Record<Mode, string> = {
  voiceover:
    "Every evening, the last ferry leaves the harbour at six forty. Find your route, check the timetable, and plan the trip home with Harbour Ferries.",
  voicemail:
    "Thank you for calling Harbour Bakery. Our shop is open Monday to Friday from 7 a.m. to 4 p.m., and Saturday from 8 a.m. to 1 p.m. Leave your name and number after the tone, or call us back on 5 5 5, 0 1 4 2. We will return your call on the next business day.",
  youtube: "",
};

const INITIAL_SCENES: Scene[] = [
  { id: 1, name: "Intro", visual: "Wide shot of the harbour at sunrise", text: "Welcome back to Harbour Notes. Today we follow the last ferry of the evening.", slot: 6 },
  { id: 2, name: "Timetable", visual: "Close-up of the printed timetable", text: "The six forty sailing connects the harbour with North Pier, and the next boat leaves at seven twenty five.", slot: 8 },
  { id: 3, name: "Outro", visual: "Ferry leaving the pier, end card", text: "Check the timetable before you travel, and subscribe for the next harbour story.", slot: 5 },
];

const english = (voice: CatalogVoice) => voice.locale.startsWith("en-");
const ENGLISH_VOICES = VOICE_CATALOG.filter(english);

function words(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

async function durationOf(blob: Blob) {
  const Context = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return 0;
  const context = new Context();
  try {
    return (await context.decodeAudioData(await blob.arrayBuffer())).duration;
  } catch {
    return 0;
  } finally {
    void context.close();
  }
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const BATCH_MAX_CHARS = 5000;
const MAX_SCENES = 30;
const sceneScript = (scenes: Scene[]) => JSON.stringify(scenes.filter((scene) => scene.text.trim()).map((scene) => [scene.id, scene.text.trim()]));

const MESSAGES: Record<string, string> = {
  text_too_long: "The script is longer than 5,000 characters.",
  rate_limited: "Too many requests. Wait a minute and try again.",
  quota_exhausted: "The speech service has reached its daily limit.",
  busy: "The speech service is busy. Try again shortly.",
  empty_text: "Write the script before generating audio.",
  verification_failed: "Please complete the verification check to generate audio.",
  verification_required: "Please complete the verification check to generate audio.",
};

const BATCH_MESSAGES: Record<string, string> = {
  ...MESSAGES,
  text_too_long: "The combined total of all parts is limited to 5,000 characters. Shorten the text and try again.",
  too_many_parts: "Too many parts. Generate fewer parts at a time.",
};

function speechBody(text: string, voice: CatalogVoice, rate: string) {
  return { text, voice: voice.id, locale: voice.locale, rate };
}

async function readAudio(response: Response, messages: Record<string, string>) {
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(messages[data.error || ""] || "Audio could not be generated. Try again.");
  }
  const blob = new Blob([await response.blob()], { type: "audio/mpeg" });
  if (blob.size < 100) throw new Error("The generated file was empty.");
  return blob;
}

async function synthesize(text: string, voice: CatalogVoice, rate: string, signal: AbortSignal) {
  return readAudio(await requestSpeech(speechBody(text, voice, rate), signal), MESSAGES);
}

async function synthesizeBatch(texts: string[], voice: CatalogVoice, rate: string, signal: AbortSignal) {
  if (texts.reduce((total, text) => total + text.length, 0) > BATCH_MAX_CHARS) {
    throw new Error(BATCH_MESSAGES.text_too_long);
  }
  const responses = await requestSpeechBatch(texts.map((text) => speechBody(text, voice, rate)), signal);
  const blobs: Blob[] = [];
  for (const response of responses) {
    blobs.push(await readAudio(response, BATCH_MESSAGES));
  }
  return blobs;
}

function digitsToWords(text: string) {
  const names = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  return text.replace(/\d[\d\s().-]{2,}\d/g, (match) =>
    match.replace(/\d/g, (digit) => ` ${names[Number(digit)]} `).replace(/[().-]/g, " ").replace(/\s+/g, " ").trim(),
  );
}

export default function TimedVoiceover({
  mode,
  initialText,
  initialScenes,
}: {
  mode: Mode;
  initialText?: string;
  initialScenes?: Scene[];
}) {
  const [text, setText] = useState(initialText || INITIAL[mode]);
  const [target, setTarget] = useState(mode === "voiceover" ? 15 : mode === "voicemail" ? 20 : 20);
  const [voice, setVoice] = useState("en-US-AvaMultilingualNeural");
  const [rate, setRate] = useState("1");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scenes, setScenes] = useState<Scene[]>(initialScenes || INITIAL_SCENES);
  const [sceneResults, setSceneResults] = useState<Record<number, Result>>({});
  const [combined, setCombined] = useState<Result | null>(null);
  const controller = useRef<AbortController | null>(null);
  const urls = useRef<string[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  const catalog = useVoiceCatalog();
  const voices = useMemo(() => catalog === VOICE_CATALOG ? ENGLISH_VOICES : catalog.filter(english), [catalog]);
  const selected = voices.find((item) => item.id === voice) || VOICE_CATALOG[0];
  useEffect(() => {
    if (selected.id !== voice) setVoice(selected.id);
  }, [selected.id, voice]);

  useEffect(() => {
    const currentUrls = urls.current;
    const request = controller;
    const player = audio;
    return () => {
      request.current?.abort();
      player.current?.pause();
      currentUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function keep(blob: Blob) {
    const url = URL.createObjectURL(blob);
    urls.current.push(url);
    return url;
  }

  async function generate() {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    setError("");
    audio.current?.pause();
    try {
      if (mode === "youtube") {
        const next: Record<number, Result> = {};
        const spoken = scenes.filter((scene) => scene.text.trim());
        if (!spoken.length) throw new Error("Write narration for at least one scene.");
        const blobs = await synthesizeBatch(spoken.map((scene) => scene.text.trim()), selected, rate, request.signal);
        for (let index = 0; index < spoken.length; index++) {
          if (request.signal.aborted) throw new DOMException("Aborted", "AbortError");
          const scene = spoken[index];
          const blob = blobs[index];
          next[scene.id] = { url: keep(blob), blob, duration: await durationOf(blob), text: scene.text.trim(), voice, rate };
        }
        const all = new Blob(blobs, { type: "audio/mpeg" });
        const duration = await durationOf(all);
        if (request.signal.aborted) throw new DOMException("Aborted", "AbortError");
        setSceneResults(next);
        setCombined({ url: keep(all), blob: all, duration, text: sceneScript(scenes), voice, rate });
      } else {
        const blob = await synthesize(text.trim(), selected, rate, request.signal);
        setResult({ url: keep(blob), blob, duration: await durationOf(blob), text: text.trim(), voice, rate });
      }
      trackTool({ name: "audio_source", source: "generation" });
    } catch (failure) {
      if ((failure as Error).name !== "AbortError") {
        setError(failure instanceof TypeError ? "Audio could not be generated. Check your connection and try again." : (failure as Error).message);
        trackTool({ name: "tool_error", reason: "provider_failed" });
      }
    } finally {
      if (controller.current === request) setLoading(false);
    }
  }

  function download(item: Result, name: string) {
    save(item.blob, name);
    trackTool({ name: "export_success", format: "mp3" });
  }

  function exportSceneList() {
    let start = 0;
    const rows = [["Scene", "Start (seconds)", "Audio duration (seconds)", "Scene slot (seconds)", "Visual", "Narration", "Audio file"]];
    const csv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    scenes.forEach((scene, index) => {
      const duration = sceneResults[scene.id]?.duration ?? 0;
      rows.push([
        scene.name,
        start.toFixed(2),
        duration ? duration.toFixed(2) : "",
        String(scene.slot),
        scene.visual,
        scene.text,
        `scene-${index + 1}.mp3`,
      ]);
      start += duration || scene.slot;
    });
    save(new Blob([rows.map((row) => row.map(csv).join(",")).join("\r\n")], { type: "text/csv" }), "youtube-scene-list.csv");
    trackTool({ name: "export_success", format: "csv" });
  }

  const count = words(mode === "youtube" ? scenes.map((scene) => scene.text).join(" ") : text);
  const longDraft = "Welcome to Harbor Desk, the simple planning board for small creative teams. Bring your notes, deadlines and shared files into one calm workspace, see what is due this week, and keep every project moving without searching through old messages. Start your free workspace today and plan your next project with Harbor Desk.";
  const estimate = count / (2.5 * Number(rate));
  const changed = (item: Result | null, script: string) => Boolean(item && (item.text !== script || item.voice !== voice || item.rate !== rate));
  const stale = changed(result, text.trim());
  const scenesStale = mode === "youtube" && changed(combined, sceneScript(scenes));

  function fit(duration: number, slot: number) {
    if (!duration) return "";
    const difference = duration - slot;
    if (Math.abs(difference) <= 0.5) return `Fits the ${slot}-second slot.`;
    if (difference > 0) {
      const cut = Math.ceil((difference / duration) * count);
      return `${difference.toFixed(1)} seconds longer than the ${slot}-second slot. Remove about ${cut} word${cut === 1 ? "" : "s"}, or choose a faster generation speed and generate again.`;
    }
    return `${Math.abs(difference).toFixed(1)} seconds shorter than the ${slot}-second slot.`;
  }

  function updateScene(id: number, patch: Partial<Scene>) {
    setScenes((current) => current.map((scene) => (scene.id === id ? { ...scene, ...patch } : scene)));
  }

  let timelineStart = 0;

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Audio is generated as MP3 (audio/mpeg) by Microsoft’s speech service when you select Generate. The text is sent to that service for generation. The duration shown below is measured from the generated file.
      </Typography>
      {mode === "youtube" ? (
        <Stack spacing={2}>
          {scenes.map((scene, index) => (
            <Box key={scene.id} component="section" aria-label={`Scene ${index + 1}`} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} flexWrap="wrap" useFlexGap>
                <TextField label={`Scene ${index + 1} name`} size="small" sx={{ flex: { sm: "1 1 200px" } }} value={scene.name} onChange={(event) => updateScene(scene.id, { name: event.target.value })} />
                <TextField label="Scene length in seconds" size="small" type="number" value={scene.slot} sx={{ flex: { sm: "1 1 230px" } }} inputProps={{ min: 1, max: 600 }} onChange={(event) => updateScene(scene.id, { slot: Math.max(1, Number(event.target.value) || 1) })} />
                <Button size="small" color="inherit" sx={{ flexShrink: 0 }} onClick={() => setScenes((current) => current.filter((item) => item.id !== scene.id))} disabled={scenes.length === 1}>Remove scene</Button>
              </Stack>
              <TextField label="Visual instruction (not spoken)" size="small" fullWidth value={scene.visual} onChange={(event) => updateScene(scene.id, { visual: event.target.value })} sx={{ mt: 1 }} />
              <TextField label="Spoken narration" multiline minRows={2} fullWidth value={scene.text} onChange={(event) => updateScene(scene.id, { text: event.target.value })} sx={{ mt: 1 }} />
              {sceneResults[scene.id] && (
                <Box sx={{ mt: 1 }}>
                  <audio
                    controls
                    preload="none"
                    src={sceneResults[scene.id].url}
                    aria-label={`Scene ${index + 1} narration`}
                    style={{ width: "100%" }}
                    onPlay={(event) => {
                      document.querySelectorAll("audio").forEach((item) => { if (item !== event.currentTarget) item.pause(); });
                      trackTool({ name: "tool_play_success", engine: "server" });
                    }}
                  />
                  <Typography variant="caption" component="p" color="text.secondary">
                    Audio lasts {sceneResults[scene.id].duration.toFixed(1)} s. {sceneResults[scene.id].duration > scene.slot ? `It runs ${(sceneResults[scene.id].duration - scene.slot).toFixed(1)} s past this scene.` : `It leaves ${(scene.slot - sceneResults[scene.id].duration).toFixed(1)} s of this scene without narration.`}
                  </Typography>
                  {changed(sceneResults[scene.id], scene.text.trim()) && <Typography variant="caption" component="p" color="warning.main">This scene, the voice or the speed changed. Generate again before downloading.</Typography>}
                  <Button size="small" disabled={changed(sceneResults[scene.id], scene.text.trim())} onClick={() => download(sceneResults[scene.id], `scene-${index + 1}.mp3`)}>Download scene-{index + 1}.mp3</Button>
                </Box>
              )}
            </Box>
          ))}
          <Button variant="outlined" sx={{ alignSelf: "flex-start" }} disabled={scenes.length >= MAX_SCENES} onClick={() => setScenes((current) => current.length >= MAX_SCENES ? current : [...current, { id: Math.max(...current.map((scene) => scene.id)) + 1, name: `Scene ${current.length + 1}`, visual: "", text: "", slot: 5 }])}>
            Add scene
          </Button>
          {scenes.length >= MAX_SCENES && <Typography role="status" variant="body2">You can add up to 30 scenes. Remove a scene to add another.</Typography>}
        </Stack>
      ) : (
        <>
          <TextField
            label={mode === "voicemail" ? "Voicemail greeting" : "Voiceover script"}
            multiline
            minRows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
            inputProps={{ maxLength: 5000 }}
            helperText={`${count} words · estimated ${estimate.toFixed(1)} seconds at about 150 words per minute. Generate to measure the actual duration.`}
          />
          {mode === "voiceover" && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button variant="outlined" onClick={() => setText(longDraft)}>Load the first draft</Button>
              <Button variant="outlined" onClick={() => setText(initialText || INITIAL.voiceover)}>Load the 15-second revision</Button>
            </Stack>
          )}
          {mode === "voicemail" && /\d{3,}/.test(text.replace(/[\s().-]/g, "")) && (
            <Button variant="outlined" sx={{ alignSelf: "flex-start" }} onClick={() => setText(digitsToWords(text))}>
              Spell out phone numbers digit by digit
            </Button>
          )}
          <TextField
            label={mode === "voicemail" ? "Maximum greeting length in seconds" : "Target length in seconds"}
            type="number"
            size="small"
            value={target}
            inputProps={{ min: 1, max: 600 }}
            onChange={(event) => setTarget(Math.max(1, Number(event.target.value) || 1))}
            sx={{ maxWidth: 280 }}
          />
        </>
      )}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <FormControl size="small" sx={{ minWidth: 260 }}>
          <InputLabel id={`${mode}-voice`}>Voice</InputLabel>
          <Select
            labelId={`${mode}-voice`}
            label="Voice"
            value={voice}
            onChange={(event) => {
              setVoice(event.target.value);
              trackTool({ name: "preset_selected", preset: event.target.value });
            }}
          >
            {voices.map((item) => <MenuItem key={item.id} value={item.id}>{voiceLabel(item)}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 210, flexShrink: 0 }}>
          <InputLabel id={`${mode}-rate`}>Generation speed</InputLabel>
          <Select labelId={`${mode}-rate`} label="Generation speed" value={rate} onChange={(event) => setRate(event.target.value)}>
            <MenuItem value="0.75">0.75x</MenuItem>
            <MenuItem value="1">1x</MenuItem>
            <MenuItem value="1.25">1.25x</MenuItem>
            <MenuItem value="1.5">1.5x</MenuItem>
          </Select>
        </FormControl>
      </Stack>
      <Stack direction="row" spacing={1}>
        <Button variant="contained" onClick={() => void generate()} disabled={loading}>
          {loading ? "Generating…" : mode === "youtube" ? "Generate narration for all scenes" : "Generate and measure"}
        </Button>
        {loading && <Button onClick={() => controller.current?.abort()}>Cancel</Button>}
      </Stack>
      {error && <Alert severity="warning">{error}</Alert>}
      {mode !== "youtube" && result && (
        <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
          <audio
            ref={audio}
            controls
            preload="none"
            src={result.url}
            aria-label="Generated audio"
            style={{ width: "100%" }}
            onPlay={() => trackTool({ name: "tool_play_success", engine: "server" })}
          />
          <Typography role="status" sx={{ mt: 1 }}>
            Measured duration: {result.duration.toFixed(1)} seconds · {result.blob.size.toLocaleString()} bytes · MP3, audio/mpeg.
          </Typography>
          <Typography>{fit(result.duration, target)}</Typography>
          {stale && <Alert severity="info" sx={{ mt: 1 }}>The script, voice or speed changed. Generate again before downloading.</Alert>}
          <Button variant="outlined" sx={{ mt: 1 }} disabled={stale} onClick={() => download(result, mode === "voicemail" ? "voicemail-greeting.mp3" : "voiceover.mp3")}>
            Download {mode === "voicemail" ? "voicemail-greeting.mp3" : "voiceover.mp3"}
          </Button>
        </Box>
      )}
      {mode === "youtube" && combined && (
        <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
          <Typography component="h3" variant="subtitle1" gutterBottom>Timeline</Typography>
          <Box sx={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr><th align="left">Scene</th><th align="left">Starts at</th><th align="left">Narration length</th><th align="left">Scene slot</th><th align="left">Visual</th></tr>
              </thead>
              <tbody>
                {scenes.map((scene) => {
                  const duration = sceneResults[scene.id]?.duration ?? 0;
                  const start = timelineStart;
                  timelineStart += duration || scene.slot;
                  return (
                    <tr key={scene.id}>
                      <td>{scene.name}</td>
                      <td>{start.toFixed(1)} s</td>
                      <td>{duration ? `${duration.toFixed(1)} s` : "Not generated"}</td>
                      <td>{scene.slot} s</td>
                      <td>{scene.visual}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Box>
          <audio
            controls
            preload="none"
            src={combined.url}
            aria-label="Combined narration"
            style={{ width: "100%", marginTop: 8 }}
            onPlay={(event) => {
              document.querySelectorAll("audio").forEach((item) => { if (item !== event.currentTarget) item.pause(); });
              trackTool({ name: "tool_play_success", engine: "server" });
            }}
          />
          <Typography role="status">Combined narration: {combined.duration.toFixed(1)} seconds · {combined.blob.size.toLocaleString()} bytes · MP3.</Typography>
          {scenesStale && <Alert severity="info" sx={{ mt: 1 }}>The scenes, voice or speed changed. Generate again before downloading.</Alert>}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
            <Button variant="outlined" disabled={scenesStale} onClick={() => download(combined, "youtube-narration.mp3")}>Download youtube-narration.mp3</Button>
            <Button variant="outlined" disabled={scenesStale} onClick={exportSceneList}>Download scene list (CSV)</Button>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Import the MP3 files into the audio track of your video editor and place each scene file at the start time in the scene list.
          </Typography>
        </Box>
      )}
    </Stack>
  );
}
