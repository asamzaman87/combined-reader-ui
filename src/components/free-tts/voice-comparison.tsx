"use client";

import { useState } from "react";
import { Box, Stack, Typography, TextField, MenuItem, Link } from "@mui/material";
import { EXTENSIONS } from "@/data/extensions";
import { EXTENSION_PREVIEWS } from "@/data/homepage-previews";
import { trackTool } from "@/app/analytics";
import SampleVoices from "@/app/(landing-page)/_components/sample-voices";
import StoreInstallButtons from "@/app/(landing-page)/_components/store-install-buttons";
import { stopSampleVoice } from "@/app/(landing-page)/_components/sample-voice-player";

export default function VoiceComparison({ onListen }: { onListen: () => void }) {
  const [pair, setPair] = useState(["gpt-reader", "gemini-reader"]);
  return (
    <Box id="compare" sx={{ scrollMarginTop: 90, borderTop: 1, borderColor: "divider", pt: 3 }}>
      <Typography component="h2" variant="h5" gutterBottom>Compare extension voices</Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Choose two readers and play their recorded samples. To read your own PDF or save audio, install the reader you prefer.
      </Typography>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        {pair.map((slug, index) => {
          const reader = EXTENSIONS.find(item => item.slug === slug)!;
          return (
            <Stack key={index} spacing={2} sx={{ flex: 1, minWidth: 0, p: 2, border: 1, borderRadius: 2, borderColor: "divider" }}>
              <TextField select label={index ? "Second reader" : "First reader"} value={slug} size="small"
                onChange={event => {
                  stopSampleVoice();
                  const provider = event.target.value;
                  setPair(pair.map((item, i) => i === index ? provider : item));
                  trackTool({ name: "provider_selected", provider });
                }}>
                {EXTENSIONS.map(item => (
                  <MenuItem key={item.slug} value={item.slug} disabled={item.slug === pair[1 - index]}>{item.name}</MenuItem>
                ))}
              </TextField>
              <Box onClickCapture={onListen}>
                <SampleVoices extensionSlug={slug} samples={EXTENSION_PREVIEWS[slug].samples} />
              </Box>
              <Link href={"/" + slug} textAlign="center">Explore {reader.name}</Link>
              <StoreInstallButtons extension={reader} />
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}
