"use client";

import { useState } from "react";
import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";

function SpeedCalculator() {
  const [words, setWords] = useState("1500");
  const [wpm, setWpm] = useState("150");
  const [speed, setSpeed] = useState("1");
  const count = Number(words);
  const rate = Number(wpm);
  const factor = Number(speed);
  const valid = count > 0 && rate > 0 && factor > 0;
  const totalSeconds = valid ? Math.round((count / (rate * factor)) * 60) : 0;
  const whole = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return (
    <Stack spacing={2} component="section" aria-label="Listening time calculator">
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
        <TextField sx={{ flex: { sm: "1 1 140px" } }} label="Word count" type="number" value={words} onChange={(event) => setWords(event.target.value)} inputProps={{ min: 1 }} />
        <TextField sx={{ flex: { sm: "1 1 240px" } }} label="Speaking rate (words per minute)" type="number" value={wpm} onChange={(event) => setWpm(event.target.value)} inputProps={{ min: 1 }} />
        <TextField select label="Playback speed" value={speed} onChange={(event) => setSpeed(event.target.value)} sx={{ flex: { sm: "1 1 240px" } }}>
          {["0.75", "1", "1.25", "1.5", "2"].map((value) => <MenuItem key={value} value={value}>{value}×</MenuItem>)}
        </TextField>
      </Stack>
      <Typography role="status">
        {valid
          ? `Estimated listening time: ${whole} minutes and ${seconds} seconds.`
          : "Enter a word count and speaking rate greater than zero."}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Estimate = word count ÷ (speaking rate × playback speed). The speaking rate is an assumption you can change.
      </Typography>
    </Stack>
  );
}

function FileSizeCalculator() {
  const [minutes, setMinutes] = useState("10");
  const [seconds, setSeconds] = useState("0");
  const [bitrate, setBitrate] = useState("128");
  const duration = Number(minutes) * 60 + Number(seconds);
  const rate = Number(bitrate);
  const valid = Number(minutes) >= 0 && Number(seconds) >= 0 && duration > 0 && rate > 0;
  const megabytes = valid ? (rate * duration) / 8000 : 0;
  return (
    <Stack spacing={2} component="section" aria-label="MP3 file size calculator">
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
        <TextField sx={{ flex: { sm: "1 1 150px" } }} label="Minutes" type="number" value={minutes} onChange={(event) => setMinutes(event.target.value)} inputProps={{ min: 0 }} />
        <TextField sx={{ flex: { sm: "1 1 150px" } }} label="Seconds" type="number" value={seconds} onChange={(event) => setSeconds(event.target.value)} inputProps={{ min: 0, max: 59 }} />
        <TextField sx={{ flex: { sm: "1 1 150px" } }} label="Bitrate (kbps)" type="number" value={bitrate} onChange={(event) => setBitrate(event.target.value)} inputProps={{ min: 1 }} />
      </Stack>
      <Typography role="status">
        {valid ? `Estimated file size: ${megabytes.toFixed(2)} MB (${Math.round(megabytes * 1000).toLocaleString()} kB).` : "Enter a duration and bitrate greater than zero."}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Estimate = bitrate in kbps × duration in seconds ÷ 8,000. Units here use 1 MB = 1,000 kB.
      </Typography>
    </Stack>
  );
}

function PronunciationList() {
  const [rows, setRows] = useState([
    { original: "API", spoken: "A P I" },
    { original: "Q3", spoken: "quarter three" },
    { original: "Dr.", spoken: "Doctor" },
  ]);
  const [text, setText] = useState("Dr. Nguyen will present the API results for Q3.");
  const [result, setResult] = useState("");

  function apply() {
    let output = text;
    for (const row of rows) {
      if (!row.original.trim()) continue;
      const escaped = row.original.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, "gu");
      output = output.replace(pattern, (_match, prefix: string) => `${prefix}${row.spoken}`);
    }
    setResult(output);
  }

  return (
    <Stack spacing={2} component="section" aria-label="Pronunciation list">
      {rows.map((row, index) => (
        <Stack key={index} direction={{ xs: "column", sm: "row" }} spacing={1}>
          <TextField
            label={`Written form ${index + 1}`}
            value={row.original}
            onChange={(event) => setRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, original: event.target.value } : item))}
          />
          <TextField
            label={`Spoken form ${index + 1}`}
            value={row.spoken}
            onChange={(event) => setRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, spoken: event.target.value } : item))}
          />
        </Stack>
      ))}
      <Button variant="outlined" onClick={() => setRows((current) => [...current, { original: "", spoken: "" }])} sx={{ alignSelf: "flex-start" }}>
        Add a pronunciation
      </Button>
      <TextField label="Text to update" multiline minRows={3} value={text} onChange={(event) => setText(event.target.value)} />
      <Button variant="contained" onClick={apply} sx={{ alignSelf: "flex-start" }}>Apply pronunciation list</Button>
      {result && (
        <Box>
          <Typography component="h3" variant="subtitle1">Listening copy</Typography>
          <Typography sx={{ whiteSpace: "pre-wrap" }}>{result}</Typography>
          <Typography variant="body2" color="text.secondary">Copy this listening copy into a speech tool. The original text above is unchanged.</Typography>
        </Box>
      )}
      <Typography variant="caption" color="text.secondary">This list stays in the page while it is open and is not sent to analytics.</Typography>
    </Stack>
  );
}

export default function ArticleTool({ kind }: { kind: string }) {
  if (kind === "speed") return <SpeedCalculator />;
  if (kind === "filesize") return <FileSizeCalculator />;
  if (kind === "pronunciation") return <PronunciationList />;
  return null;
}
