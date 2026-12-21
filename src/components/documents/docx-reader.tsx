"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import SpeechControls, { useDeviceSpeech } from "./speech-controls";
import { extractDocx, sectionAsSpeech, type DocxContent } from "./docx-extract";
import { trackTool } from "@/app/analytics";

export default function DocxReader() {
  const speech = useDeviceSpeech();
  const [content, setContent] = useState<DocxContent | null>(null);
  const [fileName, setFileName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [tables, setTables] = useState(true);
  const [tableHeaders, setTableHeaders] = useState(true);
  const [footnotes, setFootnotes] = useState(true);
  const [error, setError] = useState("");
  const [edited, setEdited] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const noteMap = useMemo(() => new Map((content?.footnotes ?? []).map((note) => [note.id, note.text])), [content]);

  const extractedText = useMemo(() => {
    if (!content) return "";
    return content.sections
      .filter((section) => selected.includes(section.id))
      .map((section) => sectionAsSpeech(section, { tables, tableHeaders, footnotes: footnotes ? noteMap : null }))
      .filter(Boolean)
      .join("\n\n");
  }, [content, selected, tables, tableHeaders, footnotes, noteMap]);

  const text = edited ?? extractedText;

  async function open(file: File) {
    speech.stop();
    setBusy(true);
    setError("");
    setEdited(null);
    try {
      const result = await extractDocx(file);
      setContent(result);
      setFileName(file.name);
      setSelected(result.sections.map((section) => section.id));
    } catch (failure) {
      setContent(null);
      setError((failure as Error).message || "This document could not be read.");
      trackTool({ name: "tool_error", reason: "file" });
    } finally {
      setBusy(false);
    }
  }

  function toggle(id: string) {
    setEdited(null);
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  const tablesFound = content?.sections.some((section) => section.blocks.some((block) => block.kind === "table")) ?? false;

  return (
    <Stack spacing={2}>
      <Box>
        <Button component="label" variant="contained" disabled={busy}>
          {busy ? "Opening…" : "Choose a .docx file"}
          <input
            type="file"
            hidden
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.doc"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void open(file);
            }}
          />
        </Button>{" "}
        <Button variant="outlined" href="/word-sample.docx" download sx={{ ml: 1 }}>Download the sample document</Button>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          The document is opened in this browser. Its contents are not uploaded for extraction. If you generate audio with a Microsoft neural voice, the text selected for playback is sent to Microsoft’s speech service. Files up to 20 MB are accepted. Classic .doc files are not supported.
        </Typography>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {content && (
        <>
          <Typography component="h2" variant="h6">Headings in {fileName}</Typography>
          <FormGroup>
            {content.sections.map((section) => (
              <FormControlLabel
                key={section.id}
                sx={{ pl: Math.max(0, section.level - 1) * 2 }}
                control={<Checkbox checked={selected.includes(section.id)} onChange={() => toggle(section.id)} />}
                label={section.level ? `${section.title} (heading ${section.level})` : section.title}
              />
            ))}
          </FormGroup>
          <Stack direction="row" spacing={1}>
            <Button size="small" onClick={() => { setEdited(null); setSelected(content.sections.map((section) => section.id)); }}>Select all</Button>
            <Button size="small" onClick={() => { setEdited(null); setSelected([]); }}>Clear selection</Button>
          </Stack>
          <FormGroup row>
            {tablesFound && (
              <FormControlLabel control={<Checkbox checked={tables} onChange={(event) => { setEdited(null); setTables(event.target.checked); }} />} label="Read tables" />
            )}
            {tablesFound && tables && (
              <FormControlLabel control={<Checkbox checked={tableHeaders} onChange={(event) => { setEdited(null); setTableHeaders(event.target.checked); }} />} label="Say the column heading before each cell" />
            )}
            {content.footnotes.length > 0 && (
              <FormControlLabel control={<Checkbox checked={footnotes} onChange={(event) => { setEdited(null); setFootnotes(event.target.checked); }} />} label="Read footnotes where they are referenced" />
            )}
          </FormGroup>

          <Box component="section" aria-label="Document preview">
            <Typography component="h2" variant="h6" gutterBottom>Document preview</Typography>
            {content.sections.map((section) => (
              <Box key={section.id} sx={{ mb: 2, opacity: selected.includes(section.id) ? 1 : 0.45 }}>
                {section.blocks.map((block, index) => {
                  if (block.kind === "heading") {
                    return <Typography key={index} component={block.level <= 1 ? "h3" : "h4"} variant={block.level <= 1 ? "h6" : "subtitle1"}>{block.text}</Typography>;
                  }
                  if (block.kind === "paragraph") return <Typography key={index} sx={{ whiteSpace: "pre-wrap" }}>{block.text}</Typography>;
                  return (
                    <Box key={index} sx={{ overflowX: "auto" }}>
                      <Table size="small" aria-label="Table from the document">
                        <TableHead>
                          <TableRow>{block.rows[0]?.map((cell, cellIndex) => <TableCell key={cellIndex} component="th" scope="col">{cell}</TableCell>)}</TableRow>
                        </TableHead>
                        <TableBody>
                          {block.rows.slice(1).map((row, rowIndex) => (
                            <TableRow key={rowIndex}>{row.map((cell, cellIndex) => <TableCell key={cellIndex}>{cell}</TableCell>)}</TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  );
                })}
              </Box>
            ))}
            {content.footnotes.length > 0 && (
              <Box>
                <Typography component="h3" variant="subtitle1">Footnotes</Typography>
                <ol>{content.footnotes.map((note) => <li key={note.id}>{note.text}</li>)}</ol>
              </Box>
            )}
            {content.ignored.length > 0 && <Typography variant="body2" color="text.secondary">{content.ignored.join(" ")}</Typography>}
          </Box>
        </>
      )}
      <TextField
        label="Text that will be read"
        multiline
        minRows={6}
        value={text}
        onChange={(event) => setEdited(event.target.value)}
        placeholder="Open a .docx file, or paste text here."
        helperText={edited !== null ? "You edited this text. Changing the heading selection replaces your edits." : "This text follows the headings and options you selected."}
      />
      <SpeechControls speech={speech} text={text} filename="word-document.mp3" label="Read document" />
    </Stack>
  );
}
