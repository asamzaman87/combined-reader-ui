"use client";

import { useState } from "react";
import { Button, Stack, TextField, Typography } from "@mui/material";
import SpeechControls, { useDeviceSpeech } from "@/components/documents/speech-controls";

export function omitCode(source: string) {
  return source.replace(/```[\s\S]*?```/g, "").replace(/\n{3,}/g, "\n\n").trim();
}

export default function CodeExample({ source }: { source: string }) {
  const [text, setText] = useState(() => omitCode(source));
  const speech = useDeviceSpeech();
  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        The text below starts with the fenced code block removed. Listen with the recommended Microsoft neural voice or a browser voice so you can check the prose before moving it to an extension.
      </Typography>
      <TextField label="Text prepared for listening" multiline minRows={4} value={text} onChange={(event) => setText(event.target.value)} />
      <Button variant="outlined" sx={{ alignSelf: "flex-start" }} onClick={() => setText(omitCode(source))}>Remove code blocks again</Button>
      <SpeechControls speech={speech} text={text} label="Listen to the prose" />
    </Stack>
  );
}
