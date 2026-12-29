"use client";

import { useState } from "react";
import { Button, Stack, Typography } from "@mui/material";
import { localeFromPath, localizedPath } from "@/lib/i18n/locales";

export default function DesktopLink({ path }: { path: string }) {
  const [fallback, setFallback] = useState("");
  const [copied, setCopied] = useState(false);
  async function copyLink() {
    const url = new URL(localizedPath(localeFromPath(location.pathname), path), location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setFallback(url);
    }
  }

  return (
    <Stack spacing={1} alignItems="center" sx={{ display: { xs: "flex", md: "none" }, my: 2 }}>
      <Typography variant="body2">On a phone? Use browser speech here or install on desktop.</Typography>
      <Button href="/free-text-to-speech">Listen in the browser</Button>
      <Button onClick={copyLink} variant="outlined">{copied ? "Desktop link copied" : "Copy desktop link"}</Button>
      {fallback && <input aria-label="Desktop link" readOnly value={fallback} onFocus={e => e.target.select()} />}
    </Stack>
  );
}
