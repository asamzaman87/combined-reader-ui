"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { EXTENSIONS } from "@/data/extensions";
import SpeechControls, { useDeviceSpeech } from "@/components/documents/speech-controls";

const ARTICLE = `Home · News · Contact · Subscribe

The last ferry

The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.

She followed the path beside the harbour until the lights of the village appeared.

Related stories · Privacy · Cookie settings`;

const MENU_LINES = [
  "Home · News · Contact · Subscribe",
  "Related stories · Privacy · Cookie settings",
];

function ArticleReader() {
  const [source, setSource] = useState(ARTICLE);
  const [reading, setReading] = useState("");
  const [message, setMessage] = useState("Choose the article text, or remove the menu lines, before playing.");
  const speech = useDeviceSpeech();

  function useSelection() {
    const area = document.getElementById("article-source") as HTMLTextAreaElement | null;
    if (!area || area.selectionStart === area.selectionEnd) {
      setMessage("Select part of the article first, then choose Use selected text.");
      return;
    }
    const selected = area.value.slice(area.selectionStart, area.selectionEnd).trim();
    speech.stop();
    setReading(selected);
    setMessage("The selected text is ready to play.");
  }

  function removeMenus() {
    const cleaned = source
      .split("\n")
      .filter((line) => !MENU_LINES.includes(line.trim()))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    speech.stop();
    setReading(cleaned);
    setMessage("Removed the sample menu lines. Check the text below before playing.");
  }

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">Article reader</Typography>
      <TextField
        id="article-source"
        label="Article with menus"
        multiline
        minRows={8}
        value={source}
        onChange={(event) => setSource(event.target.value)}
        helperText="Paste an article here. This tool reads the text in this box and does not open a web address."
      />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="outlined" onClick={useSelection}>Use selected text</Button>
        <Button variant="outlined" onClick={removeMenus}>Remove sample menu lines</Button>
        <Button onClick={() => { setSource(ARTICLE); setReading(""); speech.stop(); setMessage("Restored the sample article."); }}>Restore sample</Button>
      </Stack>
      <TextField
        label="Text to read aloud"
        multiline
        minRows={5}
        value={reading}
        onChange={(event) => setReading(event.target.value)}
      />
      <Typography role="status" variant="body2">{message}</Typography>
      <SpeechControls speech={speech} text={reading} label="Play article" filename="article.mp3" />
    </Stack>
  );
}

const DETAILS: Record<string, { site: string; account: string; voices: string; formats: string; documents: string; transcription: boolean }> = {
  "gpt-reader": { site: "Webpages and chatgpt.com", account: "ChatGPT account for ChatGPT voices and transcription", voices: "Orbit, Breeze, Cove, Ember, Fathom, Rivage, Miko, Neer, Rindo, Hanul, Faro, Arrullo, Rio", formats: "MP3, AAC or Opus", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: true },
  "google-reader": { site: "Webpages and Google’s text to speech page", account: "Sign-in for paid membership and promo codes", voices: "Google AI voices, including Achernar, Puck and Kore in the samples", formats: "Audio download from the extension", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "gemini-reader": { site: "Webpages and gemini.google.com", account: "Google account for Gemini voices", voices: "English (US), English (UK) and English (Australia) in the samples", formats: "AAC, or MP3 with Microsoft voices", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "claude-reader": { site: "Webpages and claude.ai", account: "Claude account for Claude voices", voices: "Buttery, Airy, Mellow, Glassy and Rounded", formats: "Audio download from the extension", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "grok-reader": { site: "Webpages and grok.com", account: "Grok account for Grok voices", voices: "Leo, Rex and Sal in the samples", formats: "MP3 or AAC", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "qwen-reader": { site: "Webpages and chat.qwen.ai", account: "Qwen account for Qwen voices", voices: "Cherry, Dylan, Peter, Moon and Eric", formats: "Audio download from the extension", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "pi-reader": { site: "Webpages and pi.ai", account: "Pi account for Pi voices", voices: "Pi 1 through Pi 8", formats: "MP3 or AAC", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "mistral-reader": { site: "Webpages and chat.mistral.ai", account: "Mistral account for Mistral voices", voices: "One fixed voice, Mistral", formats: "Audio download from the extension", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
  "clipchamp-reader": { site: "Webpages and app.clipchamp.com", account: "No account needed to listen", voices: "Microsoft neural voices, including Ava, Andrew and Emma in the samples", formats: "MP3", documents: "PDF, DOC, DOCX, TXT and EPUB", transcription: false },
};

function ExtensionMatrix() {
  const [browser, setBrowser] = useState("all");
  const [need, setNeed] = useState("all");
  const rows = useMemo(() => EXTENSIONS.filter((extension) => {
    if (browser === "edge" && !extension.edge) return false;
    if (browser === "chrome" && !extension.chrome) return false;
    if (browser === "firefox" && !extension.firefox) return false;
    if (need === "transcription") return DETAILS[extension.slug]?.transcription;
    return true;
  }), [browser, need]);

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">Compare the nine reader extensions</Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
          <InputLabel id="matrix-browser">Browser</InputLabel>
          <Select labelId="matrix-browser" label="Browser" value={browser} onChange={(event) => setBrowser(event.target.value)}>
            <MenuItem value="all">All browsers</MenuItem>
            <MenuItem value="chrome">Chrome</MenuItem>
            <MenuItem value="firefox">Firefox</MenuItem>
            <MenuItem value="edge">Microsoft Edge</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 240 } }}>
          <InputLabel id="matrix-need">Task</InputLabel>
          <Select labelId="matrix-need" label="Task" value={need} onChange={(event) => setNeed(event.target.value)}>
            <MenuItem value="all">All tasks</MenuItem>
            <MenuItem value="pdf">Upload a PDF</MenuItem>
            <MenuItem value="webpages">Listen to webpages</MenuItem>
            <MenuItem value="transcription">Transcription</MenuItem>
            <MenuItem value="no-provider">Listen without a provider website</MenuItem>
          </Select>
        </FormControl>
        <Button onClick={() => { setBrowser("all"); setNeed("all"); }}>Clear filters</Button>
      </Stack>
      <Typography role="status" variant="body2">
        Showing {rows.length} of {EXTENSIONS.length} extensions. Filters stay on this page and do not change the address.
      </Typography>
      {need === "no-provider" && (
        <Alert severity="info">
          All nine extensions can read webpages with Microsoft voices, without opening a provider website. The website player on <Link href="/free-text-to-speech">free text to speech</Link> reads pasted text without installing an extension or opening a provider website. It uses Microsoft neural voices or browser voices.
        </Alert>
      )}
      <Typography variant="body2">
        The Voices column lists each service’s own voices. Microsoft voices are included in all nine extensions and need no account.
      </Typography>
      {rows.length > 0 && (
        <Box sx={{ overflowX: "auto" }}>
          <Box component="table" sx={{ width: "100%", minWidth: 820, borderCollapse: "collapse", "& th, & td": { border: 1, borderColor: "divider", p: 1, textAlign: "left", verticalAlign: "top", fontSize: "0.9rem" } }}>
            <caption style={{ textAlign: "left", paddingBottom: 8 }}>Nine reader extensions: browser listings, accounts, voices, documents and downloads.</caption>
            <thead>
              <tr>
                <th scope="col">Extension</th>
                <th scope="col">Browsers</th>
                <th scope="col">Where it runs</th>
                <th scope="col">Account</th>
                <th scope="col">Voices</th>
                <th scope="col">Documents</th>
                <th scope="col">Download</th>
                <th scope="col">Free downloads</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((extension) => {
                const detail = DETAILS[extension.slug];
                return (
                  <tr key={extension.slug}>
                    <Box component="th" scope="row" sx={{ fontWeight: 600 }}><Link href={`/${extension.slug}`}>{extension.name}</Link></Box>
                    <td>Chrome, Firefox{extension.edge ? ", Edge" : ". No Edge listing"}</td>
                    <td>{detail.site}</td>
                    <td>{detail.account}</td>
                    <td>{detail.voices}</td>
                    <td>{detail.documents}</td>
                    <td>{detail.formats}</td>
                    <td>Short audio downloads. Paid plans support longer downloads.</td>
                  </tr>
                );
              })}
            </tbody>
          </Box>
        </Box>
      )}
    </Stack>
  );
}

const SIGN_IN: Record<string, string> = {
  "gpt-reader": "Open chatgpt.com and sign in to ChatGPT if the extension asks you to log in.",
  "google-reader": "Signing in is required before upgrading to a paid membership or redeeming a promo code.",
  "gemini-reader": "Use the Gemini account signed in on gemini.google.com.",
  "claude-reader": "Log in to Claude to use the Claude voices.",
  "grok-reader": "Log in to Grok to use the Grok voices.",
  "qwen-reader": "Use the Qwen account on chat.qwen.ai.",
  "pi-reader": "Use the Pi account on pi.ai.",
  "mistral-reader": "Use the Mistral account on chat.mistral.ai.",
  "clipchamp-reader": "You do not need an account to listen.",
};

function CopyStoreLink({ url }: { url: string }) {
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState(false);
  return (
    <Stack spacing={1} alignItems="flex-start">
      <Button
        variant="outlined"
        size="small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setFallback(false);
            setStatus("Desktop link copied.");
          } catch {
            setFallback(true);
            setStatus("Copy the link below.");
          }
        }}
      >
        Copy desktop link
      </Button>
      {fallback && <TextField label="Desktop link" value={url} InputProps={{ readOnly: true }} fullWidth size="small" onFocus={(event) => event.target.select()} />}
      {status && <Typography role="status" variant="caption">{status}</Typography>}
    </Stack>
  );
}

function InstallChooser() {
  const [slug, setSlug] = useState("google-reader");
  const [browser, setBrowser] = useState("chrome");
  const [device, setDevice] = useState("desktop");
  const extension = EXTENSIONS.find((item) => item.slug === slug) || EXTENSIONS[1];
  const listing = browser === "chrome" ? extension.chrome : browser === "firefox" ? extension.firefox : extension.edge;

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">Choose an extension and a browser</Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 220 } }}>
          <InputLabel id="install-extension">Reader</InputLabel>
          <Select labelId="install-extension" label="Reader" value={slug} onChange={(event) => setSlug(event.target.value)}>
            {EXTENSIONS.map((item) => <MenuItem key={item.slug} value={item.slug}>{item.name}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
          <InputLabel id="install-browser">Browser</InputLabel>
          <Select labelId="install-browser" label="Browser" value={browser} onChange={(event) => setBrowser(event.target.value)}>
            <MenuItem value="chrome">Chrome</MenuItem>
            <MenuItem value="firefox">Firefox</MenuItem>
            <MenuItem value="edge">Microsoft Edge</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
          <InputLabel id="install-device">Device</InputLabel>
          <Select labelId="install-device" label="Device" value={device} onChange={(event) => setDevice(event.target.value)}>
            <MenuItem value="desktop">Desktop computer</MenuItem>
            <MenuItem value="mobile">Phone or tablet</MenuItem>
          </Select>
        </FormControl>
      </Stack>
      {device === "mobile" && (
        <Alert severity="info">
          These reader extensions install in desktop browsers. On a phone or tablet, listen with the <Link href="/free-text-to-speech">free text to speech player</Link>, or copy the desktop store link and open it on a computer.
        </Alert>
      )}
      {device === "mobile" && listing ? (
        <CopyStoreLink key={listing} url={listing} />
      ) : listing ? (
        <Stack spacing={1}>
          <Typography>{extension.name} listing for {browser === "edge" ? "Microsoft Edge" : browser === "firefox" ? "Firefox" : "Chrome"}:</Typography>
          <Button component="a" href={listing} variant="contained" target="_blank" rel="noopener noreferrer" sx={{ alignSelf: "flex-start" }}>Open the {extension.name} store listing</Button>
          <Typography variant="body2">Installation steps:</Typography>
          <Box component="ol" sx={{ m: 0, pl: 3 }}>
            <li>Open the store listing and choose the option to add the extension to your browser.</li>
            <li>Review the permissions the browser shows before confirming the installation.</li>
            <li>Pin the extension if you want its icon to stay visible in the toolbar.</li>
            <li>{SIGN_IN[extension.slug]}</li>
            <li>Open an article, select the extension’s icon in the toolbar and choose {extension.slug === "clipchamp-reader" ? "Listen on this page" : "Microsoft Voices"}.</li>
          </Box>
          <Typography variant="body2"><Link href={`/${extension.slug}`}>Read the {extension.name} guide</Link></Typography>
        </Stack>
      ) : (
        <Alert severity="warning">
          {extension.name} has no Microsoft Edge listing in this catalog. Choose Chrome or Firefox, or choose <Link href="/gemini-reader">Gemini Reader</Link>, which has an Edge listing and Google voices.
        </Alert>
      )}
    </Stack>
  );
}

function TimingWorksheet() {
  const [script, setScript] = useState("Welcome to the harbour walk. Our tour starts at the old pier and follows the waterfront for fifteen minutes. Look for the lighthouse on your left as we reach the bend.");
  const [target, setTarget] = useState(15);
  const speech = useDeviceSpeech();
  const words = script.trim().split(/\s+/).filter(Boolean).length;
  const estimate = words ? Math.round(words / 2.5) : 0;
  const targetWords = Math.round(target * 2.5);

  function download() {
    const csv = `Script,Words,Estimated seconds,Target seconds\r\n"${script.replace(/"/g, '""')}",${words},${estimate},${target}\r\n`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "narration-timing.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">Narration timing worksheet</Typography>
      <TextField label="Narration script" multiline minRows={4} value={script} onChange={(event) => setScript(event.target.value)} />
      <TextField label="Target length in seconds" type="number" value={target} onChange={(event) => setTarget(Math.max(1, Number(event.target.value) || 1))} sx={{ maxWidth: 240 }} inputProps={{ min: 1 }} />
      <Typography role="status">
        {words} words. At about 2.5 words per second, this script is about {estimate} seconds. A {target}-second target fits about {targetWords} words at that pace. Listen to the generated audio to check its actual length.
      </Typography>
      {estimate > target && <Typography>The estimate is longer than the target. Shorten the script or allow more time.</Typography>}
      <Button variant="outlined" onClick={download} sx={{ alignSelf: "flex-start" }}>Download timing worksheet (CSV)</Button>
      <SpeechControls speech={speech} text={script} label="Play narration" filename="narration.mp3" />
    </Stack>
  );
}

function ConversionEditor() {
  const examples = [
    {
      label: "Date",
      before: "The ferry leaves on 03/04 at 6:40.",
      after: "The ferry leaves on the third of April at six forty.",
    },
    {
      label: "List",
      before: "Bring:\n- ticket\n- map\n- coat",
      after: "Bring a ticket, a map and a coat.",
    },
    {
      label: "Pause",
      before: "Nina checked the map then she chose the second route and walked home",
      after: "Nina checked the map. Then she chose the second route, and walked home.",
    },
  ];
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(examples[0].after);
  const speech = useDeviceSpeech();
  const example = examples[index];

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">Rewrite text before listening</Typography>
      <FormControl size="small" sx={{ maxWidth: 260 }}>
        <InputLabel id="rewrite-example">Example</InputLabel>
        <Select
          labelId="rewrite-example"
          label="Example"
          value={index}
          onChange={(event) => {
            const next = Number(event.target.value);
            setIndex(next);
            setText(examples[next].after);
            speech.stop();
          }}
        >
          {examples.map((item, itemIndex) => <MenuItem key={item.label} value={itemIndex}>{item.label}</MenuItem>)}
        </Select>
      </FormControl>
      <Typography variant="subtitle2">Before</Typography>
      <Box component="pre" sx={{ m: 0, p: 2, bgcolor: "action.hover", borderRadius: 1, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{example.before}</Box>
      <TextField label="Text after rewriting" multiline minRows={3} value={text} onChange={(event) => setText(event.target.value)} />
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button variant="outlined" onClick={() => { document.querySelectorAll("audio").forEach((item) => item.pause()); speech.stop(); speech.speak(example.before); }}>Play the text before rewriting</Button>
        <Button variant="outlined" onClick={speech.stop} disabled={!speech.speaking}>Stop</Button>
        <Button onClick={() => setText(example.after)}>Restore the rewritten example</Button>
      </Stack>
      <SpeechControls speech={speech} text={text} label="Play the rewritten text" filename="rewritten-text.mp3" />
    </Stack>
  );
}

export default function GapTool({ kind }: { kind: string }) {
  if (kind === "article") return <ArticleReader />;
  if (kind === "extensions") return <ExtensionMatrix />;
  if (kind === "install") return <InstallChooser />;
  if (kind === "timing") return <TimingWorksheet />;
  if (kind === "conversion") return <ConversionEditor />;
  return null;
}
