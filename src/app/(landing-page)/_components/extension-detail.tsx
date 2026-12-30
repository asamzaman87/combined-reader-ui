"use client";
import PageBreadcrumbs from "@/components/review/page-breadcrumbs";

import { type ReaderExtension } from "@/data/extensions";
import { EXTENSION_PREVIEWS } from "@/data/homepage-previews";
import {
  alpha,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Container,
  Grid,
  Link,
  Typography,
} from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import DesktopLink from "@/app/desktop-link";
import { SEO_FUNNEL_PAGES } from "@/data/seo-funnel-pages";
import LandingTopBar from "./landing-top-bar";
import SampleVoices from "./sample-voices";

type StoreKey = "chrome" | "firefox" | "edge";

const STORE_META: Record<
  StoreKey,
  { label: string; icon: string; color: "success" }
> = {
  chrome: {
    label: "CHROME",
    icon: "/images/chrome.png",
    color: "success",
  },
  firefox: {
    label: "FIREFOX",
    icon: "/images/firefox.png",
    color: "success",
  },
  edge: {
    label: "EDGE",
    icon: "/images/edge.png",
    color: "success",
  },
};

export default function ExtensionDetail({
  extension,
}: {
  extension: ReaderExtension;
}) {
  const guide = SEO_FUNNEL_PAGES.find(page => page.extensionSlug === extension.slug);
  const preview = EXTENSION_PREVIEWS[extension.slug];
  const stores = (
    [
      ["chrome", extension.chrome],
      ["firefox", extension.firefox],
      ["edge", extension.edge],
    ] as const
  ).filter((entry): entry is [StoreKey, string] => Boolean(entry[1]));

  return (
    <Box
      id="download-header"
      sx={(theme) => ({
        width: "100%",
        backgroundImage:
          theme.palette.mode === "light"
            ? "linear-gradient(180deg, #CEE5FD, #FFF)"
            : `linear-gradient(#02294F, ${alpha("#090E10", 0.0)})`,
        backgroundSize: "100% 20%",
        backgroundRepeat: "no-repeat",
      })}
    >
      <LandingTopBar />
      <PageBreadcrumbs />
      <Container
        sx={{
          pt: { xs: 4, sm: 6 },
          pb: { xs: 8, sm: 12 },
        }}
      >
        <Box sx={{ width: "100%", textAlign: "center" }}>
          <Image
            src={extension.icon}
            width={100}
            height={100}
            alt={`${extension.name} logo`}
            style={{ borderRadius: "50%" }}
          />
          <Typography component="h1" variant="h3" color="text.primary">
            {extension.slug === "google-reader"
              ? "Google Reader voice extension"
              : extension.slug === "gemini-reader"
                ? "Gemini Reader text to speech"
                : extension.slug === "claude-reader"
                  ? "Claude Reader read aloud"
                  : extension.name}
          </Typography>
          {extension.slug === "google-reader" && (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              Google Reader here is a voice extension for listening to PDFs, articles and documents.
              It is not the Google Reader RSS feed service, which Google discontinued in 2013.
            </Typography>
          )}
          <Typography variant="body2" sx={{ mt: 1 }}>
            <Link component={NextLink} href={`/compare-voices?a=${extension.slug}&b=${extension.slug === "gpt-reader" ? "gemini-reader" : "gpt-reader"}`}>Compare recorded voices</Link>
            {" · "}
            <Link component={NextLink} href="/free-text-to-speech">Try browser speech</Link>
          </Typography>
          <Typography component="p" variant="h5" color="text.secondary">
            {extension.tagline}
          </Typography>

          <Grid container my={1} spacing={5} alignItems="center">
            <Grid item xs={12} md={extension.youtubeEmbed ? 7 : 12}>
              <Typography
                component="h2"
                variant="h5"
                color="text.primary"
                textAlign="left"
                py={2}
              >
                Listen with {extension.name}
              </Typography>
              <Typography component="p"
                variant="subtitle2"
                color="text.secondary"
                textAlign="left"
              >
                {extension.shortBlurb} {guide?.intro[0]} Start with the free tier.
                {" Short audio downloads are free. Paid plans support longer downloads."}
                {guide && <>{" "}<Link component={NextLink} href={"/" + guide.slug}>Read the setup guide</Link></>}
              </Typography>

              <Typography component="p" variant="subtitle2" color="text.secondary" textAlign="left" sx={{ mt: 1 }}>
                Microsoft voices are included and need no account. Listen on the webpage you are reading, paste text, or upload PDF, DOC, DOCX, TXT and EPUB files.
              </Typography>

              <DesktopLink path={"/" + extension.slug} />
              <Box
                py={3}
                display="flex"
                flexDirection="column"
                alignItems="center"
                width="100%"
                gap={2}
              >
                <Box
                  display="flex"
                  justifyContent="center"
                  flexWrap="wrap"
                  gap={2}
                  width="100%"
                >
                  {stores.map(([key, url]) => {
                    const meta = STORE_META[key];
                    return (
                      <Button
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        color={meta.color}
                        variant="contained"
                        sx={{
                          width: { md: "320px", xs: "100%" },
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          fontWeight: 700,
                          color: "#fff",
                          height: "fit-content",
                        }}
                      >
                        <Image
                          src={meta.icon}
                          alt={key}
                          width={20}
                          height={20}
                        />
                        {`GET ${extension.name.toUpperCase()} FOR ${meta.label}`}
                      </Button>
                    );
                  })}
                </Box>
              </Box>

              <Box textAlign="left">
                <Link
                  component={NextLink}
                  variant="subtitle2"
                  href="/terms-of-use"
                >
                  By clicking a download link above, you agree to our Terms of
                  Use.
                </Link>
              </Box>
            </Grid>

            {extension.youtubeEmbed ? (
              <Grid item xs={12} md={5}>
                <Card>
                  <CardContent>
                    {preview && (
                      <Box sx={{ mb: 2.5 }}>
                        <SampleVoices
                          extensionSlug={extension.slug}
                          samples={preview.samples}
                          prominent
                        />
                      </Box>
                    )}
                    <Typography
                      component="h2"
                      variant="h5"
                      color="text.primary"
                      textAlign="center"
                    >
                      How It Works
                    </Typography>
                    <CardMedia
                      component="iframe"
                      height={300}
                      src={extension.youtubeEmbed}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      sx={{ mt: 1, borderRadius: 1, border: 0 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ) : null}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
