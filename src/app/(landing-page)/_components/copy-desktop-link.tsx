"use client";

import { useState } from "react";
import { Button, Stack, Typography } from "@mui/material";
import { localeFromPath, localizedPath } from "@/lib/i18n/locales";

export default function CopyDesktopLink({ path = "/#browse-extensions" }: { path?: string }) {
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  return (
    <Stack spacing={1} alignItems="flex-start" sx={{ display: { xs: "flex", md: "none" } }}>
      <Typography variant="body2">Browser extensions install on a desktop browser. Copy this link to open it on your computer.</Typography>
      <Button
        variant="outlined"
        size="small"
        onClick={async () => {
          const locale = localeFromPath(window.location.pathname);
          const target = locale !== "en" && path.startsWith("/#") ? `/${locale}${path.slice(1)}` : localizedPath(locale, path);
          const url = new URL(target, "https://www.ai-readers.com").href;
          try {
            await navigator.clipboard.writeText(url);
            setStatus("Desktop link copied.");
          } catch {
            setFallback(url);
            setStatus("Copy the link below.");
          }
        }}
      >
        Copy desktop link
      </Button>
      {fallback && <input aria-label="Desktop link" readOnly value={fallback} onFocus={(event) => event.target.select()} style={{ width: "100%" }} />}
      {status && <Typography role="status" variant="caption">{status}</Typography>}
    </Stack>
  );
}
