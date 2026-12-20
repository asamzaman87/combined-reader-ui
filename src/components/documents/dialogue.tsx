"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Button, FormControl, InputLabel, MenuItem, Select, Slider, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import { trackTool } from "@/app/analytics";

type Line = { speaker: "A" | "B"; text: string };

const INITIAL: Line[] = [
  { speaker: "A", text: "Did the last ferry leave already?" },
  { speaker: "B", text: "Yes, at dusk. Nina found a second route home." },
  { speaker: "A", text: "Then we should follow the path beside the harbour." },
  { speaker: "B", text: "Good idea. Bring the map!" },
];

export default function Dialogue() {
  const [lines, setLines] = useState(INITIAL);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceA, setVoiceA] = useState("");
  const [voiceB, setVoiceB] = useState("");
  const [rate, setRate] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [error, setError] = useState("");
  const run = useRef(0);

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
    return () => {
      run.current += 1;
      window.speechSynthesis?.removeEventListener("voiceschanged", sync);
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stop() {
    run.current += 1;
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setCurrent(-1);
  }

  function play() {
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

  const voiceSelect = (label: string, value: string, change: (value: string) => void) => (
    <FormControl fullWidth size="small">
      <InputLabel id={`${label}-voice`}>{label}</InputLabel>
      <Select labelId={`${label}-voice`} label={label} value={value} onChange={(event) => change(event.target.value)}>
        {voices.map((voice) => (
          <MenuItem key={voice.voiceURI} value={voice.voiceURI}>
            {voice.name}{voice.localService ? " · Device" : " · Online"} ({voice.lang})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography component="h2" variant="h5">Preview a two-voice dialogue</Typography>
      <Typography variant="body2" color="text.secondary">
        Each line plays in order with the browser voice assigned to its speaker. These are system voices, not recorded extension voices. This preview does not create a downloadable audio file.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        {voiceSelect("Speaker A voice", voiceA, setVoiceA)}
        {voiceSelect("Speaker B voice", voiceB, setVoiceB)}
      </Stack>
      {voiceA && voiceA === voiceB && <Alert severity="info">Both speakers use the same voice. Choose a different voice for Speaker B to hear the change.</Alert>}
      {lines.map((line, index) => (
        <Stack key={index} direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ p: 1, borderRadius: 1, bgcolor: current === index ? "action.selected" : "transparent" }}>
          <FormControl size="small" sx={{ minWidth: 130 }}>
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
          <Button aria-label={`Remove line ${index + 1}`} onClick={() => setLines(lines.filter((_, i) => i !== index))}>Remove</Button>
        </Stack>
      ))}
      <Button variant="outlined" sx={{ alignSelf: "flex-start" }} disabled={lines.length >= 12} onClick={() => setLines([...lines, { speaker: lines.length % 2 ? "B" : "A", text: "" }])}>Add line</Button>
      <Typography variant="caption">Speed: {rate.toFixed(1)}x</Typography>
      <Slider aria-label="Playback speed" min={0.5} max={2} step={0.1} value={rate} onChange={(_, value) => setRate(value as number)} />
      <Stack direction="row" spacing={1}>
        <Button variant="contained" onClick={play}>{playing ? "Restart dialogue" : "Play dialogue"}</Button>
        <Button variant="outlined" onClick={stop} disabled={!playing}>Stop</Button>
      </Stack>
      {error && <Alert severity="warning">{error}</Alert>}
      <Typography variant="body2">
        To save audio from an extension, see <Link href="/gpt-reader">ChatGPT Reader</Link>. Compare recordings on <Link href="/compare-voices">the voice comparison page</Link>.
      </Typography>
    </Stack>
  );
}
