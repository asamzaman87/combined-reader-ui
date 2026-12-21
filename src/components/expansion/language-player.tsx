"use client";

import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import ListeningTest, { type ListeningOption } from "./listening-test";

export type LanguageSample = { label: string; text: string; englishMeaning: string };

export default function LanguagePlayer({
  samples,
  options,
  direction,
  lang,
  slug,
}: {
  samples: LanguageSample[];
  options: ListeningOption[];
  direction: "ltr" | "rtl";
  lang: string;
  slug: string;
}) {
  const [index, setIndex] = useState(0);
  return (
    <Stack spacing={2}>
      <Box>
        <Typography component="h3" variant="subtitle1" gutterBottom id={`${slug}-samples`}>Choose a sample to load into the player</Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap role="group" aria-labelledby={`${slug}-samples`}>
          {samples.map((sample, sampleIndex) => (
            <Button
              key={sample.label}
              variant={sampleIndex === index ? "contained" : "outlined"}
              aria-pressed={sampleIndex === index}
              onClick={() => setIndex(sampleIndex)}
              size="small"
            >
              {sample.label}
            </Button>
          ))}
        </Stack>
      </Box>
      <ListeningTest
        key={index}
        initialText={samples[index].text}
        options={options}
        direction={direction}
        lang={lang}
        textLabel={`${samples[index].label} (editable)`}
        filename={`${slug}-text-to-speech`}
        toolHref="/free-text-to-speech"
        toolLabel="Open the free text to speech tool"
      />
    </Stack>
  );
}
