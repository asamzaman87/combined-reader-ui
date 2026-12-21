"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, Checkbox, FormControlLabel, Stack, Typography } from "@mui/material";
import { trackTool } from "@/app/analytics";

export type SampleClip = {
  key: string;
  label: string;
  src: string;
  transcript: string;
  note?: string;
  lang?: string;
  dir?: "ltr" | "rtl";
};

export default function SampleClips({ clips, download = true }: { clips: SampleClip[]; download?: boolean }) {
  const players = useRef<Record<string, HTMLAudioElement | null>>({});
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [match, setMatch] = useState(true);
  const [playing, setPlaying] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const current = players.current;
    return () => Object.values(current).forEach((audio) => audio?.pause());
  }, []);

  useEffect(() => {
    const values = Object.values(levels).filter((value) => value > 0);
    const target = values.length ? Math.min(...values) : 0;
    for (const [key, audio] of Object.entries(players.current)) {
      if (!audio) continue;
      const level = levels[key];
      audio.volume = match && target && level ? Math.min(1, target / level) : 1;
    }
  }, [levels, match]);

  async function measure(key: string, src: string) {
    if (levels[key] !== undefined) return;
    setLevels((current) => ({ ...current, [key]: 0 }));
    try {
      const Context = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      const response = await fetch(src);
      const context = new Context();
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      void context.close();
      const data = buffer.getChannelData(0);
      let sum = 0;
      let count = 0;
      for (let i = 0; i < data.length; i++) {
        if (Math.abs(data[i]) > 0.01) {
          sum += data[i] * data[i];
          count++;
        }
      }
      setLevels((current) => ({ ...current, [key]: count ? Math.sqrt(sum / count) : 0 }));
      setDurations((current) => ({ ...current, [key]: buffer.duration }));
    } catch {
      // Playback still works without loudness matching.
    }
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        <FormControlLabel control={<Checkbox checked={match} onChange={(event) => setMatch(event.target.checked)} />} label="Match loudness during playback" />
        <Button size="small" variant="outlined" disabled={!playing} onClick={() => Object.values(players.current).forEach((audio) => audio?.pause())}>Pause</Button>
      </Stack>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: clips.length > 1 ? "1fr 1fr" : "1fr" } }}>
        {clips.map((clip) => (
          <Box key={clip.key} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, minWidth: 0 }}>
            <Typography component="p" variant="subtitle1" sx={{ fontWeight: 600 }}>{clip.label}</Typography>
            {clip.note && <Typography variant="body2" color="text.secondary">{clip.note}</Typography>}
            <audio
              ref={(element) => { players.current[clip.key] = element; }}
              controls
              preload="none"
              src={clip.src}
              aria-label={`${clip.label} sample`}
              style={{ width: "100%", marginTop: 8 }}
              onLoadedMetadata={(event) => {
                const duration = event.currentTarget.duration;
                setDurations((current) => ({ ...current, [clip.key]: duration }));
              }}
              onPlay={(event) => {
                document.querySelectorAll("audio").forEach((audio) => { if (audio !== event.currentTarget) audio.pause(); });
                setPlaying(clip.key);
                if (match) void measure(clip.key, clip.src);
                for (const other of clips) if (match && other.key !== clip.key) void measure(other.key, other.src);
                trackTool({ name: "tool_play_success", engine: "recording" });
                trackTool({ name: "audio_source", source: "sample" });
              }}
              onPause={() => setPlaying((current) => (current === clip.key ? "" : current))}
              onEnded={() => setPlaying((current) => (current === clip.key ? "" : current))}
              onError={() => setError(`${clip.label} could not be loaded.`)}
            />
            <Typography variant="caption" component="p" color="text.secondary">
              {durations[clip.key] ? `Duration ${durations[clip.key].toFixed(1)} s · ` : ""}MP3
              {download && <> · <a href={clip.src} download onClick={() => trackTool({ name: "export_success", format: "mp3" })}>Download</a></>}
            </Typography>
            <Typography variant="body2" dir={clip.dir || "ltr"} lang={clip.lang} sx={{ unicodeBidi: "plaintext", whiteSpace: "pre-wrap" }}>
              {clip.transcript}
            </Typography>
          </Box>
        ))}
      </Box>
      {error && <Typography role="alert" color="error">{error}</Typography>}
    </Stack>
  );
}
