"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { trackTool } from "@/app/analytics";

const SENTENCE = "The last ferry leaves the harbour at six forty, and the lights along the pier come on one by one.";

const VOICES = [
  { id: "en-us-avamultilingualneural", label: "Ava · English (United States)", file: "en-us-avamultilingualneural.mp3" },
  { id: "en-gb-sonianeural", label: "Sonia · English (United Kingdom)", file: "en-gb-sonianeural.mp3" },
  { id: "en-au-natashaneural", label: "Natasha · English (Australia)", file: "en-au-natashaneural.mp3" },
  { id: "en-in-neerjaneural", label: "Neerja · English (India)", file: "en-in-neerjaneural.mp3" },
  { id: "en-us-christopherneural", label: "Christopher · English (United States)", file: "en-us-christopherneural.mp3" },
  { id: "en-gb-thomasneural", label: "Thomas · English (United Kingdom)", file: "en-gb-thomasneural.mp3" },
];

export default function HomepagePreview() {
  const [first, setFirst] = useState(VOICES[0].id);
  const [second, setSecond] = useState(VOICES[1].id);
  const [playing, setPlaying] = useState("");
  const players = useRef<Record<string, HTMLAudioElement | null>>({});

  useEffect(() => {
    const current = players.current;
    return () => Object.values(current).forEach((audio) => audio?.pause());
  }, []);

  const chosen = [first, second].map((id) => VOICES.find((voice) => voice.id === id)!);

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        {([["first", first, setFirst, second], ["second", second, setSecond, first]] as const).map(([side, value, setter, other]) => (
          <FormControl key={side} size="small" fullWidth>
            <InputLabel id={`home-${side}`}>Voice {side === "first" ? "A" : "B"}</InputLabel>
            <Select
              labelId={`home-${side}`}
              label={`Voice ${side === "first" ? "A" : "B"}`}
              value={value}
              onChange={(event) => {
                setter(event.target.value);
                trackTool({ name: "preset_selected", preset: `home-${event.target.value}` });
              }}
            >
              {VOICES.map((voice) => <MenuItem key={voice.id} value={voice.id} disabled={voice.id === other}>{voice.label}</MenuItem>)}
            </Select>
          </FormControl>
        ))}
      </Stack>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {chosen.map((voice, index) => (
          <Box key={`${index}-${voice.id}`} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}>
            <Typography component="h3" variant="subtitle1">Voice {index === 0 ? "A" : "B"}: {voice.label}</Typography>
            <Typography variant="caption" color="text.secondary">Recorded clip of a Microsoft neural voice</Typography>
            <audio
              ref={(element) => { players.current[String(index)] = element; }}
              controls
              preload="none"
              src={`/voice-samples/library/${voice.file}`}
              aria-label={`Voice ${index === 0 ? "A" : "B"}, ${voice.label}`}
              style={{ width: "100%", marginTop: 6 }}
              onPlay={(event) => {
                document.querySelectorAll("audio").forEach((audio) => { if (audio !== event.currentTarget) audio.pause(); });
                setPlaying(String(index));
                trackTool({ name: "tool_play_success", engine: "recording" });
                trackTool({ name: "audio_source", source: "sample" });
              }}
              onPause={() => setPlaying((current) => (current === String(index) ? "" : current))}
              onEnded={() => setPlaying((current) => (current === String(index) ? "" : current))}
            />
            <Typography variant="body2" sx={{ mt: 1 }}><strong>Transcript:</strong> {SENTENCE}</Typography>
          </Box>
        ))}
      </Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
        <Button variant="outlined" disabled={!playing} onClick={() => Object.values(players.current).forEach((audio) => audio?.pause())} sx={{ alignSelf: { xs: "flex-start", sm: "center" }, flexShrink: 0 }}>Pause</Button>
        <Button component={Link} href={`/compare-voices?a=gpt-reader&b=gemini-reader&voices=${first},${second}`}>Compare recorded voices from the extensions</Button>
        <Button component={Link} href="/voices">Hear more voices reading this sentence</Button>
      </Stack>
      <Typography variant="caption" color="text.secondary">
        Both clips read the same sentence, so the difference you hear comes from the voice. These clips are Microsoft neural voice recordings used by the browser voice tool. The extension cards below play separate recorded clips from each extension, and those clips can use different wording. To hear text you type, use the free text to speech tool.
      </Typography>
    </Stack>
  );
}
