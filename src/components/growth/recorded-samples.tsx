"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, Slider, Stack, Typography } from "@mui/material";
import { EXTENSION_PREVIEWS } from "@/data/homepage-previews";
import { trackTool } from "@/app/analytics";

export default function RecordedSamples({
  slugs,
  labels,
  compact = false,
}: {
  slugs: string[];
  labels?: Record<string, string>;
  compact?: boolean;
}) {
  const players = useRef<Record<string, HTMLAudioElement | null>>({});
  const [rate, setRate] = useState(1);
  const [failed, setFailed] = useState("");
  const group = useRef(`recordings-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    const current = players.current;
    return () => {
      Object.values(current).forEach((audio) => audio?.pause());
    };
  }, []);

  useEffect(() => {
    Object.values(players.current).forEach((audio) => {
      if (audio) audio.playbackRate = rate;
    });
  }, [rate]);

  return (
    <Stack spacing={2}>
      <Typography variant="caption">Playback speed for these recordings: {rate.toFixed(1)}x</Typography>
      <Slider aria-label="Recording playback speed" min={0.5} max={2} step={0.1} value={rate} onChange={(_, value) => setRate(value as number)} />
      <Stack direction={{ xs: "column", md: compact ? "column" : "row" }} spacing={2} useFlexGap flexWrap="wrap">
        {slugs.map((slug) => {
          const preview = EXTENSION_PREVIEWS[slug];
          return (
            <Box key={slug} sx={{ flex: compact ? 1 : { xs: 1, md: "1 1 260px" }, minWidth: 0, p: compact ? 0 : 2, border: compact ? 0 : 1, borderColor: "divider", borderRadius: 2 }}>
              {!compact && <Typography component="h3" variant="h6" gutterBottom>{labels?.[slug] || preview.platformName}</Typography>}
              <Stack spacing={1.5}>
                {preview.samples.map((sample) => {
                  const key = `${slug}:${sample.id}`;
                  return (
                    <Box key={key}>
                      <Typography variant="body2" gutterBottom>{sample.name}</Typography>
                      <audio
                        ref={(element) => { players.current[key] = element; }}
                        controls
                        preload="none"
                        src={sample.src}
                        aria-label={`${labels?.[slug] || preview.platformName} ${sample.name} recorded sample`}
                        data-recording-group={group.current}
                        style={{ width: "100%" }}
                        onPlay={(event) => {
                          document.querySelectorAll<HTMLAudioElement>("audio[data-recording-group]").forEach((audio) => {
                            if (audio !== event.currentTarget) audio.pause();
                          });
                          event.currentTarget.playbackRate = rate;
                          trackTool({ name: "tool_play_success", engine: "recording" });
                        }}
                        onError={() => {
                          setFailed(`${sample.name} could not be loaded.`);
                          trackTool({ name: "tool_error", reason: "sample" });
                        }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          );
        })}
      </Stack>
      {failed && <Typography role="alert" color="error">{failed} Reload the page or choose another sample.</Typography>}
      <Button variant="outlined" sx={{ alignSelf: "flex-start" }} onClick={() => Object.values(players.current).forEach((audio) => audio?.pause())}>Pause all recordings</Button>
    </Stack>
  );
}
