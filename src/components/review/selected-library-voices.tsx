"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Box, Button, Stack, Typography } from "@mui/material";

const SENTENCE = "The last ferry leaves the harbour at six forty, and the lights along the pier come on one by one.";

const VOICES: Record<string, { label: string; id: string }> = {
  "en-us-avamultilingualneural": { label: "Ava · English (United States)", id: "en-US-AvaMultilingualNeural" },
  "en-gb-sonianeural": { label: "Sonia · English (United Kingdom)", id: "en-GB-SoniaNeural" },
  "en-au-natashaneural": { label: "Natasha · English (Australia)", id: "en-AU-NatashaNeural" },
  "en-in-neerjaneural": { label: "Neerja · English (India)", id: "en-IN-NeerjaNeural" },
  "en-us-christopherneural": { label: "Christopher · English (United States)", id: "en-US-ChristopherNeural" },
  "en-gb-thomasneural": { label: "Thomas · English (United Kingdom)", id: "en-GB-ThomasNeural" },
};

export default function SelectedLibraryVoices() {
  const [ids, setIds] = useState<string[]>([]);
  const players = useRef<HTMLAudioElement[]>([]);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("voices") || "";
    const chosen = value.split(",").filter((id) => Object.prototype.hasOwnProperty.call(VOICES, id));
    setIds(Array.from(new Set(chosen)).slice(0, 2));
    const current = players.current;
    return () => current.forEach((audio) => audio.pause());
  }, []);

  if (ids.length === 0) return null;

  return (
    <Box component="section" aria-labelledby="selected-voices" sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography id="selected-voices" component="h2" variant="h5" gutterBottom>Voices selected on the homepage</Typography>
      <Typography variant="body2" color="text.secondary">
        These Microsoft neural voice recordings read the same sentence: “{SENTENCE}”
      </Typography>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, mt: 1 }}>
        {ids.map((id, index) => (
          <Box key={id}>
            <Typography component="h3" variant="subtitle1">{VOICES[id].label}</Typography>
            <audio
              ref={(element) => { if (element) players.current[index] = element; }}
              controls
              preload="none"
              src={`/voice-samples/library/${id}.mp3`}
              aria-label={`${VOICES[id].label} recording`}
              style={{ width: "100%" }}
              onPlay={(event) => {
                document.querySelectorAll("audio").forEach((audio) => { if (audio !== event.currentTarget) audio.pause(); });
              }}
            />
          </Box>
        ))}
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
        <Button size="small" variant="outlined" onClick={() => players.current.forEach((audio) => audio.pause())}>Pause</Button>
        {ids.map((id) => (
          <Button key={id} size="small" component={Link} href={`/free-text-to-speech?voice=${VOICES[id].id}`}>Use {VOICES[id].label.split(" · ")[0]} with your text</Button>
        ))}
      </Stack>
    </Box>
  );
}
