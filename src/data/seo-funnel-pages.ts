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
      answer: "Try the browser tool without an account. The extension has a free tier. Check the plan screen for current download limits and any provider sign-in requirements.",
    },
    {
      question: "Which voice am I hearing?",
      answer: "The samples here are recordings. The browser tool uses system voices, some of which send text to a speech service. The extension uses its own provider.",
    },
    {
      question: "How do I listen to a PDF?",
      answer: "Try selecting a sentence in the document. Import a text-based PDF or paste the sentence into the reader. If the page is a scan, run optical character recognition first and check the result.",
    },
  ],
});

export const SEO_FUNNEL_PAGES: SeoFunnelPage[] = [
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
];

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
