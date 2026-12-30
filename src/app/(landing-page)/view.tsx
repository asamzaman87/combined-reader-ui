"use client";

import { useThemeContext } from "@/components/context/theme-context";
import { EXTENSIONS } from "@/data/extensions";
import { EXTENSION_PREVIEWS } from "@/data/homepage-previews";
import Link from "next/link";
import Image from "next/image";
import ExtensionIcon from "@mui/icons-material/Extension";
import { alpha, Box, Button, Container, Grid, Stack, Typography } from "@mui/material";
import DemoVideoDialog from "./_components/demo-video-dialog";
import ExtensionPreviewCard from "./_components/extension-preview-card";
import { stopSampleVoice } from "./_components/sample-voice-player";
import { ToggleColorMode } from "./_components/toggle-color-mode";
import { FeatureTagRow } from "./_components/trust-signals";
import HomepagePreview from "./_components/homepage-preview";
import CopyDesktopLink from "./_components/copy-desktop-link";

const TASKS = [
  { href: "/free-text-to-speech", title: "Listen to pasted text", text: "Type or paste text and generate speech with a Microsoft neural voice, or use a voice on your device." },
  { href: "/pdf-reader-aloud", title: "Read a PDF aloud", text: "Open a PDF with selectable text in the browser and listen to its pages." },
  { href: "/epub-reader-aloud", title: "Read an EPUB aloud", text: "Open a DRM-free EPUB and move between its chapters." },
  { href: "/word-reader-aloud", title: "Read a Word document", text: "Open a DOCX file and choose headings, tables and footnotes to include." },
  { href: "/text-to-mp3", title: "Save text as MP3", text: "Generate audio from your text and download the MP3 file." },
  { href: "/compare-voices", title: "Compare voices", text: "Play recorded samples from two reader extensions side by side." },
];

const SITES: Record<string, string> = {
  "gpt-reader": "Webpages and chatgpt.com",
  "google-reader": "Webpages and Google’s text to speech page",
  "gemini-reader": "Webpages and gemini.google.com",
  "claude-reader": "Webpages and claude.ai",
  "grok-reader": "Webpages and grok.com",
  "qwen-reader": "Webpages and chat.qwen.ai",
  "pi-reader": "Webpages and pi.ai",
  "mistral-reader": "Webpages and chat.mistral.ai",
  "clipchamp-reader": "Webpages and app.clipchamp.com",
};

const SIGN_IN: Record<string, string> = {
  "gpt-reader": "ChatGPT account for ChatGPT voices and transcription",
  "google-reader": "Sign-in for paid membership and promo codes",
  "gemini-reader": "Google account for Gemini voices",
  "claude-reader": "Claude account for Claude voices",
  "grok-reader": "Grok account for Grok voices",
  "qwen-reader": "Qwen account for Qwen voices",
  "pi-reader": "Pi account for Pi voices",
  "mistral-reader": "Mistral account for Mistral voices",
  "clipchamp-reader": "No account needed to listen",
};

const FAQS = [
  {
    question: "Which extension should I install?",
    answer: "All nine extensions read webpages and documents and include Microsoft voices. Choose the one whose AI voices you like: ChatGPT Reader for ChatGPT voices, Gemini Reader for Gemini voices, Claude Reader for Claude voices, and so on. Listen to the recorded samples on each card before you install.",
    href: "/#browse-extensions",
    label: "Browse the nine extensions",
  },
  {
    question: "Do I need an account?",
    answer: "The free text to speech tool on this site does not need an account. Microsoft voices need no account in any of the nine extensions. Google Reader and Clipchamp Reader do not need one to listen. In the other extensions, the voices of an AI service need an account with that service, such as a ChatGPT account for ChatGPT voices or a Claude account for Claude voices. Upgrading to a paid plan also needs a sign-in. The comparison table above lists the sign-in details for each extension.",
    href: "/free-text-to-speech",
    label: "Free text to speech without an account",
  },
  {
    question: "Can the extensions read webpages?",
    answer: "Yes. Open an article, select the extension’s icon in the toolbar and choose Microsoft Voices. In Clipchamp Reader, choose Listen on this page. The player opens on the page and highlights the words as it reads. You can also right-click selected text to listen to it.",
    href: "/read-webpages-aloud",
    label: "Read web pages aloud",
  },
  {
    question: "What is free?",
    answer: "You can generate speech in the free text to speech tool, and each extension has a free tier. Short audio downloads are free, and paid plans support longer downloads.",
    href: "/text-to-mp3",
    label: "Download text as MP3",
  },
  {
    question: "Do the samples read text I type?",
    answer: "No. The clips on the extension cards and on the comparison page are fixed recordings. The two-voice preview near the top plays recorded Microsoft neural voice clips of one sentence. To hear your own text, type it into the free text to speech tool and generate audio.",
    href: "/free-text-to-speech",
    label: "Generate speech from your text",
  },
  {
    question: "Where do I open a PDF?",
    answer: "Use the PDF reader aloud page to open a PDF in your browser. In an extension, the document upload panel lists PDF, DOCX, TXT and EPUB.",
    href: "/pdf-reader-aloud",
    label: "Open a PDF",
  },
  {
    question: "Can I download an MP3?",
    answer: "Yes. The text to MP3 page generates audio and lets you download the MP3 file. The page shows the file size and limits before you download.",
    href: "/text-to-mp3",
    label: "Text to MP3",
  },
  {
    question: "Can I use these tools on a phone?",
    answer: "The browser tools on this site, including free text to speech and the PDF reader, open in a phone browser. The extensions install in desktop versions of Chrome, Firefox and, for some products, Edge. On a phone, copy the desktop link and open it on your computer.",
    href: "/free-text-to-speech",
    label: "Use browser speech on a phone",
  },
  {
    question: "Which product turns a recording into text?",
    answer: "Use GPT Reader & Transcriber on chatgpt.com. It transcribes uploaded audio files and live dictation. The other reader extensions on this site are for listening to text.",
    href: "https://www.gpt-reader.com/transcribe-audio-chrome",
    label: "Transcribe a recording with GPT Reader",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const HomePage = () => {
  const { mode, toggleTheme } = useThemeContext();

  return (
    <Box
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
      <Box sx={{ display: "flex", justifyContent: "flex-end", pt: 1, pr: 2 }}>
        <ToggleColorMode mode={mode} toggleColorMode={toggleTheme} />
      </Box>

      <Container component="main" sx={{ pt: { xs: 1, sm: 2 }, pb: { xs: 6, sm: 8 } }}>
        <Box textAlign="center" mb={{ xs: 4, sm: 5 }}>
          <Typography variant="overline" component="p" color="text.secondary" sx={{ letterSpacing: "0.1em", lineHeight: 1.6, mb: 1.5, fontWeight: 700 }}>
            Free AI text-to-speech browser extensions
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              fontSize: { xs: "2.2rem", sm: "3rem", md: "3.6rem" },
              color: "text.primary",
              maxWidth: 920,
              mx: "auto",
              mb: 2,
            }}
          >
            Hear the same passage in different AI voices
          </Typography>
          <Typography component="p"
            variant="h6"
            color="text.secondary"
            maxWidth={720}
            mx="auto"
            fontWeight={400}
            sx={{ fontSize: { xs: "1rem", sm: "1.15rem" }, lineHeight: 1.55 }}
          >
            Listen to webpages, PDFs, EPUBs, Word documents and notes with AI voices and Microsoft voices. Choose one of nine reader extensions for Chrome and Firefox. Selected readers also support Edge.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center" alignItems="center" mt={2.5}>
            <Button component={Link} href="/compare-voices" variant="contained" size="large">
              Compare voices
            </Button>
            <Button
              variant="outlined"
              color="success"
              size="large"
              startIcon={<ExtensionIcon />}
              href="#browse-extensions"
              onClick={(event) => {
                event.preventDefault();
                stopSampleVoice();
                document.getElementById("browse-extensions")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              Install an extension
            </Button>
            <DemoVideoDialog />
          </Stack>
          <Stack spacing={1} alignItems="center" mt={2}>
            <Button component={Link} href="/free-text-to-speech" variant="text">
              Try browser speech with your own text, without installing
            </Button>
            <FeatureTagRow />
          </Stack>
        </Box>

        <Box component="section" aria-labelledby="preview-heading" sx={{ mb: { xs: 5, sm: 7 }, maxWidth: 900, mx: "auto" }}>
          <Typography id="preview-heading" component="h2" variant="h5" textAlign="center" gutterBottom>
            Two-voice preview
          </Typography>
          <HomepagePreview />
        </Box>

        <Box component="section" aria-labelledby="tasks-heading" sx={{ mb: { xs: 5, sm: 7 } }}>
          <Typography id="tasks-heading" component="h2" variant="h4" textAlign="center" gutterBottom>
            What do you want to do?
          </Typography>
          <Grid container spacing={2}>
            {TASKS.map((task) => (
              <Grid item xs={12} sm={6} md={4} key={task.href}>
                <Box sx={{ p: 2.5, border: 1, borderColor: "divider", borderRadius: 2, height: "100%", bgcolor: "background.paper", "& h3": { mb: 0.75 }, "& a": { textDecoration: "none" }, "& a:hover": { textDecoration: "underline" }, "&:hover": { borderColor: "primary.main" } }}>
                  <Typography component="h3" variant="subtitle1">
                    <Link href={task.href}>{task.title}</Link>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{task.text}</Typography>
                </Box>
              </Grid>
            ))}
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ p: 2.5, border: 1, borderColor: "divider", borderRadius: 2, height: "100%", bgcolor: "background.paper", "& h3": { mb: 0.75 }, "& a": { textDecoration: "none" }, "& a:hover": { textDecoration: "underline" }, "&:hover": { borderColor: "primary.main" } }}>
                <Typography component="h3" variant="subtitle1">
                  <a href="https://www.gpt-reader.com/transcribe-audio-chrome">Transcribe a recording</a>
                </Typography>
                <Typography variant="body2" color="text.secondary">Transcription is handled by GPT Reader &amp; Transcriber on chatgpt.com.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ p: 2.5, border: 1, borderColor: "divider", borderRadius: 2, height: "100%", bgcolor: "background.paper", "& h3": { mb: 0.75 }, "& a": { textDecoration: "none" }, "& a:hover": { textDecoration: "underline" }, "&:hover": { borderColor: "primary.main" } }}>
                <Typography component="h3" variant="subtitle1">
                  <Link href="/voice-over-generator">Create a voiceover</Link>
                </Typography>
                <Typography variant="body2" color="text.secondary">Time a script, generate narration and download the MP3.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ p: 2.5, border: 1, borderColor: "divider", borderRadius: 2, height: "100%", bgcolor: "background.paper", "& h3": { mb: 0.75 }, "& a": { textDecoration: "none" }, "& a:hover": { textDecoration: "underline" }, "&:hover": { borderColor: "primary.main" } }}>
                <Typography component="h3" variant="subtitle1">
                  <Link href="/languages">Choose a language</Link>
                </Typography>
                <Typography variant="body2" color="text.secondary">Browse speech languages, accents and scripts.</Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Box id="browse-extensions" component="section" sx={{ scrollMarginTop: 24, mb: { xs: 5, sm: 7 } }}>
          <Typography component="h2" variant="h4" color="text.primary" textAlign="center" mb={1}>
            Browse Extensions
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={2}>
            Preview recorded sample voices, then install on Chrome, Firefox, or Edge
          </Typography>
          <Box sx={{ maxWidth: 560, mx: "auto", mb: 2 }}>
            <CopyDesktopLink />
          </Box>
          <Grid container spacing={3} alignItems="stretch">
            {EXTENSIONS.map((ext) => {
              const preview = EXTENSION_PREVIEWS[ext.slug];
              if (!preview) return null;
              return (
                <Grid item xs={12} sm={6} md={4} key={ext.slug}>
                  <ExtensionPreviewCard extension={ext} preview={preview} />
                </Grid>
              );
            })}
          </Grid>

          <Typography component="h3" variant="h5" sx={{ mt: 5 }} gutterBottom>
            Compare the nine extensions
          </Typography>
          <Box tabIndex={0} role="region" aria-label="Scrollable extension comparison" sx={{ overflowX: "auto" }}>
            <Box component="table" sx={{ width: "100%", minWidth: 920, overflowWrap: "normal", borderCollapse: "collapse", "& thead": { bgcolor: "action.hover" }, "& tbody tr:hover": { bgcolor: "action.hover" }, "& th, & td": { border: 1, borderColor: "divider", p: 1, textAlign: "left", verticalAlign: "top", fontSize: "0.875rem" } }}>
              <thead>
                <tr>
                  <th scope="col">Extension</th>
                  <th scope="col">Browsers</th>
                  <th scope="col">Works on</th>
                  <th scope="col">Sign-in</th>
                  <th scope="col">Input</th>
                  <th scope="col">Export</th>
                  <th scope="col">First free action</th>
                </tr>
              </thead>
              <tbody>
                {EXTENSIONS.map((ext) => (
                  <tr key={ext.slug}>
                    <th scope="row"><Link href={`/${ext.slug}`}>{ext.name}</Link></th>
                    <td>{["Chrome", "Firefox", ...(ext.edge ? ["Edge"] : [])].join(", ")}</td>
                    <td>{SITES[ext.slug]}</td>
                    <td>{SIGN_IN[ext.slug]}</td>
                    <td>Webpages, selected text, pasted text, PDF, DOC, DOCX, TXT, EPUB</td>
                    <td>Audio download; short downloads are free</td>
                    <td>Play a recorded sample on its card</td>
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
          <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
            Microsoft voices are included in all nine extensions and need no account. Browser availability comes from the store listings linked on each card. Input types, download limits and sign-in details come from each extension.
          </Typography>
        </Box>

        <Box component="section" aria-labelledby="journey-heading" sx={{ mb: { xs: 5, sm: 7 } }}>
          <Typography id="journey-heading" component="h2" variant="h4" gutterBottom>
            From preview to first success with ChatGPT Reader
          </Typography>
          <Typography sx={{ mb: 2 }}>
            Example: open an article, start the player on the page and listen with a Microsoft voice. For a ChatGPT voice, send the text to ChatGPT Reader on chatgpt.com.
          </Typography>
          <Grid container spacing={2}>
            {[
              {
                src: "/images/extension/chrome-pin.png",
                width: 1024,
                height: 788,
                alt: "Chrome extensions menu with the extensions icon marked First and GPT Reader marked Second beside its pin icon",
                caption: "1. Install the extension and pin it from the Chrome extensions menu.",
              },
              {
                src: "/images/store/gpt-reader-webpage.jpg",
                width: 1280,
                height: 800,
                alt: "GPT Reader playing a web article, with the player bar at the bottom and the spoken words highlighted",
                caption: "2. Open an article, select the extension’s icon in the toolbar and choose Microsoft Voices.",
              },
              {
                src: "/images/store/gpt-reader-voices.jpg",
                width: 1280,
                height: 800,
                alt: "Voices list in GPT Reader with Microsoft voices, a language filter, a search box and pinned voices",
                caption: "3. Open Voices to choose another Microsoft voice. Your place in the article is kept.",
              },
            ].map((shot) => (
              <Grid item xs={12} md={4} key={shot.src}>
                <Box component="figure" sx={{ m: 0 }}>
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    sizes="(max-width: 900px) 100vw, 380px"
                    loading="lazy"
                    style={{ width: "100%", height: 240, objectFit: "cover", objectPosition: "top", borderRadius: 8, border: "1px solid #ddd" }}
                  />
                  <Typography component="figcaption" variant="body2" color="text.secondary" sx={{ mt: 1 }}>{shot.caption}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          <Typography sx={{ mt: 2 }}>
            <Link href="/gpt-reader">ChatGPT Reader details</Link>
            {" · "}
            <a href="https://www.gpt-reader.com/install">GPT Reader installation guide</a>
          </Typography>
        </Box>

        <Box component="section" aria-labelledby="discover-heading" sx={{ mb: { xs: 5, sm: 7 } }}>
          <Typography id="discover-heading" component="h2" variant="h4" gutterBottom>
            Discover languages and voices
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography component="h3" variant="h6" gutterBottom>Languages</Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.5}>
                {["spanish", "french", "arabic", "urdu", "hindi", "japanese"].map((slug) => (
                  <Link key={slug} href={`/language/${slug}`}>{slug[0].toUpperCase() + slug.slice(1)} text to speech</Link>
                ))}
              </Stack>
              <Typography sx={{ mt: 1 }}><Link href="/languages">All text to speech languages</Link></Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography component="h3" variant="h6" gutterBottom>Voices</Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.5}>
                <Link href="/voices/british">British voices</Link>
                <Link href="/voices/american">American voices</Link>
                <Link href="/voices/deep">Deep voices</Link>
                <Link href="/voices/narrator">Narrator voices</Link>
                <Link href="/voices/female">Female voices</Link>
                <Link href="/voices/male">Male voices</Link>
              </Stack>
              <Typography sx={{ mt: 1 }}><Link href="/voices">AI voice library</Link></Typography>
            </Grid>
          </Grid>
        </Box>

        <Box component="section" aria-labelledby="faq-heading" sx={{ mb: { xs: 4, sm: 6 }, maxWidth: 900, mx: "auto" }}>
          <Typography id="faq-heading" component="h2" variant="h4" gutterBottom>
            Questions
          </Typography>
          <Stack spacing={1}>
            {FAQS.map((faq) => (
              <Box component="details" key={faq.question} sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 1.5, bgcolor: "background.paper" }}>
                <Typography component="summary" variant="subtitle1" sx={{ cursor: "pointer" }}>{faq.question}</Typography>
                <Typography sx={{ mt: 1 }}>{faq.answer}</Typography>
                <Typography sx={{ mt: 1 }}>
                  {faq.href.startsWith("http") ? <a href={faq.href}>{faq.label}</a> : <Link href={faq.href}>{faq.label}</Link>}
                </Typography>
              </Box>
            ))}
          </Stack>
          <Box textAlign="center" sx={{ mt: 4 }}>
            <Button component={Link} href="/compare-voices" variant="contained" size="large">Compare voices side by side</Button>
          </Box>
        </Box>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
    </Box>
  );
};

export default HomePage;
