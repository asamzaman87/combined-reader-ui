"use client";

import { EXTENSIONS, type ReaderExtension } from "@/data/extensions";
import LandingTopBar from "../_components/landing-top-bar";
import StoreInstallButtons from "../_components/store-install-buttons";
import { LoadingButton } from "@mui/lab";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Image from "next/image";
import { FormEvent, Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

/** Matches the `extension` labels used by in-extension feedback submissions. */
const EXTENSION_FEEDBACK_LABEL: Record<string, string> = {
  "gpt-reader": "GPT-Reader",
  "google-reader": "Google-Reader",
  "gemini-reader": "Gemini-Reader",
  "claude-reader": "Claude-Reader",
  "grok-reader": "Grok-Reader",
  "qwen-reader": "Qwen-Reader",
  "pi-reader": "Pi-Reader",
  "mistral-reader": "Mistral-Reader",
  "clipchamp-reader": "Clipchamp-Reader",
};

/** These two can be used without creating or signing in to an account. */
const NO_ACCOUNT_SLUGS = ["clipchamp-reader", "google-reader"] as const;

const NO_ACCOUNT_NOTE: Record<(typeof NO_ACCOUNT_SLUGS)[number], string> = {
  "clipchamp-reader":
    "No account sign-up or sign-in. Open app.clipchamp.com and start reading.",
  "google-reader":
    "No account sign-up or sign-in. Read pages, PDFs, and documents right away.",
};

function detectBrowserLabel(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Edg/")) return "edge";
  if (ua.includes("Firefox/")) return "firefox";
  if (ua.includes("Chrome/") || ua.includes("CriOS/")) return "chrome";
  if (ua.includes("Safari/")) return "safari";
  return "unknown";
}

function UninstallFormInner() {
  const searchParams = useSearchParams();
  const extSlug = (searchParams.get("ext") || "").trim().toLowerCase();

  const currentExtension = useMemo(
    () => EXTENSIONS.find((ext) => ext.slug === extSlug),
    [extSlug]
  );
  const feedbackLabel =
    EXTENSION_FEEDBACK_LABEL[extSlug] ||
    currentExtension?.name ||
    "";

  const noAccountExtensions = useMemo(
    () =>
      NO_ACCOUNT_SLUGS.map((slug) =>
        EXTENSIONS.find((ext) => ext.slug === slug)
      ).filter((ext): ext is ReaderExtension => Boolean(ext && ext.slug !== extSlug)),
    [extSlug]
  );

  const otherExtensions = useMemo(
    () =>
      EXTENSIONS.filter(
        (ext) =>
          ext.slug !== extSlug &&
          !NO_ACCOUNT_SLUGS.includes(ext.slug as (typeof NO_ACCOUNT_SLUGS)[number])
      ),
    [extSlug]
  );

  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!feedbackLabel) {
      setError(
        "We could not tell which extension you uninstalled. Please use the uninstall link from the extension store."
      );
      return;
    }

    const trimmed = feedback.trim();
    if (!trimmed) {
      setError("Please tell us why you uninstalled before submitting.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/uninstall-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedback: trimmed,
          email: email.trim(),
          browser: detectBrowserLabel(),
          extension: feedbackLabel,
          extensionSlug: extSlug,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong while sending your feedback."
        );
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "Something went wrong while sending your feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <LandingTopBar />
      <Container maxWidth="md" sx={{ pb: { xs: 6, sm: 8 }, pt: { xs: 2, sm: 3 } }}>
        <Stack spacing={1.5} sx={{ mb: 3 }}>
          <Typography variant="h4" component="h1" fontWeight={800}>
            {currentExtension
              ? `Before you go — ${currentExtension.name}`
              : "Before you go"}
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
            {currentExtension
              ? `Sorry to see you uninstall ${currentExtension.name}. If you have a moment, tell us what went wrong — it helps us improve.`
              : "Sorry to see you go. If you have a moment, tell us what went wrong — it helps us improve."}
          </Typography>
          {!feedbackLabel && (
            <Alert severity="warning">
              Missing extension identity in the URL. Feedback can still be typed,
              but we need a valid uninstall link so we know which extension this
              is about.
            </Alert>
          )}
        </Stack>

        {currentExtension && (
          <Card
            variant="outlined"
            sx={{
              mb: 4,
              borderColor: "primary.main",
              bgcolor: "action.hover",
            }}
          >
            <CardContent>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", sm: "center" }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  sx={{ flex: 1 }}
                >
                  <Image
                    src={currentExtension.icon}
                    alt=""
                    width={48}
                    height={48}
                    style={{ borderRadius: 12 }}
                  />
                  <Box>
                    <Typography variant="h6" fontWeight={800}>
                      Uninstalled by accident?
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      Reinstall {currentExtension.name} from the same store you
                      used before. Your browser will add it back.
                    </Typography>
                  </Box>
                </Stack>
                <Box sx={{ minWidth: { sm: 220 } }}>
                  <StoreInstallButtons
                    extension={currentExtension}
                    size="comfortable"
                  />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}

        <Card variant="outlined" sx={{ mb: 4 }}>
          <CardContent>
            {submitted ? (
              <Stack spacing={1.25}>
                <Typography variant="h6" fontWeight={700}>
                  Thanks for the feedback
                </Typography>
                <Typography color="text.secondary">
                  We received your note
                  {currentExtension ? ` about ${currentExtension.name}` : ""}.
                  It helps us make the free readers better.
                </Typography>
              </Stack>
            ) : (
              <Box component="form" onSubmit={onSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Why did you uninstall?"
                    value={feedback}
                    onChange={(event) => setFeedback(event.target.value)}
                    multiline
                    minRows={4}
                    fullWidth
                    required
                    placeholder="What broke, what felt missing, or what would have kept you using it?"
                  />
                  <TextField
                    label="Email (optional)"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    fullWidth
                    placeholder="Only if you want a reply"
                  />
                  {error && <Alert severity="error">{error}</Alert>}
                  <Box>
                    <LoadingButton
                      type="submit"
                      variant="contained"
                      loading={loading}
                      disabled={!feedbackLabel}
                    >
                      Submit feedback
                    </LoadingButton>
                  </Box>
                </Stack>
              </Box>
            )}
          </CardContent>
        </Card>

        {noAccountExtensions.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Stack spacing={1.5} sx={{ mb: 2.5 }}>
              <Typography variant="h5" component="h2" fontWeight={800}>
                Try a reader that does not need an account
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
                {noAccountExtensions.length === 2
                  ? "Clipchamp Reader and Google Reader do not require an account sign-up or sign-in. Install one and start listening."
                  : `${noAccountExtensions[0].name} does not require an account sign-up or sign-in. Install it and start listening.`}
              </Typography>
            </Stack>
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                },
              }}
            >
              {noAccountExtensions.map((extension) => (
                <OtherExtensionCard
                  key={extension.slug}
                  extension={extension}
                  highlight
                />
              ))}
            </Box>
          </Box>
        )}

        <Stack spacing={1.5} sx={{ mb: 2.5 }}>
          <Typography variant="h5" component="h2" fontWeight={800}>
            We&apos;re sorry to see you go
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
            You can try our other free AI text-to-speech web extensions — each one
            is free to install and use with a different voice engine.
          </Typography>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
          }}
        >
          {otherExtensions.map((extension) => (
            <OtherExtensionCard key={extension.slug} extension={extension} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}

function OtherExtensionCard({
  extension,
  highlight = false,
}: {
  extension: ReaderExtension;
  highlight?: boolean;
}) {
  const noAccountNote =
    extension.slug === "clipchamp-reader" || extension.slug === "google-reader"
      ? NO_ACCOUNT_NOTE[extension.slug]
      : "";

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        borderColor: highlight ? "primary.main" : undefined,
        borderWidth: highlight ? 2 : 1,
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 1.25,
          height: "100%",
        }}
      >
        <Image
          src={extension.icon}
          alt=""
          width={56}
          height={56}
          style={{ borderRadius: 12 }}
        />
        <Typography variant="h6" fontWeight={800}>
          {extension.name}
        </Typography>
        <Stack direction="row" spacing={0.75} justifyContent="center" flexWrap="wrap">
          <Typography
            variant="caption"
            sx={{
              px: 1,
              py: 0.35,
              borderRadius: 999,
              bgcolor: "success.main",
              color: "success.contrastText",
              fontWeight: 800,
              letterSpacing: 0.4,
            }}
          >
            Free
          </Typography>
          {highlight && (
            <Typography
              variant="caption"
              sx={{
                px: 1,
                py: 0.35,
                borderRadius: 999,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 800,
                letterSpacing: 0.4,
              }}
            >
              No account required
            </Typography>
          )}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
          {highlight && noAccountNote ? noAccountNote : extension.shortBlurb}
        </Typography>
        <StoreInstallButtons extension={extension} size="comfortable" />
      </CardContent>
    </Card>
  );
}

export default function UninstallForm() {
  return (
    <Suspense
      fallback={
        <Box>
          <LandingTopBar />
          <Container maxWidth="md" sx={{ py: 6 }}>
            <Typography>Loading…</Typography>
          </Container>
        </Box>
      }
    >
      <UninstallFormInner />
    </Suspense>
  );
}
