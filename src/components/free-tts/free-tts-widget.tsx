"use client";

import {
  Alert,
  Box,
  Button,
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { stopSampleVoice } from "@/app/(landing-page)/_components/sample-voice-player";
import VoiceComparison from "./voice-comparison";
import { trackTool } from "@/app/analytics";
import { useCallback, useState } from "react";
import type { FreeTtsWidgetProps } from "./types";
import { useFreeTts } from "./use-free-tts";
import ServerVoiceControls, { useServerVoice } from "./server-voice";

const DEFAULT_TEXT =
  "The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.";

export default function FreeTtsWidget({
  variant = "full",
  maxChars = 5000,
}: FreeTtsWidgetProps) {
  const [fileError, setFileError] = useState("");
  const [text, setText] = useState(DEFAULT_TEXT);
  const [engine, setEngine] = useState<"server" | "browser">("server");
  const {
    loading,
    browserVoices,
    browserVoiceId,
    setBrowserVoiceId,
    rate,
    setRate,
    isSpeaking,
    error,
    speak,
    stop,
  } = useFreeTts();
  const stopBrowser = useCallback(() => {
    stop();
    stopSampleVoice();
  }, [stop]);
  const server = useServerVoice(stopBrowser);

  const isCompact = variant === "compact";
  const charCount = text.length;
  const canSubmit = text.trim().length > 0 && charCount <= maxChars;

  return (
    <Card variant="outlined" sx={{ p: { xs: 2, sm: isCompact ? 2 : 3 } }}>
      <Stack spacing={2}>
        {!isCompact && (
          <Box>
            <Typography component="h3" variant="h6" color="text.primary" gutterBottom>
              Free online text-to-speech
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No account needed. The recommended Microsoft neural voice sends text to Microsoft’s speech service when you generate audio. You can choose a browser voice instead. Device voices use local speech, and browser voices marked Online may send text to a speech service.
            </Typography>
          </Box>
        )}

        <Box
          component="label"
          sx={{
            alignSelf: "start",
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            px: 2,
            py: 0.75,
            border: 1,
            borderColor: "primary.main",
            borderRadius: 1,
            color: "primary.main",
            cursor: "pointer",
            fontWeight: 500,
            "&:focus-within": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
          }}
        >
          <span aria-hidden="true">Open a text file</span>
          <input type="file" accept=".txt,text/plain" aria-label="Open a text file"
            style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", cursor: "pointer" }}
            onChange={async event => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              try {
                if (!/\.txt$/i.test(file.name) || file.size > maxChars * 4) throw new Error();
                const contents = await file.text();
                if (!contents.trim() || contents.length > maxChars) throw new Error();
                stop();
                server.stop();
                server.clearAudio();
                setFileError("");
                setText(contents);
              } catch {
                setFileError("Choose a nonempty .txt file of up to " + maxChars + " characters.");
                trackTool({ name: "tool_error", reason: "file" });
              }
            }}
          />
        </Box>
        {fileError && <Alert severity="warning">{fileError}</Alert>}
        <TextField
          multiline
          minRows={isCompact ? 4 : 6}
          maxRows={isCompact ? 8 : 12}
          fullWidth
          label="Text to speak"
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, maxChars))}
          helperText={`${charCount.toLocaleString()} / ${maxChars.toLocaleString()} characters`}
        />

        <FormControl fullWidth size="small">
          <InputLabel id="tts-engine-label">Speech engine</InputLabel>
          <Select
            labelId="tts-engine-label"
            label="Speech engine"
            value={engine}
            onChange={(event) => {
              stop();
              stopSampleVoice();
              server.stop();
              setEngine(event.target.value as "server" | "browser");
            }}
          >
            <MenuItem value="server">Microsoft neural voice · Online server voice (recommended)</MenuItem>
            <MenuItem value="browser">Browser voice · Device or online system voice</MenuItem>
          </Select>
        </FormControl>

        {engine === "server" ? (
          <ServerVoiceControls server={server} text={text} />
        ) : (
          <>
            <FormControl fullWidth size="small">
              <InputLabel id="tts-voice-label">Browser voice</InputLabel>
              <Select
                labelId="tts-voice-label"
                label="Browser voice"
                value={browserVoiceId}
                onChange={(event) => setBrowserVoiceId(event.target.value)}
                disabled={!browserVoices.length}
              >
                {browserVoices.map((voice) => (
                  <MenuItem key={voice.id} value={voice.id}>
                    {voice.name} ({voice.lang})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box px={1}>
              <Typography variant="caption" color="text.secondary">
                Voices marked Device use local speech. Voices marked Online may send the text to a speech service. Speed: {rate.toFixed(1)}x
              </Typography>
              <Slider aria-label="Playback speed"
                min={0.5}
                max={2}
                step={0.1}
                value={rate}
                onChange={(_, value) => setRate(value as number)}
                size="small"
              />
            </Box>

            {!browserVoices.length && (
              <Typography role="status" variant="body2">
                {loading ? "Loading voices…" : "No voice list available. Try Play for the system default or enable a speech voice in your device settings."}
              </Typography>
            )}
            {error && <Alert severity="warning">{error}</Alert>}

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button variant="contained" disabled={!canSubmit} onClick={() => { stopSampleVoice(); server.stop(); speak(text); }}>
                {isSpeaking ? "Restart" : "Play"}
              </Button>
              <Button variant="outlined" disabled={!isSpeaking} onClick={stop}>
                Stop
              </Button>
            </Stack>
          </>
        )}
        <VoiceComparison onListen={() => { stop(); server.stop(); }} />
      </Stack>
    </Card>
  );
}
