"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { trackTool } from "@/app/analytics";
import { VOICE_CATALOG, voiceLabel, type CatalogVoice } from "@/lib/server-voice/voice-catalog";
import { useVoiceCatalog } from "@/lib/use-voice-catalog";
import { localeFromPath, localizedPath } from "@/lib/i18n/locales";

const english = (voice: CatalogVoice) => voice.locale.startsWith("en-");
const ENGLISH = VOICE_CATALOG.filter(english);

export function parseScene(script: string) {
  return script
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^([^:“"]{1,30}):\s*[“"]?(.*?)[”"]?$/);
      if (!match) return { speaker: "A" as const, text: line.replace(/^[“"]|[”"]$/g, "") };
      return { speaker: match[1].trim() === "Pip" ? ("A" as const) : ("B" as const), text: match[2].trim() };
    });
}

export default function CharacterHandoff({ script }: { script: string }) {
  const router = useRouter();
  const [voiceA, setVoiceA] = useState("en-US-EmmaMultilingualNeural");
  const [voiceB, setVoiceB] = useState("en-US-AndrewMultilingualNeural");
  const catalog = useVoiceCatalog();
  const voices = useMemo(() => catalog === VOICE_CATALOG ? ENGLISH : catalog.filter(english), [catalog]);
  useEffect(() => {
    const available = (id: string) => voices.some((voice) => voice.id === id);
    setVoiceA((current) => available(current) ? current : VOICE_CATALOG[0].id);
    setVoiceB((current) => available(current) ? current : (voices[1] || voices[0]).id);
  }, [voices]);
  const lines = parseScene(script);

  function send() {
    try {
      sessionStorage.setItem("ai-readers-dialogue-handoff", JSON.stringify({ lines, voiceA, voiceB }));
    } catch {
      // The dialogue tool opens with its default lines if storage is unavailable.
    }
    trackTool({ name: "preset_selected", preset: "character-dialogue-handoff" });
    const locale = localeFromPath(window.location.pathname);
    if (locale === "en") router.push("/voice-dialogue");
    else window.location.assign(localizedPath(locale, "/voice-dialogue"));
  }

  return (
    <Stack spacing={2}>
      <Typography>
        Pip is assigned to Speaker A and Ondo to Speaker B. The character names are removed so they are not read aloud. The scene is passed to the dialogue tool in this browser tab and is not added to the address.
      </Typography>
      <Box lines={lines} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <FormControl size="small" fullWidth>
          <InputLabel id="pip-voice">Voice for Pip (Speaker A)</InputLabel>
          <Select labelId="pip-voice" label="Voice for Pip (Speaker A)" value={voiceA} onChange={(event) => setVoiceA(event.target.value)}>
            {voices.map((voice) => <MenuItem key={voice.id} value={voice.id}>{voiceLabel(voice)}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" fullWidth>
          <InputLabel id="ondo-voice">Voice for Ondo (Speaker B)</InputLabel>
          <Select labelId="ondo-voice" label="Voice for Ondo (Speaker B)" value={voiceB} onChange={(event) => setVoiceB(event.target.value)}>
            {voices.map((voice) => <MenuItem key={voice.id} value={voice.id}>{voiceLabel(voice)}</MenuItem>)}
          </Select>
        </FormControl>
      </Stack>
      <Button variant="contained" sx={{ alignSelf: "flex-start" }} onClick={send}>Send this scene to the two-voice dialogue tool</Button>
    </Stack>
  );
}

function Box({ lines }: { lines: { speaker: "A" | "B"; text: string }[] }) {
  return (
    <ol>
      {lines.map((line, index) => (
        <li key={index}><strong>{line.speaker === "A" ? "Pip (A)" : "Ondo (B)"}:</strong> {line.text}</li>
      ))}
    </ol>
  );
}
