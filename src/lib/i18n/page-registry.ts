import type { ComponentType } from "react";
import mapping from "@/data/i18n/page-modules.json";

import * as Page0 from "@/app/(landing-page)/[slug]/page";
import * as Page1 from "@/app/(landing-page)/alternatives/page";
import * as Page2 from "@/app/(landing-page)/blog/add-narration-to-capcut/page";
import * as Page3 from "@/app/(landing-page)/blog/add-voiceover-to-canva/page";
import * as Page4 from "@/app/(landing-page)/blog/audiobook-chapter-order/page";
import * as Page5 from "@/app/(landing-page)/blog/bilingual-text-to-speech/page";
import * as Page6 from "@/app/(landing-page)/blog/business-phone-menu-scripts/page";
import * as Page7 from "@/app/(landing-page)/blog/choose-a-voice-for-bedtime-stories/page";
import * as Page8 from "@/app/(landing-page)/blog/chrome-vs-firefox-for-reading/page";
import * as Page9 from "@/app/(landing-page)/blog/compare-ai-voices-fairly/page";
import * as Page10 from "@/app/(landing-page)/blog/edge-read-aloud-vs-extensions/page";
import * as Page11 from "@/app/(landing-page)/blog/english-listening-shadowing/page";
import * as Page12 from "@/app/(landing-page)/blog/epub-vs-pdf-for-listening/page";
import * as Page13 from "@/app/(landing-page)/blog/find-public-domain-ebooks/page";
import * as Page14 from "@/app/(landing-page)/blog/free-tts-download-limits/page";
import * as Page15 from "@/app/(landing-page)/blog/full-cast-audiobook-planning/page";
import * as Page16 from "@/app/(landing-page)/blog/how-to-convert-text-to-speech/page";
import * as Page17 from "@/app/(landing-page)/blog/how-to-read-pdf-aloud/page";
import * as Page18 from "@/app/(landing-page)/blog/install-system-voices/page";
import * as Page19 from "@/app/(landing-page)/blog/listen-and-read-with-dyslexia/page";
import * as Page20 from "@/app/(landing-page)/blog/listen-to-google-docs/page";
import * as Page21 from "@/app/(landing-page)/blog/listen-to-long-text/page";
import * as Page22 from "@/app/(landing-page)/blog/listen-to-powerpoint-notes/page";
import * as Page23 from "@/app/(landing-page)/blog/local-vs-cloud-voices/page";
import * as Page24 from "@/app/(landing-page)/blog/make-an-elearning-voiceover/page";
import * as Page25 from "@/app/(landing-page)/blog/mp3-file-size-calculator/page";
import * as Page26 from "@/app/(landing-page)/blog/mp3-vs-wav-for-voiceovers/page";
import * as Page27 from "@/app/(landing-page)/blog/natural-vs-expressive-voices/page";
import * as Page28 from "@/app/(landing-page)/blog/numbers-dates-and-currency/page";
import * as Page29 from "@/app/(landing-page)/blog/page";
import * as Page30 from "@/app/(landing-page)/blog/podcast-intro-script/page";
import * as Page31 from "@/app/(landing-page)/blog/proofread-by-listening/page";
import * as Page32 from "@/app/(landing-page)/blog/read-aloud-on-mac/page";
import * as Page33 from "@/app/(landing-page)/blog/read-research-papers-aloud/page";
import * as Page34 from "@/app/(landing-page)/blog/reading-speed-calculator/page";
import * as Page35 from "@/app/(landing-page)/blog/screen-reader-vs-text-to-speech/page";
import * as Page36 from "@/app/(landing-page)/blog/spanish-accents-for-listening/page";
import * as Page37 from "@/app/(landing-page)/blog/text-to-speech-for-students/page";
import * as Page38 from "@/app/(landing-page)/blog/text-to-speech-on-android/page";
import * as Page39 from "@/app/(landing-page)/blog/text-to-speech-on-iphone/page";
import * as Page40 from "@/app/(landing-page)/blog/text-to-speech-pronunciation/page";
import * as Page41 from "@/app/(landing-page)/blog/text-to-speech-without-an-account/page";
import * as Page42 from "@/app/(landing-page)/blog/two-voice-language-lessons/page";
import * as Page43 from "@/app/(landing-page)/blog/voiceover-script-length/page";
import * as Page44 from "@/app/(landing-page)/blog/voiceover-usage-rights/page";
import * as Page45 from "@/app/(landing-page)/chatgpt-vs-gemini-text-to-speech/page";
import * as Page46 from "@/app/(landing-page)/claude-vs-chatgpt-read-aloud/page";
import * as Page47 from "@/app/(landing-page)/compare-voices/page";
import * as Page48 from "@/app/(landing-page)/elevenlabs-alternative/page";
import * as Page49 from "@/app/(landing-page)/epub-reader-aloud/page";
import * as Page50 from "@/app/(landing-page)/free-text-to-speech/page";
import * as Page51 from "@/app/(landing-page)/help/page";
import * as Page52 from "@/app/(landing-page)/help/text-to-speech-not-working/page";
import * as Page53 from "@/app/(landing-page)/install/page";
import * as Page54 from "@/app/(landing-page)/language/[slug]/page";
import * as Page55 from "@/app/(landing-page)/languages/page";
import * as Page56 from "@/app/(landing-page)/luvvoice-alternative/page";
import * as Page57 from "@/app/(landing-page)/murf-alternative/page";
import * as Page58 from "@/app/(landing-page)/naturalreader-alternative/page";
import * as Page59 from "@/app/(landing-page)/page";
import * as Page60 from "@/app/(landing-page)/pdf-reader-aloud/page";
import * as Page61 from "@/app/(landing-page)/privacy-policy/page";
import * as Page62 from "@/app/(landing-page)/read-aloud-alternative/page";
import * as Page63 from "@/app/(landing-page)/read-webpages-aloud/page";
import * as Page64 from "@/app/(landing-page)/speechify-alternative/page";
import * as Page65 from "@/app/(landing-page)/terms-of-use/page";
import * as Page66 from "@/app/(landing-page)/text-to-audiobook/page";
import * as Page67 from "@/app/(landing-page)/text-to-mp3/page";
import * as Page68 from "@/app/(landing-page)/text-to-speech-chrome-extensions/page";
import * as Page69 from "@/app/(landing-page)/ttsmaker-alternative/page";
import * as Page70 from "@/app/(landing-page)/ttsreader-alternative/page";
import * as Page71 from "@/app/(landing-page)/voice-dialogue/page";
import * as Page72 from "@/app/(landing-page)/voice-over-generator/page";
import * as Page73 from "@/app/(landing-page)/voicemail-greeting-generator/page";
import * as Page74 from "@/app/(landing-page)/voices/[slug]/page";
import * as Page75 from "@/app/(landing-page)/voices/page";
import * as Page76 from "@/app/(landing-page)/word-reader-aloud/page";
import * as Page77 from "@/app/(landing-page)/youtube-voice-over/page";

type PageModule = {
  default: ComponentType<any>;
  generateMetadata?: (props: any) => any;
  metadata?: any;
};

const modules: Record<string, PageModule> = {
  "app/(landing-page)/[slug]/page.tsx": Page0 as unknown as PageModule,
  "app/(landing-page)/alternatives/page.tsx": Page1 as unknown as PageModule,
  "app/(landing-page)/blog/add-narration-to-capcut/page.tsx": Page2 as unknown as PageModule,
  "app/(landing-page)/blog/add-voiceover-to-canva/page.tsx": Page3 as unknown as PageModule,
  "app/(landing-page)/blog/audiobook-chapter-order/page.tsx": Page4 as unknown as PageModule,
  "app/(landing-page)/blog/bilingual-text-to-speech/page.tsx": Page5 as unknown as PageModule,
  "app/(landing-page)/blog/business-phone-menu-scripts/page.tsx": Page6 as unknown as PageModule,
  "app/(landing-page)/blog/choose-a-voice-for-bedtime-stories/page.tsx": Page7 as unknown as PageModule,
  "app/(landing-page)/blog/chrome-vs-firefox-for-reading/page.tsx": Page8 as unknown as PageModule,
  "app/(landing-page)/blog/compare-ai-voices-fairly/page.tsx": Page9 as unknown as PageModule,
  "app/(landing-page)/blog/edge-read-aloud-vs-extensions/page.tsx": Page10 as unknown as PageModule,
  "app/(landing-page)/blog/english-listening-shadowing/page.tsx": Page11 as unknown as PageModule,
  "app/(landing-page)/blog/epub-vs-pdf-for-listening/page.tsx": Page12 as unknown as PageModule,
  "app/(landing-page)/blog/find-public-domain-ebooks/page.tsx": Page13 as unknown as PageModule,
  "app/(landing-page)/blog/free-tts-download-limits/page.tsx": Page14 as unknown as PageModule,
  "app/(landing-page)/blog/full-cast-audiobook-planning/page.tsx": Page15 as unknown as PageModule,
  "app/(landing-page)/blog/how-to-convert-text-to-speech/page.tsx": Page16 as unknown as PageModule,
  "app/(landing-page)/blog/how-to-read-pdf-aloud/page.tsx": Page17 as unknown as PageModule,
  "app/(landing-page)/blog/install-system-voices/page.tsx": Page18 as unknown as PageModule,
  "app/(landing-page)/blog/listen-and-read-with-dyslexia/page.tsx": Page19 as unknown as PageModule,
  "app/(landing-page)/blog/listen-to-google-docs/page.tsx": Page20 as unknown as PageModule,
  "app/(landing-page)/blog/listen-to-long-text/page.tsx": Page21 as unknown as PageModule,
  "app/(landing-page)/blog/listen-to-powerpoint-notes/page.tsx": Page22 as unknown as PageModule,
  "app/(landing-page)/blog/local-vs-cloud-voices/page.tsx": Page23 as unknown as PageModule,
  "app/(landing-page)/blog/make-an-elearning-voiceover/page.tsx": Page24 as unknown as PageModule,
  "app/(landing-page)/blog/mp3-file-size-calculator/page.tsx": Page25 as unknown as PageModule,
  "app/(landing-page)/blog/mp3-vs-wav-for-voiceovers/page.tsx": Page26 as unknown as PageModule,
  "app/(landing-page)/blog/natural-vs-expressive-voices/page.tsx": Page27 as unknown as PageModule,
  "app/(landing-page)/blog/numbers-dates-and-currency/page.tsx": Page28 as unknown as PageModule,
  "app/(landing-page)/blog/page.tsx": Page29 as unknown as PageModule,
  "app/(landing-page)/blog/podcast-intro-script/page.tsx": Page30 as unknown as PageModule,
  "app/(landing-page)/blog/proofread-by-listening/page.tsx": Page31 as unknown as PageModule,
  "app/(landing-page)/blog/read-aloud-on-mac/page.tsx": Page32 as unknown as PageModule,
  "app/(landing-page)/blog/read-research-papers-aloud/page.tsx": Page33 as unknown as PageModule,
  "app/(landing-page)/blog/reading-speed-calculator/page.tsx": Page34 as unknown as PageModule,
  "app/(landing-page)/blog/screen-reader-vs-text-to-speech/page.tsx": Page35 as unknown as PageModule,
  "app/(landing-page)/blog/spanish-accents-for-listening/page.tsx": Page36 as unknown as PageModule,
  "app/(landing-page)/blog/text-to-speech-for-students/page.tsx": Page37 as unknown as PageModule,
  "app/(landing-page)/blog/text-to-speech-on-android/page.tsx": Page38 as unknown as PageModule,
  "app/(landing-page)/blog/text-to-speech-on-iphone/page.tsx": Page39 as unknown as PageModule,
  "app/(landing-page)/blog/text-to-speech-pronunciation/page.tsx": Page40 as unknown as PageModule,
  "app/(landing-page)/blog/text-to-speech-without-an-account/page.tsx": Page41 as unknown as PageModule,
  "app/(landing-page)/blog/two-voice-language-lessons/page.tsx": Page42 as unknown as PageModule,
  "app/(landing-page)/blog/voiceover-script-length/page.tsx": Page43 as unknown as PageModule,
  "app/(landing-page)/blog/voiceover-usage-rights/page.tsx": Page44 as unknown as PageModule,
  "app/(landing-page)/chatgpt-vs-gemini-text-to-speech/page.tsx": Page45 as unknown as PageModule,
  "app/(landing-page)/claude-vs-chatgpt-read-aloud/page.tsx": Page46 as unknown as PageModule,
  "app/(landing-page)/compare-voices/page.tsx": Page47 as unknown as PageModule,
  "app/(landing-page)/elevenlabs-alternative/page.tsx": Page48 as unknown as PageModule,
  "app/(landing-page)/epub-reader-aloud/page.tsx": Page49 as unknown as PageModule,
  "app/(landing-page)/free-text-to-speech/page.tsx": Page50 as unknown as PageModule,
  "app/(landing-page)/help/page.tsx": Page51 as unknown as PageModule,
  "app/(landing-page)/help/text-to-speech-not-working/page.tsx": Page52 as unknown as PageModule,
  "app/(landing-page)/install/page.tsx": Page53 as unknown as PageModule,
  "app/(landing-page)/language/[slug]/page.tsx": Page54 as unknown as PageModule,
  "app/(landing-page)/languages/page.tsx": Page55 as unknown as PageModule,
  "app/(landing-page)/luvvoice-alternative/page.tsx": Page56 as unknown as PageModule,
  "app/(landing-page)/murf-alternative/page.tsx": Page57 as unknown as PageModule,
  "app/(landing-page)/naturalreader-alternative/page.tsx": Page58 as unknown as PageModule,
  "app/(landing-page)/page.tsx": Page59 as unknown as PageModule,
  "app/(landing-page)/pdf-reader-aloud/page.tsx": Page60 as unknown as PageModule,
  "app/(landing-page)/privacy-policy/page.tsx": Page61 as unknown as PageModule,
  "app/(landing-page)/read-aloud-alternative/page.tsx": Page62 as unknown as PageModule,
  "app/(landing-page)/read-webpages-aloud/page.tsx": Page63 as unknown as PageModule,
  "app/(landing-page)/speechify-alternative/page.tsx": Page64 as unknown as PageModule,
  "app/(landing-page)/terms-of-use/page.tsx": Page65 as unknown as PageModule,
  "app/(landing-page)/text-to-audiobook/page.tsx": Page66 as unknown as PageModule,
  "app/(landing-page)/text-to-mp3/page.tsx": Page67 as unknown as PageModule,
  "app/(landing-page)/text-to-speech-chrome-extensions/page.tsx": Page68 as unknown as PageModule,
  "app/(landing-page)/ttsmaker-alternative/page.tsx": Page69 as unknown as PageModule,
  "app/(landing-page)/ttsreader-alternative/page.tsx": Page70 as unknown as PageModule,
  "app/(landing-page)/voice-dialogue/page.tsx": Page71 as unknown as PageModule,
  "app/(landing-page)/voice-over-generator/page.tsx": Page72 as unknown as PageModule,
  "app/(landing-page)/voicemail-greeting-generator/page.tsx": Page73 as unknown as PageModule,
  "app/(landing-page)/voices/[slug]/page.tsx": Page74 as unknown as PageModule,
  "app/(landing-page)/voices/page.tsx": Page75 as unknown as PageModule,
  "app/(landing-page)/word-reader-aloud/page.tsx": Page76 as unknown as PageModule,
  "app/(landing-page)/youtube-voice-over/page.tsx": Page77 as unknown as PageModule,
};

const routes = mapping as Record<string, { module: string; params: Record<string, string> }>;

export function resolvePage(path: string) {
  const entry = routes[path];
  if (!entry) return null;
  const page = modules[entry.module];
  if (!page) return null;
  return { page, params: entry.params };
}
