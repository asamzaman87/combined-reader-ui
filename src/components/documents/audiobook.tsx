"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Checkbox, FormControlLabel, List, ListItemButton, ListItemText, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import SpeechControls, { useDeviceSpeech } from "./speech-controls";

const SAMPLE = `Chapter 1: The Last Ferry

The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.

She followed the path beside the harbour wall. The wind carried the sound of a bell from the hill.

Chapter 2: The Second Route

At the top of the hill, Nina saw the lights of the village. A narrow bridge crossed the stream below the old mill.

She checked the map once more, folded it into her coat, and started down toward the bridge.`;

const STORAGE_KEY = "ai-readers-audiobook-position-v1";

type Chapter = { title: string; text: string };

export function splitChapters(source: string): Chapter[] {
  const parts = source.split(/^(?=chapter\s+\d+\b.*$)/gim).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return [];
  return parts.map((part, index) => {
    const [first, ...rest] = part.split("\n");
    const heading = /^chapter\s+\d+/i.test(first);
    return {
      title: heading ? first.trim() : `Chapter ${index + 1}`,
      text: (heading ? rest.join("\n") : part).trim(),
    };
  }).filter((chapter) => chapter.text);
}

export default function Audiobook() {
  const [source, setSource] = useState(SAMPLE);
  const [chapters, setChapters] = useState<Chapter[]>(() => splitChapters(SAMPLE));
  const [index, setIndex] = useState(0);
  const [remember, setRemember] = useState(false);
  const [notice, setNotice] = useState("");
  const speech = useDeviceSpeech();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const value = JSON.parse(saved) as { index?: number; source?: string };
      if (typeof value.source === "string" && Number.isInteger(value.index)) {
        setRemember(true);
        setSource(value.source);
        const next = splitChapters(value.source);
        setChapters(next);
        setIndex(Math.min(Math.max(value.index ?? 0, 0), Math.max(next.length - 1, 0)));
        setNotice("Restored the chapter saved in this browser.");
      }
    } catch {
      // Ignore unavailable storage.
    }
  }, []);

  useEffect(() => {
    if (!remember) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ index, source }));
    } catch {
      setNotice("This browser did not allow the reading position to be saved.");
    }
  }, [remember, index, source]);

  function updateSource(value: string) {
    speech.stop();
    setSource(value);
    const next = splitChapters(value);
    setChapters(next);
    setIndex(0);
  }

  function choose(next: number) {
    speech.stop();
    setIndex(next);
  }

  function changeRemember(checked: boolean) {
    setRemember(checked);
    if (!checked) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Storage may be unavailable.
      }
      setNotice("Saved reading position removed from this browser.");
    }
  }

  const chapter = chapters[index];

  return (
    <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography component="h2" variant="h5">Split text into chapters and listen</Typography>
      <Typography variant="body2" color="text.secondary">
        Start a line with “Chapter” and a number to create a chapter. Playback uses the recommended Microsoft neural voice when you generate audio, which sends the chapter text to Microsoft’s speech service, and the generated chapter can be downloaded as an MP3. Browser voices remain available. Each server request accepts up to 5,000 characters, so split longer chapters before generating them. Reader extensions can also save audio, subject to their download limits.
      </Typography>
      <TextField label="Book text" multiline minRows={8} maxRows={16} value={source} onChange={(event) => updateSource(event.target.value.slice(0, 100000))} />
      <FormControlLabel
        control={<Checkbox checked={remember} onChange={(event) => changeRemember(event.target.checked)} />}
        label="Remember my chapter and text in this browser"
      />
      {notice && <Alert severity="info">{notice}</Alert>}
      {chapters.length === 0 ? (
        <Alert severity="warning">Add some text to create a chapter.</Alert>
      ) : (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <List aria-label="Audiobook chapters" dense sx={{ minWidth: { md: 240 } }}>
            {chapters.map((item, chapterIndex) => (
              <ListItemButton key={`${item.title}-${chapterIndex}`} selected={chapterIndex === index} onClick={() => choose(chapterIndex)}>
                <ListItemText primary={item.title} secondary={`${item.text.length.toLocaleString()} characters`} />
              </ListItemButton>
            ))}
          </List>
          <Stack spacing={2} sx={{ flex: 1 }}>
            <Typography component="h3" variant="subtitle1">{chapter.title}</Typography>
            <Typography sx={{ whiteSpace: "pre-wrap", maxHeight: 240, overflow: "auto" }}>{chapter.text}</Typography>
            <SpeechControls
              speech={speech}
              text={chapter.text}
              label="Play this chapter"
            />
            <Stack direction="row" spacing={1}>
              <Button disabled={index === 0} onClick={() => choose(index - 1)}>Previous chapter</Button>
              <Button disabled={index >= chapters.length - 1} onClick={() => choose(index + 1)}>Next chapter</Button>
            </Stack>
          </Stack>
        </Stack>
      )}
      <Typography variant="body2">
        Open a book with <Link href="/epub-reader-aloud">the EPUB reader</Link>, extract a <Link href="/pdf-reader-aloud">PDF</Link>, or <Link href="/compare-voices">compare recorded voices</Link>.
      </Typography>
    </Stack>
  );
}
