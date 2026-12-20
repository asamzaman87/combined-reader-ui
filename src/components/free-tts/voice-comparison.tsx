"use client";

import { useEffect, useState } from "react";
import { Box, Button, Stack, Typography, TextField, MenuItem, Link } from "@mui/material";
import { EXTENSIONS } from "@/data/extensions";
import { EXTENSION_PREVIEWS } from "@/data/homepage-previews";
import { trackTool } from "@/app/analytics";
import SampleVoices from "@/app/(landing-page)/_components/sample-voices";
import StoreInstallButtons from "@/app/(landing-page)/_components/store-install-buttons";
import { stopSampleVoice } from "@/app/(landing-page)/_components/sample-voice-player";
import RecordedSamples from "@/components/growth/recorded-samples";

const allowed = new Set(EXTENSIONS.map((item) => item.slug));

export function readPair(search: string) {
  const params = new URLSearchParams(search);
  const first = params.get("a") || "";
  const second = params.get("b") || "";
  const a = allowed.has(first) ? first : "gpt-reader";
  let b = allowed.has(second) ? second : "gemini-reader";
  if (a === b) b = EXTENSIONS.find((item) => item.slug !== a)?.slug || "gemini-reader";
  return [a, b];
}

export default function VoiceComparison({
  onListen,
  shareable = false,
}: {
  onListen?: () => void;
  shareable?: boolean;
}) {
  const [pair, setPair] = useState(["gpt-reader", "gemini-reader"]);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (shareable) setPair(readPair(window.location.search));
  }, [shareable]);

  function update(index: number, provider: string) {
    stopSampleVoice();
    const next = pair.map((item, i) => (i === index ? provider : item));
    setPair(next);
    trackTool({ name: "provider_selected", provider });
    if (shareable) {
      const url = new URL(window.location.href);
      url.searchParams.set("a", next[0]);
      url.searchParams.set("b", next[1]);
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }

  async function copyLink() {
    const url = new URL("/compare-voices", window.location.origin);
    url.searchParams.set("a", pair[0]);
    url.searchParams.set("b", pair[1]);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied("Comparison link copied");
    } catch {
      setCopied(url.href);
    }
  }

  return (
    <Box id="compare" sx={{ scrollMarginTop: 90, borderTop: shareable ? 0 : 1, borderColor: "divider", pt: shareable ? 0 : 3 }}>
      <Typography component="h2" variant="h5" gutterBottom>Compare extension voices</Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Choose two readers and play their recorded samples. These recordings play fixed clips and do not read the text you type. Clip lengths and wording can differ between providers. To read your own PDF or save audio, install the reader you prefer.
      </Typography>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        {pair.map((slug, index) => {
          const reader = EXTENSIONS.find(item => item.slug === slug)!;
          return (
            <Stack key={index} spacing={2} sx={{ flex: 1, minWidth: 0, p: 2, border: 1, borderRadius: 2, borderColor: "divider" }}>
              <TextField select label={index ? "Second reader" : "First reader"} value={slug} size="small"
                onChange={event => update(index, event.target.value)}>
                {EXTENSIONS.map(item => (
                  <MenuItem key={item.slug} value={item.slug} disabled={item.slug === pair[1 - index]}>{item.name}</MenuItem>
                ))}
              </TextField>
              {shareable ? (
                <RecordedSamples slugs={[slug]} labels={{ [slug]: reader.name }} compact />
              ) : (
                <Box onClickCapture={() => onListen?.()}>
                  <SampleVoices extensionSlug={slug} samples={EXTENSION_PREVIEWS[slug].samples} />
                </Box>
              )}
              <Typography variant="body2" color="text.secondary">
                {["gpt-reader", "google-reader", "claude-reader"].includes(slug)
                  ? "Free audio downloads in this extension are limited to about five minutes. Paid plans support longer downloads."
                  : "Check the extension for current download limits and paid plans."}
                {reader.edge ? " Available for Chrome, Firefox and Edge." : " Available for Chrome and Firefox."}
              </Typography>
              <Link href={"/" + slug} textAlign="center">Explore {reader.name}</Link>
              <StoreInstallButtons extension={reader} />
            </Stack>
          );
        })}
      </Stack>
      {shareable && (
        <Stack spacing={1} mt={2} alignItems="flex-start">
          <Button variant="outlined" onClick={() => void copyLink()}>Copy link to this pair</Button>
          {copied && (copied.startsWith("http")
            ? <TextField label="Comparison link" value={copied} InputProps={{ readOnly: true }} fullWidth size="small" onFocus={(event) => event.target.select()} />
            : <Typography role="status" variant="body2">{copied}</Typography>)}
        </Stack>
      )}
    </Box>
  );
}
