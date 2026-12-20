"use client";

import { useRef, useState } from "react";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import Link from "next/link";
import { trackTool } from "@/app/analytics";
import { extractPdf, selectPages, type PdfPageText } from "./pdf-extract";
import SpeechControls, { useDeviceSpeech } from "./speech-controls";

export default function PdfReader({ compact = false }: { compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [pages, setPages] = useState<PdfPageText[]>([]);
  const [fileName, setFileName] = useState("");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const speech = useDeviceSpeech();

  async function load(file: File | undefined) {
    if (!file) return;
    speech.stop();
    setBusy(true);
    setMessage("");
    try {
      const result = await extractPdf(file);
      setPages(result.pages);
      setFileName(file.name);
      setFrom(1);
      setTo(result.totalPages);
      const text = selectPages(result.pages, 1, result.totalPages);
      setPreview(text);
      const empty = result.pages.filter((page) => !page.text).length;
      if (empty === result.pages.length) {
        setMessage("No selectable text was found. This PDF may be a scan. Run optical character recognition first, then check the recognized text.");
      } else if (empty) {
        setMessage(`${empty} of ${result.pages.length} pages have no selectable text. Those pages may be scans.`);
      }
    } catch (error) {
      setPages([]);
      setPreview("");
      setFileName("");
      setMessage(error instanceof Error ? error.message : "This PDF could not be read.");
      trackTool({ name: "tool_error", reason: "file" });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function loadSample() {
    setBusy(true);
    try {
      const response = await fetch("/reading-sample.pdf");
      if (!response.ok) throw new Error("The sample PDF could not be loaded.");
      const blob = await response.blob();
      await load(new File([blob], "reading-sample.pdf", { type: "application/pdf" }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The sample PDF could not be loaded.");
      setBusy(false);
    }
  }

  function applyRange() {
    setPreview(selectPages(pages, Number(from) || 1, Number(to) || pages.length));
  }

  const spoken = preview.replace(/^\[Page \d+\]\n?/gm, "");

  return (
    <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Typography component="h2" variant="h5">Open a PDF on this device</Typography>
      <Typography variant="body2" color="text.secondary">
        The file is read in your browser and is not uploaded by this page. If you choose the Microsoft neural voice and agree to online processing, the extracted text you generate is sent to Microsoft’s speech service. Device voices keep playback local. A browser voice marked Online may send the extracted text to its speech service.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <Box
          component="label"
          sx={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            px: 2,
            py: 0.75,
            border: 1,
            borderColor: "primary.main",
            borderRadius: 1,
            color: "primary.main",
            cursor: "pointer",
            "&:focus-within": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
          }}
        >
          <span aria-hidden="true">Choose a PDF</span>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Choose a PDF"
            onChange={(event) => void load(event.currentTarget.files?.[0])}
            style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", cursor: "pointer" }}
          />
        </Box>
        <Button variant="outlined" onClick={() => void loadSample()} disabled={busy}>Load the sample PDF</Button>
      </Stack>
      {busy && <Typography role="status">Reading the PDF…</Typography>}
      {message && <Alert severity="warning">{message}</Alert>}
      {pages.length > 0 && (
        <>
          <Typography variant="body2">{fileName}: {pages.length} {pages.length === 1 ? "page" : "pages"}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <TextField label="From page" type="number" size="small" value={from} onChange={(event) => setFrom(Number(event.target.value))} inputProps={{ min: 1, max: pages.length }} sx={{ width: 130 }} />
            <TextField label="To page" type="number" size="small" value={to} onChange={(event) => setTo(Number(event.target.value))} inputProps={{ min: 1, max: pages.length }} sx={{ width: 130 }} />
            <Button variant="outlined" onClick={applyRange}>Preview page range</Button>
          </Stack>
          <TextField
            label="Reading order preview"
            multiline
            minRows={compact ? 5 : 8}
            maxRows={16}
            value={preview}
            onChange={(event) => setPreview(event.target.value)}
            helperText="Page labels are shown for checking and are left out of playback. Edit the text to remove headers, page numbers or columns that are out of order."
          />
          <SpeechControls speech={speech} text={spoken} label="Listen to this text" />
        </>
      )}
      {!compact && (
        <Typography variant="body2">
          For provider voices and saved audio, see <Link href="/google-reader">Google Reader</Link>, <Link href="/gemini-reader">Gemini Reader</Link> or the <Link href="/free-text-to-speech">free text-to-speech player</Link>. Split longer text into <Link href="/text-to-audiobook">audiobook chapters</Link>.
        </Typography>
      )}
    </Stack>
  );
}
