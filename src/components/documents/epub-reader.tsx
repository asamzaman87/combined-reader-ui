"use client";

import { useRef, useState } from "react";
import { Alert, Box, Button, List, ListItemButton, ListItemText, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import { trackTool } from "@/app/analytics";
import { extractEpub, type EpubChapter } from "./epub-extract";
import SpeechControls, { useDeviceSpeech } from "./speech-controls";

export default function EpubReader() {
  const input = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [chapters, setChapters] = useState<EpubChapter[]>([]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const speech = useDeviceSpeech();

  async function load(file: File | undefined) {
    if (!file) return;
    speech.stop();
    setBusy(true);
    setMessage("");
    try {
      if (!/\.epub$/i.test(file.name)) throw new Error("Choose a file ending in .epub.");
      const book = await extractEpub(file);
      setTitle(book.title);
      setChapters(book.chapters);
      setIndex(0);
      setText(book.chapters[0].text);
    } catch (error) {
      setChapters([]);
      setText("");
      setTitle("");
      setMessage(error instanceof Error ? error.message : "This EPUB could not be read.");
      trackTool({ name: "tool_error", reason: "file" });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function loadSample() {
    try {
      const response = await fetch("/sample-book.epub");
      if (!response.ok) throw new Error("The sample book could not be loaded.");
      await load(new File([await response.blob()], "sample-book.epub", { type: "application/epub+zip" }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The sample book could not be loaded.");
    }
  }

  function choose(next: number) {
    speech.stop();
    setIndex(next);
    setText(chapters[next]?.text || "");
  }

  return (
    <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography component="h2" variant="h5">Open a DRM-free EPUB</Typography>
      <Typography variant="body2" color="text.secondary">
        The book stays in this browser. Embedded scripts, styles and external media are removed before the chapter text is shown. Files are limited to 25 MB, and archives that expand beyond 60 MB are rejected.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <Box component="label" sx={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", px: 2, py: 0.75, border: 1, borderColor: "primary.main", borderRadius: 1, color: "primary.main", cursor: "pointer", "&:focus-within": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 } }}>
          <span aria-hidden="true">Choose an EPUB</span>
          <input ref={input} type="file" accept=".epub,application/epub+zip" aria-label="Choose an EPUB" onChange={(event) => void load(event.currentTarget.files?.[0])} style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", cursor: "pointer" }} />
        </Box>
        <Button variant="outlined" onClick={() => void loadSample()} disabled={busy}>Load the sample book</Button>
      </Stack>
      {busy && <Typography role="status">Opening the book…</Typography>}
      {message && <Alert severity="warning">{message}</Alert>}
      {chapters.length > 0 && (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Box sx={{ minWidth: { md: 240 } }}>
            <Typography component="p" variant="subtitle1">{title}</Typography>
            <List aria-label="Chapters" dense>
              {chapters.map((chapter, chapterIndex) => (
                <ListItemButton key={chapter.href} selected={chapterIndex === index} onClick={() => choose(chapterIndex)}>
                  <ListItemText primary={`${chapterIndex + 1}. ${chapter.title}`} />
                </ListItemButton>
              ))}
            </List>
            <Stack direction="row" spacing={1}>
              <Button size="small" disabled={index === 0} onClick={() => choose(index - 1)}>Previous chapter</Button>
              <Button size="small" disabled={index >= chapters.length - 1} onClick={() => choose(index + 1)}>Next chapter</Button>
            </Stack>
          </Box>
          <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
            <TextField label={/^chapter\s+\d+/i.test(chapters[index].title) ? chapters[index].title : `Chapter ${index + 1}: ${chapters[index].title}`} multiline minRows={8} maxRows={16} value={text} onChange={(event) => setText(event.target.value)} />
            <SpeechControls speech={speech} text={text} label="Listen to this chapter" />
          </Stack>
        </Stack>
      )}
      <Typography variant="body2">
        Continue with <Link href="/text-to-audiobook">chapters and saved reading position</Link> or <Link href="/pdf-reader-aloud">a PDF</Link>.
      </Typography>
    </Stack>
  );
}
