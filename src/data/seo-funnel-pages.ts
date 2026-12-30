export type SeoFunnelPage = {
  slug: string;
  platformName: string;
  extensionSlug: string;
  h1: string;
  intro: string[];
  benefits: string[];
  faqs: { question: string; answer: string }[];
};

const funnel = (
  slug: string,
  platformName: string,
  extensionSlug: string,
  task: string,
): SeoFunnelPage => ({
  slug,
  platformName,
  extensionSlug,
  h1: platformName + " text to speech guide",
  intro: [
    task,
    "Play the recorded sample to hear the extension. For a quick check with your own text, the browser tool uses the voices available on your device.",
  ],
  benefits: [
    "Install the extension for your browser and open it from the toolbar.",
    "Paste one paragraph first. Remove headings, repeated page numbers and any text you want to skip.",
    "Choose a voice and listen at normal speed. Check names and numbers before adding a longer passage.",
    "For offline listening, save a short audio download from the extension and test it before disconnecting.",
  ],
  faqs: [
    {
      question: "What can I use for free?",
      answer: "Try the browser tool without an account. The extension has a free tier. Short audio downloads are free. Paid plans support longer downloads.",
    },
    {
      question: "Which voice am I hearing?",
      answer: "The samples here are recordings. The browser tool uses system voices, some of which send text to a speech service. The extension uses online voices, including Microsoft voices.",
    },
    {
      question: "How do I listen to a PDF?",
      answer: "Try selecting a sentence in the document. Import a text-based PDF or paste the sentence into the reader. If the page is a scan, run optical character recognition first and check the result.",
    },
  ],
});

const TASK_FAQS: Record<string, { question: string; answer: string }[]> = {
  "chatgpt-text-to-speech": [
    { question: "Which reader should I use for a long ChatGPT answer with code?", answer: "Use ChatGPT Reader on chatgpt.com to hear the answer with ChatGPT voices, and select the prose around the code. To hear a copied answer without installing, paste it into the free text to speech tool and delete the code block." },
    { question: "Where are the setup steps for ChatGPT text to speech?", answer: "The setup steps are on GPT Reader’s guide at https://www.gpt-reader.com/chatgpt-text-to-speech." },
  ],
  "claude-text-to-speech": [
    { question: "How do I omit code from a Claude answer?", answer: "Select only the prose around the code block and send that selection to Claude Reader, or paste the answer and delete the code before playing." },
    { question: "Does Claude Reader need a login?", answer: "Yes, for the Claude voices. Log in to Claude before you use them. Microsoft voices are included and need no account." },
  ],
  "gemini-text-to-speech": [
    { question: "How do accent and language differ in Gemini Reader?", answer: "English (United States), English (United Kingdom) and English (Australia) are accent choices for English. Choosing another language offers voices for that language and does not translate the text." },
    { question: "What audio format does Gemini Reader save?", answer: "Gemini Reader saves audio as AAC." },
  ],
  "google-text-to-speech": [
    { question: "Why does a two-column PDF read in the wrong order?", answer: "Text is extracted in the order stored in the PDF. If a two-column page was stored row by row, the columns alternate. Copy each column separately and paste them in reading order." },
    { question: "Is this the Google Reader RSS service?", answer: "No. This guide is about the Google Reader text to speech extension. Google discontinued its RSS reader of the same name in 2013." },
  ],
  "grok-text-to-speech": [
    { question: "Which parts of a Grok thread are spoken?", answer: "Everything in the text sent to Grok Reader is read, including usernames and links that remain in it. Remove them before playback if you do not want to hear them." },
    { question: "What if I reach the Grok usage limit?", answer: "The extension suggests logging in to another Grok account to reset the limit. You can also wait and try again later." },
  ],
  "qwen-text-to-speech": [
    { question: "Which scripts work in Qwen Reader?", answer: "The published Qwen Reader samples are English. Test a short passage that contains the other language or script before listening to a long note." },
    { question: "What can I do about a mispronounced word?", answer: "Rewrite the word so it is pronounced as intended, or replace it with a word in the main language of the note." },
  ],
  "pi-text-to-speech": [
    { question: "Do the Pi voices alternate automatically?", answer: "No. Pi Reader uses the one voice you select for the whole passage. Change the voice manually between speakers, or use the two-voice dialogue tool." },
    { question: "How many voices does Pi Reader have?", answer: "The voice picker lists Pi 1 through Pi 8." },
  ],
  "mistral-text-to-speech": [
    { question: "Can the Mistral voice change?", answer: "There is one fixed Mistral voice. To hear a different voice, switch to Microsoft Voices in the extension." },
    { question: "How can I make an acronym be spelled out?", answer: "Put spaces between its letters, for example “U R L”, and play the text again." },
  ],
  "clipchamp-text-to-speech": [
    { question: "Which export does Clipchamp Reader provide?", answer: "Clipchamp Reader downloads narration as an MP3 file." },
    { question: "Is Clipchamp Reader the same as the Clipchamp video editor?", answer: "No. The extension creates and downloads narration audio. Arranging clips on a timeline and exporting a video are features of the Clipchamp video editor." },
  ],
};

const TASK_STEPS: Record<string, string[]> = {
  "chatgpt-text-to-speech": [
    "Install ChatGPT Reader and open chatgpt.com.",
    "Find the long answer and select the explanation without its code blocks.",
    "Send the selection to ChatGPT Reader and choose a voice such as Cove.",
    "Listen to the first section before continuing with the rest of the answer.",
  ],
  "claude-text-to-speech": [
    "Install Claude Reader, open claude.ai and log in to Claude.",
    "Select the prose of the explanation and leave out any code block.",
    "Choose Send selected text to Claude Reader.",
    "Pick Buttery, Airy, Mellow, Glassy or Rounded and press Play Voice.",
  ],
  "gemini-text-to-speech": [
    "Install Gemini Reader and open gemini.google.com.",
    "Paste the phrase you want to compare.",
    "Play it with English (United States), English (United Kingdom) and English (Australia).",
    "Keep the voice that pronounces the names and numbers in the phrase most clearly.",
  ],
  "google-text-to-speech": [
    "Install Google Reader for Chrome or Firefox.",
    "Upload the PDF and read the extracted text in the preview.",
    "If columns are interleaved, paste each column separately in reading order.",
    "Choose a Google voice such as Achernar and play the corrected text.",
  ],
  "grok-text-to-speech": [
    "Install Grok Reader and open grok.com.",
    "Select the replies in the thread that you want to hear.",
    "Choose Send selected text to Grok Reader.",
    "Replace usernames with readable names, delete links and play the text.",
  ],
  "qwen-text-to-speech": [
    "Install Qwen Reader and open chat.qwen.ai.",
    "Paste a short part of the mixed-language note.",
    "Choose Cherry or another voice and listen to the words in the second language.",
    "Rewrite any mispronounced word, then add the rest of the note.",
  ],
  "pi-text-to-speech": [
    "Install Pi Reader and open pi.ai.",
    "Paste the short exchange.",
    "Choose one of Pi 1 through Pi 8 and play it.",
    "Change the voice manually if you want a different voice for another speaker.",
  ],
  "mistral-text-to-speech": [
    "Install Mistral Reader and open chat.mistral.ai.",
    "Paste the technical note.",
    "Play it with the Mistral voice and listen to each acronym.",
    "Space out the letters of any acronym that should be spelled out.",
  ],
  "clipchamp-text-to-speech": [
    "Install Clipchamp Reader and open app.clipchamp.com.",
    "Paste the short narration.",
    "Choose a voice and play the narration.",
    "Download the MP3 and check it in your downloads folder.",
  ],
};

export const SEO_FUNNEL_PAGES: SeoFunnelPage[] = ([
  funnel("chatgpt-text-to-speech", "ChatGPT", "gpt-reader", "Listen to a ChatGPT answer without reading code blocks or citations aloud. Copy the explanation and keep just the sentences you need."),
  funnel("claude-text-to-speech", "Claude", "claude-reader", "Read a long Claude answer aloud by splitting it at its section headings. Start with the summary and skip any code or reference tables."),
  funnel("gemini-text-to-speech", "Gemini", "gemini-reader", "Turn Gemini study notes into a short listening exercise. Put the question and answer on separate lines and pause after each question."),
  funnel("google-text-to-speech", "Google", "google-reader", "Use Google Reader to listen to a PDF with Google AI voices. Try a single column first to check the reading order before importing a whole chapter."),
  funnel("grok-text-to-speech", "Grok", "grok-reader", "Listen to a Grok discussion as a short dialogue. Add speaker names where the conversation changes and remove repeated usernames."),
  funnel("qwen-text-to-speech", "Qwen", "qwen-reader", "Use Qwen Reader to rehearse a presentation. Write out abbreviations and listen for a natural pause between slides."),
  funnel("pi-text-to-speech", "Pi", "pi-reader", "Try Pi Reader with a personal essay. Compare a short sentence with a longer one to find a comfortable speed for the narration."),
  funnel("mistral-text-to-speech", "Mistral", "mistral-reader", "Read a technical article with Mistral Reader. Expand acronyms and put mathematical symbols into words before starting playback."),
  funnel(
    "clipchamp-text-to-speech",
    "Clipchamp",
    "clipchamp-reader",
    "Plan a video voiceover with Clipchamp Reader. Time one paragraph against the scene and shorten the script before saving the audio.",
  ),
] as SeoFunnelPage[]).map((page) => ({
  ...page,
  intro: [page.intro[0], "The recorded samples below are fixed clips from the extension. To hear text you type, use the free text to speech tool, which offers Microsoft neural voices and voices on your device."],
  benefits: TASK_STEPS[page.slug] || page.benefits,
  faqs: TASK_FAQS[page.slug] || page.faqs,
}));

export const SEO_FUNNEL_PAGE_MAP = new Map(
  SEO_FUNNEL_PAGES.map((page) => [page.slug, page]),
);

export function getFunnelBySlug(slug: string): SeoFunnelPage | undefined {
  return SEO_FUNNEL_PAGE_MAP.get(slug);
}

export function getRelatedFunnelPages(
  slug: string,
  count = 4,
): SeoFunnelPage[] {
  const index = SEO_FUNNEL_PAGES.findIndex((page) => page.slug === slug);
  if (index === -1) {
    return SEO_FUNNEL_PAGES.slice(0, count);
  }

  const related: SeoFunnelPage[] = [];
  for (let i = 1; i <= count; i += 1) {
    related.push(SEO_FUNNEL_PAGES[(index + i) % SEO_FUNNEL_PAGES.length]);
  }
  return related;
}
