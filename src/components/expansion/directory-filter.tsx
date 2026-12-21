"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { trackTool } from "@/app/analytics";

export type DirectoryItem = {
  id: string;
  title: string;
  href?: string;
  details: string;
  language: string;
  accent: string;
  script: string;
  sound?: string;
  task?: string;
  sample?: { src: string; text: string; lang?: string; dir?: "ltr" | "rtl" };
  action?: { href: string; label: string };
};

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export default function DirectoryFilter({
  items,
  kind,
}: {
  items: DirectoryItem[];
  kind: "languages" | "voices";
}) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [accent, setAccent] = useState("");
  const [script, setScript] = useState("");
  const [sound, setSound] = useState("");
  const [task, setTask] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) =>
      (!needle || `${item.title} ${item.details} ${item.language} ${item.accent}`.toLowerCase().includes(needle)) &&
      (!language || item.language === language) &&
      (!accent || item.accent === accent) &&
      (!script || item.script === script) &&
      (!sound || (item.sound || "").split(", ").includes(sound)) &&
      (!task || (item.task || "").split(", ").includes(task)),
    );
  }, [items, query, language, accent, script, sound, task]);

  const select = (id: string, label: string, value: string, set: (value: string) => void, options: string[]) => (
    <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
      <InputLabel id={id}>{label}</InputLabel>
      <Select labelId={id} label={label} value={value} onChange={(event) => set(event.target.value)}>
        <MenuItem value="">All</MenuItem>
        {options.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
      </Select>
    </FormControl>
  );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap component="search" aria-label={`Filter ${kind}`}>
        <TextField size="small" label={kind === "languages" ? "Search languages" : "Search voices"} value={query} onChange={(event) => setQuery(event.target.value)} sx={{ minWidth: { xs: "100%", sm: 220 } }} />
        {select(`${kind}-language`, "Language", language, setLanguage, unique(items.map((item) => item.language)))}
        {select(`${kind}-accent`, kind === "languages" ? "Region or accent" : "Accent", accent, setAccent, unique(items.map((item) => item.accent)))}
        {kind === "languages" && select("languages-script", "Script", script, setScript, unique(items.map((item) => item.script)))}
        {kind === "voices" && select("voices-sound", "Sound", sound, setSound, unique(items.flatMap((item) => (item.sound || "").split(", "))))}
        {kind === "voices" && select("voices-task", "Task", task, setTask, unique(items.flatMap((item) => (item.task || "").split(", "))))}
        <Button onClick={() => { setQuery(""); setLanguage(""); setAccent(""); setScript(""); setSound(""); setTask(""); }}>Clear filters</Button>
      </Stack>
      <Typography role="status" variant="body2" color="text.secondary">
        Showing {visible.length} of {items.length}. Filters change this list only and do not create separate pages.
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: kind === "voices" ? "1fr 1fr 1fr" : "1fr 1fr" } }}>
        {visible.map((item) => (
          <Box component="li" key={item.id} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, minWidth: 0 }}>
            <Typography component="h3" variant="subtitle1">
              {item.href ? <Link href={item.href}>{item.title}</Link> : item.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">{item.details}</Typography>
            {item.sample && (
              <Box sx={{ mt: 1 }}>
                <audio
                  controls
                  preload="none"
                  src={item.sample.src}
                  aria-label={`${item.title} sample`}
                  style={{ width: "100%" }}
                  onPlay={(event) => {
                    document.querySelectorAll("audio").forEach((audio) => { if (audio !== event.currentTarget) audio.pause(); });
                    trackTool({ name: "tool_play_success", engine: "recording" });
                    trackTool({ name: "audio_source", source: "sample" });
                  }}
                />
                <Typography variant="caption" component="p" dir={item.sample.dir || "ltr"} lang={item.sample.lang} sx={{ unicodeBidi: "plaintext" }}>
                  {item.sample.text}
                </Typography>
              </Box>
            )}
            {item.action && <Typography variant="body2" sx={{ mt: 1 }}><Link href={item.action.href}>{item.action.label}</Link></Typography>}
          </Box>
        ))}
      </Box>
      {visible.length === 0 && <Typography>No matches. Clear the filters to see every entry.</Typography>}
    </Stack>
  );
}
