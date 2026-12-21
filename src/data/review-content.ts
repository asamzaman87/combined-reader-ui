import type { ReviewSection } from "@/components/review/review-sections";

const LANGUAGES: [string, string][] = [
  ["arabic", "Arabic"], ["bengali", "Bengali"], ["cantonese", "Cantonese"], ["chinese", "Mandarin Chinese"],
  ["dutch", "Dutch"], ["english", "English"], ["filipino", "Filipino"], ["french", "French"],
  ["german", "German"], ["hindi", "Hindi"], ["indonesian", "Indonesian"], ["italian", "Italian"],
  ["japanese", "Japanese"], ["korean", "Korean"], ["persian", "Persian"], ["polish", "Polish"],
  ["portuguese", "Portuguese"], ["russian", "Russian"], ["spanish", "Spanish"], ["tamil", "Tamil"],
  ["telugu", "Telugu"], ["thai", "Thai"], ["turkish", "Turkish"], ["ukrainian", "Ukrainian"],
  ["urdu", "Urdu"], ["vietnamese", "Vietnamese"],
];

const VOICES: [string, string][] = [
  ["american", "American accent"], ["announcer", "Announcer voices"], ["australian", "Australian accent"],
  ["british", "British accent"], ["calm", "Calm voices"], ["character", "Character voices"],
  ["deep", "Deep voices"], ["female", "Female voices"], ["indian-english", "Indian English"],
  ["male", "Male voices"], ["narrator", "Narrator voices"], ["scary", "Scary voices"],
];

const languageLinks = {
  type: "links" as const,
  items: [
    { href: "/languages", label: "All text to speech languages" },
    ...LANGUAGES.map(([slug, name]) => ({ href: `/language/${slug}`, label: `${name} text to speech` })),
  ],
};

const voiceLinks = {
  type: "links" as const,
  items: [
    { href: "/voices", label: "AI voice library" },
    ...VOICES.map(([slug, name]) => ({ href: `/voices/${slug}`, label: `${name} generator` })),
  ],
};

const shot = (slug: string, name: string, alt: string, selection = false) => ({
  type: "image" as const,
  src: `/images/store/${slug}${selection ? "-selection" : ""}.jpg`,
  alt,
  caption: `Chrome Web Store screenshot of ${name}, checked December 20, 2026.`,
  width: 1280,
  height: 800,
});

const FREE_LIMIT = "The extension’s text says free text-to-speech downloads are limited to around 5 minutes of audio.";

const DOC_INPUTS = "The document upload panel lists PDF, DOC, DOCX, TXT and EPUB.";

function product(options: {
  slug: string;
  name: string;
  strengthTitle: string;
  strength: string[];
  screenAlt: string;
  selectionAlt: string;
  stores: string;
  site: string;
  signIn: string;
  firstUse: string[];
  limitation: string;
  objection: string;
  answer: string;
  extra?: ReviewSection[];
}): ReviewSection[] {
  return [
    {
      title: options.strengthTitle,
      blocks: options.strength.map((text) => ({ type: "p" as const, text })),
    },
    ...(options.extra || []),
    {
      title: `${options.name} on screen`,
      blocks: [
        shot(options.slug, options.name, options.screenAlt),
        shot(options.slug, options.name, options.selectionAlt, true),
      ],
    },
    {
      title: "Stores, site and sign-in",
      blocks: [
        {
          type: "table",
          caption: `${options.name} compatibility`,
          headers: ["Item", "Details"],
          rows: [
            ["Browser stores", options.stores],
            ["Where it runs", options.site],
            ["Sign-in", options.signIn],
            ["Input", DOC_INPUTS],
            ["Free downloads", FREE_LIMIT],
          ],
        },
      ],
    },
    {
      title: "First successful use",
      blocks: [{ type: "steps", items: options.firstUse }],
    },
    {
      title: "One limitation",
      blocks: [{ type: "p", text: options.limitation }],
    },
    {
      title: options.objection,
      blocks: [{ type: "p", text: options.answer }],
    },
  ];
}

const guides: Record<string, ReviewSection[]> = {
  "/chatgpt-text-to-speech": [
    {
      title: "Which reader to choose for a long answer with code",
      blocks: [
        { type: "p", text: "This page helps you choose which reader to use for a long ChatGPT answer that includes code. For the steps to set up playback on chatgpt.com, use [how to set up ChatGPT text to speech on GPT Reader](https://www.gpt-reader.com/chatgpt-text-to-speech). Head-to-head listening tests are on [ChatGPT vs Gemini](/chatgpt-vs-gemini-text-to-speech) and [Claude vs ChatGPT](/claude-vs-chatgpt-read-aloud)." },
        {
          type: "pre",
          text: "A ferry timetable can be stored as a list.\n\n```js\nconst departures = [\"17:10\", \"18:40\"];\nconsole.log(departures.at(-1));\n```\n\nThe last departure is at 18:40.",
        },
        {
          type: "table",
          caption: "Choosing a reader for a long answer with code",
          headers: ["If you want to", "Use", "What to do with the code"],
          rows: [
            ["Hear the ChatGPT answer with ChatGPT voices", "[ChatGPT Reader](/gpt-reader) on chatgpt.com", "Select the explanation around the code block and send the selection to the reader."],
            ["Hear a long answer copied from any chat", "[Free text to speech](/free-text-to-speech)", "Paste the answer and delete the code block before generating audio."],
            ["Save the explanation as an audio file", "[Text to MP3](/text-to-mp3)", "Remove the code, generate the MP3 and download it."],
            ["Compare provider voices first", "[Compare voices](/compare-voices)", "Listen to recorded samples, then install the reader you prefer."],
            ["Listen inside another AI chat", "[Claude Reader](/claude-reader), [Gemini Reader](/gemini-reader) or another extension from the [catalog](/#browse-extensions)", "Select the prose in that chat and skip the code."],
          ],
        },
        { type: "p", text: "If the code is read aloud, symbols such as brackets and quotation marks can be spoken. Removing the code block, or selecting only the prose, keeps playback on the explanation." },
      ],
    },
  ],

  "/claude-text-to-speech": [
    {
      title: "Listen to a long Claude explanation and leave out the code",
      blocks: [
        { type: "p", text: "Original explanation with a code block:" },
        {
          type: "pre",
          text: "A departure board lists the times when each ferry leaves.\n\n```python\ndepartures = [\"17:10\", \"18:40\"]\nprint(departures[-1])\n```\n\nThe program prints the last time in the list, which is 18:40. If the list is empty, asking for the last item causes an error, so check the list first.",
        },
        { type: "p", text: "The same explanation with the code removed, ready to listen to:" },
        {
          type: "pre",
          text: "A departure board lists the times when each ferry leaves.\n\nThe program prints the last time in the list, which is 18:40. If the list is empty, asking for the last item causes an error, so check the list first.",
        },
        {
          type: "steps",
          items: [
            "On claude.ai, select the first paragraph of the explanation, above the code block.",
            "Right-click and choose Send selected text to Claude Reader, then play it.",
            "Select the paragraph below the code block and send it the same way.",
            "To hear both paragraphs together, paste them into Claude Reader without the code.",
          ],
        },
      ],
    },
    {
      title: "Restart after playback is interrupted",
      blocks: [
        {
          type: "list",
          items: [
            "If playback stops, check that you are still logged in to Claude. Claude Reader asks you to log in to Claude to use it.",
            "Refresh claude.ai and reopen Claude Reader.",
            "Paste the paragraph where playback stopped, starting from the beginning of that paragraph, and play it again.",
            "If Claude reports a usage limit, wait and retry, or paste the text into the [free text to speech tool](/free-text-to-speech).",
          ],
        },
      ],
    },
    {
      title: "Questions about listening to Claude explanations",
      blocks: [
        { type: "p", text: "**How do I omit code from a Claude answer?** Select only the prose, or paste the answer into Claude Reader and delete the code block before playing." },
        { type: "p", text: "**Which Claude voices can I choose?** The voice menu lists Buttery, Airy, Mellow, Glassy and Rounded. Hear Buttery, Airy and Mellow on the [Claude Reader page](/claude-reader)." },
        { type: "p", text: "**Can I save the explanation as audio?** Claude Reader downloads audio as MP3. " + FREE_LIMIT },
      ],
    },
  ],

  "/gemini-text-to-speech": [
    {
      title: "The same phrase in US, UK and Australian English",
      blocks: [
        { type: "p", text: "Use one phrase for all three recordings so the difference you hear comes from the accent:" },
        { type: "pre", text: "The last ferry leaves the harbour at six forty on Tuesday, and the timetable is posted at the garage." },
        { type: "p", text: "Listen for the vowel in “harbour”, the way “Tuesday” begins, and whether the middle of “garage” is stressed. The recorded samples on the [Gemini Reader page](/gemini-reader) are labelled English (US), English (UK) and English (Australia)." },
        {
          type: "steps",
          items: [
            "Open gemini.google.com with Gemini Reader installed.",
            "Set the voice selector to English (United States) and play the phrase.",
            "Change the selector to English (United Kingdom) and play the same phrase.",
            "Change it to English (Australia) and play it once more.",
          ],
        },
      ],
    },
    {
      title: "Accent and language are different choices",
      blocks: [
        { type: "p", text: "English (United States), English (United Kingdom) and English (Australia) are accent choices for English text. Choosing another language in the picker, such as French or Spanish, offers voices for that language. It does not translate the English phrase. To hear a passage written in another language, use the [language directory](/languages)." },
        { type: "p", text: "If a selected voice is unavailable, the extension may use another voice. Check the voice name shown in the picker before comparing accents, and choose the voice again if it changed." },
      ],
    },
    {
      title: "Questions about Gemini accents",
      blocks: [
        { type: "p", text: "**Does changing the accent translate my text?** No. The accent changes pronunciation. The words stay as you wrote them." },
        { type: "p", text: "**What format does Gemini Reader download?** Gemini Reader saves audio as AAC." },
        { type: "p", text: "**Can I compare accents without installing?** Play the three labelled samples on the [Gemini Reader page](/gemini-reader). For Microsoft neural voices in US, UK, Australian and Indian English, use the [English text to speech page](/language/english)." },
      ],
    },
  ],

  "/google-text-to-speech": [
    {
      title: "A two-column PDF read in the wrong order",
      blocks: [
        { type: "p", text: "The sample file [two-column-sample.pdf](/two-column-sample.pdf) has two columns. Its text was stored row by row, with a line from the left column followed by the line beside it in the right column. Extracting the text with the same PDF library that Google Reader uses gives this order:" },
        {
          type: "pre",
          text: "Harbour notice\nLeft column begins here.   Right column begins here.\nThe ferry leaves pier two at 6:40.   Bring a printed ticket.\nTickets cost twelve dollars.   Boarding closes ten minutes early.\nLeft column ends here.   Right column ends here.",
        },
        { type: "p", text: "Read aloud, the lines alternate between columns, so the sentences do not follow the intended order. The intended order reads the whole left column first:" },
        {
          type: "pre",
          text: "Harbour notice\nLeft column begins here.\nThe ferry leaves pier two at 6:40.\nTickets cost twelve dollars.\nLeft column ends here.\nRight column begins here.\nBring a printed ticket.\nBoarding closes ten minutes early.\nRight column ends here.",
        },
        {
          type: "steps",
          items: [
            "Upload the PDF to Google Reader and read the preview before pressing play.",
            "If the columns are interleaved, copy the left column from a PDF viewer and paste it into the reader.",
            "Copy the right column and paste it below the left column.",
            "Play the corrected text.",
          ],
        },
        { type: "p", text: "You can see the same extraction in the browser with the [PDF reader aloud](/pdf-reader-aloud)." },
      ],
    },
    {
      title: "Questions about Google Reader",
      blocks: [
        { type: "p", text: "**Is Google Reader the RSS reader?** No. Google Reader on this site is a text to speech extension. Google discontinued its RSS reader called Google Reader in 2013." },
        { type: "p", text: "**Can Google Reader read a scanned PDF?** A scanned page is an image. Run optical character recognition to create selectable text, then check the result." },
        { type: "p", text: "**Which browsers support it?** Google Reader is listed for Chrome and Firefox. Details are on the [Google Reader page](/google-reader)." },
      ],
    },
  ],

  "/grok-text-to-speech": [
    {
      title: "A thread with links and usernames",
      blocks: [
        { type: "p", text: "Original excerpt from a discussion:" },
        {
          type: "pre",
          text: "@harbourwatch: The evening ferry timetable changed today. Details: https://example.com/ferry/timetable?week=51\n@nina_reads: Thanks @harbourwatch! Does the 6:40 still run on Fridays?\n@harbourwatch: Yes, Friday departures are unchanged. See https://example.com/ferry/friday",
        },
        { type: "p", text: "The usernames, the @ signs and the web addresses are part of the text. A voice reads them along with the sentences, including pieces of each address." },
        { type: "p", text: "Cleaned excerpt, with speaker names kept as plain words and links removed:" },
        {
          type: "pre",
          text: "Harbour Watch: The evening ferry timetable changed today.\nNina: Thanks, Harbour Watch! Does the 6:40 still run on Fridays?\nHarbour Watch: Yes, Friday departures are unchanged.",
        },
        {
          type: "steps",
          items: [
            "Select the part of the thread you want to hear on grok.com.",
            "Choose Send selected text to Grok Reader.",
            "Replace usernames with readable names and delete the links.",
            "Play the cleaned text.",
          ],
        },
      ],
    },
    {
      title: "Questions about reading Grok threads",
      blocks: [
        { type: "p", text: "**Which parts of a thread are spoken?** Everything in the text sent to Grok Reader is read, including usernames and links that remain in it." },
        { type: "p", text: "**Should I keep speaker names?** Keep a short name before each turn if you want to know who is speaking. Remove repeated usernames inside the replies." },
        { type: "p", text: "**Which voices does Grok Reader offer?** The recorded samples on the [Grok Reader page](/grok-reader) are Leo, Rex and Sal, and the store screenshot shows the voice Ara." },
      ],
    },
  ],

  "/qwen-text-to-speech": [
    {
      title: "Mixed-language notes",
      blocks: [
        { type: "p", text: "Original note mixing English and Spanish:" },
        { type: "pre", text: "Meeting notes: the next session is on viernes at 10:30 in the sala de lectura. Bring the informe anual and ask about the presupuesto." },
        { type: "p", text: "The same note with the Spanish words replaced by English:" },
        { type: "pre", text: "Meeting notes: the next session is on Friday at 10:30 in the reading room. Bring the annual report and ask about the budget." },
        { type: "p", text: "Play both versions with the same Qwen voice. Listen to viernes, sala de lectura, informe anual and presupuesto in the first version, and check whether each word is pronounced as Spanish. If a word is mispronounced, rewrite it or replace it with the English equivalent." },
        { type: "p", text: "For Spanish text read by Spanish voices, use [Spanish text to speech](/language/spanish)." },
      ],
    },
    {
      title: "Questions about mixed-language notes",
      blocks: [
        { type: "p", text: "**Which scripts work in Qwen Reader?** The recorded samples on the [Qwen Reader page](/qwen-reader) are English. Test a short passage containing the other language before relying on a long note." },
        { type: "p", text: "**What should I do if a word is mispronounced?** Rewrite the word phonetically, or replace it with a word in the main language of the note." },
        { type: "p", text: "**Can I choose the voice?** Yes. The store screenshot shows Cherry selected and lists Dylan, Peter, Moon and Eric." },
      ],
    },
  ],

  "/pi-text-to-speech": [
    {
      title: "A short exchange read by Pi voices",
      blocks: [
        { type: "pre", text: "Mina: Are you coming to the reading group tonight?\nOwen: I think so. What time does it start?\nMina: At seven, in the room above the bookshop." },
        { type: "p", text: "Pi Reader reads the passage with the single voice you select. It does not alternate voices automatically when the speaker changes. The speaker names are read aloud if they stay in the text." },
        {
          type: "steps",
          items: [
            "Play Pi 1, Pi 2 and Pi 3 on the [Pi Reader page](/pi-reader) and choose the voice you prefer.",
            "In Pi Reader, select that voice and play the whole exchange.",
            "To give each speaker a different voice, play Mina’s lines with one voice and Owen’s lines with another, changing the voice manually between them.",
            "For one continuous file with two voices, assign a voice to each speaker in the [two-voice dialogue tool](/voice-dialogue).",
          ],
        },
      ],
    },
    {
      title: "Questions about Pi voices",
      blocks: [
        { type: "p", text: "**Do the Pi voices alternate automatically?** No. One selected voice reads the passage." },
        { type: "p", text: "**How many Pi voices are there?** The voice picker lists Pi 1 through Pi 8, each with a description such as “Friendly and clear” or “Thoughtful and calm”." },
        { type: "p", text: "**Can I download the audio?** Pi Reader downloads MP3 or AAC audio. " + FREE_LIMIT },
      ],
    },
  ],

  "/mistral-text-to-speech": [
    {
      title: "Acronyms in a technical note",
      blocks: [
        { type: "p", text: "Technical note as written:" },
        { type: "pre", text: "The API returns a JSON file. Open the URL in a browser, and save the result as a PDF for the FAQ." },
        { type: "p", text: "The same note with each acronym spaced out so the letters are read separately:" },
        { type: "pre", text: "The A P I returns a J S O N file. Open the U R L in a browser, and save the result as a P D F for the F A Q." },
        { type: "p", text: "Play both versions with Mistral Reader. Some acronyms, such as JSON, are often spoken as a word, while others, such as URL, are often spelled out. If the spoken form is not the one you want, use the spaced version for that acronym." },
      ],
    },
    {
      title: "Questions about Mistral Reader",
      blocks: [
        { type: "p", text: "**Can the voice change?** Mistral Reader uses one fixed voice, Mistral. The store screenshot shows the upload panel without a voice selector." },
        { type: "p", text: "**How can I hear the voice first?** Play the Mistral sample on the [Mistral Reader page](/mistral-reader). It lasts about 34 seconds." },
        { type: "p", text: "**Can I compare other voices?** Use [voice comparison](/compare-voices) to hear recordings from the other reader extensions." },
      ],
    },
  ],

  "/clipchamp-text-to-speech": [
    {
      title: "Turn a short narration into an audio file",
      blocks: [
        { type: "pre", text: "Welcome to the harbour walk. Our tour starts at the old pier and follows the water to the lighthouse. Please stay on the path near the boats." },
        {
          type: "steps",
          items: [
            "Open app.clipchamp.com with Clipchamp Reader installed.",
            "Paste the narration into Clipchamp Reader.",
            "Choose a voice, such as Ava, Andrew or Emma, and play it.",
            "Download the audio. Clipchamp Reader saves MP3 files.",
            "Find the file in your browser’s downloads folder and play it to check it.",
          ],
        },
      ],
    },
    {
      title: "Extension controls and video editor features",
      blocks: [
        {
          type: "table",
          caption: "Clipchamp Reader and the Clipchamp video editor",
          headers: ["Task", "Where"],
          rows: [
            ["Choose a voice and hear the narration", "Clipchamp Reader extension"],
            ["Download the narration as MP3", "Clipchamp Reader extension"],
            ["Place audio on a video timeline and trim clips", "Clipchamp video editor"],
            ["Export a finished video", "Clipchamp video editor"],
          ],
        },
        { type: "p", text: FREE_LIMIT + " For a narration generated in the browser without the extension, use the [voice over generator](/voice-over-generator)." },
      ],
    },
    {
      title: "Questions about Clipchamp narration",
      blocks: [
        { type: "p", text: "**Which export works?** Clipchamp Reader downloads narration as MP3." },
        { type: "p", text: "**Which account do I use?** Open app.clipchamp.com with the account you use for Clipchamp, then open the extension." },
        { type: "p", text: "**Can I hear the voices first?** Play Ava, Andrew and Emma on the [Clipchamp Reader page](/clipchamp-reader)." },
      ],
    },
  ],
};

const tools: Record<string, ReviewSection[]> = {
  "/free-text-to-speech": [
    {
      title: "Samples, language changes and limits",
      blocks: [
        {
          type: "list",
          items: [
            "One-click samples: the [voice library](/voices) plays recorded Microsoft neural voices reading the same sentence, and each voice links to this tool with that voice selected.",
            "Changing the language or voice keeps the text you entered in the editor.",
            "Generating audio with a Microsoft neural voice sends the text to Microsoft’s speech service. Device voices run on your device.",
            "Each request accepts up to 5,000 characters and 15,000 bytes.",
            "Microsoft neural voice audio can be downloaded as MP3. Playback with a browser voice does not create a downloadable file. Use [text to MP3](/text-to-mp3) for the download steps.",
          ],
        },
      ],
    },
    { title: "Listen in another language", blocks: [languageLinks] },
    { title: "Choose a voice by sound or accent", blocks: [voiceLinks] },
  ],

  "/text-to-mp3": [
    {
      title: "File details and missing downloads",
      blocks: [
        {
          type: "table",
          caption: "MP3 file details",
          headers: ["Detail", "Value"],
          rows: [
            ["File name", "speech.mp3"],
            ["Format", "MP3, audio/mpeg"],
            ["Example file", "The sentence “The last ferry leaves the harbour at six forty, and the lights along the pier come on one by one.” generated with Ava is 37,728 bytes, mono, 24 kHz, 48 kbps and about 6.3 seconds long."],
            ["Maximum text", "5,000 characters and 15,000 bytes per request"],
            ["Request limit", "Up to 8 requests per minute from one client"],
          ],
        },
        {
          type: "list",
          items: [
            "If Download MP3 is unavailable, select Generate and play first and wait until the audio is ready.",
            "If you edited the text after generating, generate it again. The download uses the audio from the latest generation.",
            "If the service reports a limit or is unavailable, wait and try again, or shorten the text.",
            "Browser voice playback cannot be downloaded. Switch to a Microsoft neural voice to create an MP3.",
            "Check your browser’s downloads folder if the file does not appear where you expect.",
          ],
        },
        { type: "audio", src: "/voice-samples/library/en-us-avamultilingualneural.mp3", label: "Example MP3 generated with Ava, a Microsoft neural voice", downloadName: "ava-example.mp3" },
      ],
    },
    { title: "Download speech in another language", blocks: [languageLinks] },
  ],

  "/compare-voices": [
    {
      title: "Compare by task",
      blocks: [
        { type: "p", text: "Choose a task to hear Microsoft neural voices reading the same sentence, or stay on this page to compare recorded extension voices." },
        {
          type: "links",
          items: [
            { href: "/voices/narrator", label: "Narration for stories and explanations" },
            { href: "/voices/announcer", label: "Announcements for sports and events" },
            { href: "/voices/calm", label: "Calm reading" },
            { href: "/voices/deep", label: "Deep voices for trailers" },
            { href: "/voices/character", label: "Character voices for dialogue" },
            { href: "/voices/british", label: "British accent" },
            { href: "/voices/american", label: "American accent" },
            { href: "/voices/australian", label: "Australian accent" },
            { href: "/voices/indian-english", label: "Indian English" },
            { href: "/voices/female", label: "Female voices" },
            { href: "/voices/male", label: "Male voices" },
            { href: "/voices/scary", label: "Scary voices" },
          ],
        },
      ],
    },
    {
      title: "Clip lengths of the extension recordings",
      blocks: [
        { type: "p", text: "Durations measured on December 20, 2026. The clips differ in length and wording, so compare the sound of each voice rather than the length of the clip." },
        {
          type: "table",
          caption: "Durations of recorded extension samples",
          headers: ["Extension", "Recorded samples", "Duration"],
          rows: [
            ["[ChatGPT Reader](/gpt-reader)", "Breeze, Cove, Ember", "5.2 to 6.3 seconds"],
            ["[Google Reader](/google-reader)", "Achernar, Puck, Kore", "2.7 to 3.2 seconds"],
            ["[Gemini Reader](/gemini-reader)", "English (US), English (UK), English (Australia)", "2.3 to 2.6 seconds"],
            ["[Claude Reader](/claude-reader)", "Buttery, Airy, Mellow", "2.6 to 3.1 seconds"],
            ["[Grok Reader](/grok-reader)", "Leo, Rex, Sal", "2.6 seconds"],
            ["[Qwen Reader](/qwen-reader)", "Eric, Ryan, Lenn", "7.1 to 17.1 seconds"],
            ["[Pi Reader](/pi-reader)", "Pi 1, Pi 2, Pi 3", "5.0 to 6.5 seconds"],
            ["[Mistral Reader](/mistral-reader)", "Mistral", "33.8 seconds"],
            ["[Clipchamp Reader](/clipchamp-reader)", "Ava, Andrew, Emma", "2.5 to 2.6 seconds"],
          ],
        },
        { type: "p", text: "Each reader panel above links to that extension’s page and its store listings, so you can install either product in the pair. For recordings that all read the same sentence, open the [AI voice library](/voices)." },
      ],
    },
  ],

  "/pdf-reader-aloud": [
    {
      title: "Selectable text, scanned pages and columns",
      blocks: [
        {
          type: "table",
          caption: "PDF examples",
          headers: ["File", "What it contains", "Extracted text"],
          rows: [
            ["[reading-sample.pdf](/reading-sample.pdf)", "One page with selectable text", "The title “The last ferry” and the paragraph beginning “The last ferry left the island at dusk.”"],
            ["[scanned-sample.pdf](/scanned-sample.pdf)", "One page that is an image of text", "No text. The reader shows “No selectable text was found. This PDF may be a scan. Run optical character recognition first, then check the recognized text.”"],
            ["[two-column-sample.pdf](/two-column-sample.pdf)", "Two columns stored row by row", "“Left column begins here. Right column begins here.” on one line, with the columns interleaved"],
          ],
        },
        { type: "p", text: "Optical character recognition (OCR) converts an image of text into selectable text. This reader does not run OCR. Use an OCR tool to create a searchable copy of a scanned PDF, then open that copy here and check names and numbers." },
        { type: "p", text: "For a two-column page, check the preview. If the columns alternate, copy each column separately and paste them in reading order." },
        { type: "p", text: "The PDF is opened and its text is extracted in this browser. The file is limited to 20 MB and 300 pages. If you generate audio with a Microsoft neural voice, the extracted text you choose to play is sent to Microsoft’s speech service. Device voices read it on your device." },
        { type: "p", text: "To read a PDF inside ChatGPT, see [Google Reader](/google-reader) for Google voices or [ChatGPT PDF reader](https://www.gpt-reader.com/chatgpt-pdf-reader)." },
      ],
    },
  ],

  "/epub-reader-aloud": [
    {
      title: "Chapter jumps, protected books and saved position",
      blocks: [
        {
          type: "list",
          items: [
            "Chapter jump: after a book opens, the chapter list shows each chapter in reading order. Select a chapter to jump to it, or use Previous chapter and Next chapter.",
            "Protected books: an EPUB protected by DRM cannot be opened. Use a DRM-free copy that you are allowed to read.",
            "Saved position: this EPUB reader opens each book at its first chapter and does not remember the chapter after you reload the page. To keep your place, paste the chapters into [text to audiobook](/text-to-audiobook) and select “Remember my chapter and text in this browser”.",
          ],
        },
        { type: "p", text: "To read an EPUB with ChatGPT voices, see [read EPUB aloud with ChatGPT](https://www.gpt-reader.com/chatgpt-epub-reader)." },
      ],
    },
  ],

  "/text-to-audiobook": [
    {
      title: "Resume a two-chapter book",
      blocks: [
        {
          type: "steps",
          items: [
            "Keep the sample text, which has “Chapter 1” and “Chapter 2”.",
            "Select “Remember my chapter and text in this browser”.",
            "Open Chapter 2 and listen to part of it.",
            "Reload the page. The saved chapter and text are restored.",
            "To clear the saved position, clear the “Remember my chapter and text in this browser” option. This removes the saved copy from this browser.",
          ],
        },
        { type: "p", text: "The saved position stays in this browser on this device. It does not sync to another browser or device." },
      ],
    },
    {
      title: "Playback and export",
      blocks: [
        { type: "p", text: "A chapter generated with a Microsoft neural voice can be downloaded as an MP3. Playback with a browser voice cannot be downloaded as a file. Download each chapter separately if you want files for offline listening." },
        { type: "p", text: "For narration voices, listen to the [narrator voice generator](/voices/narrator)." },
      ],
    },
  ],

  "/voice-dialogue": [
    {
      title: "Two original scripts",
      blocks: [
        { type: "p", text: "Script 1, a question at the pier:" },
        { type: "pre", text: "Speaker A: Did the last ferry leave already?\nSpeaker B: Yes, at dusk. Nina found a second route home.\nSpeaker A: Then we should follow the path over the hill." },
        { type: "p", text: "Script 2, booking a room:" },
        { type: "pre", text: "Speaker A: Is the reading room free on Thursday afternoon?\nSpeaker B: It is booked until three. You can use it from half past three.\nSpeaker A: Please reserve it for one hour." },
        {
          type: "list",
          items: [
            "Line-by-line voice swap: change the speaker label at the start of a line from Speaker A to Speaker B, or the reverse, to give that line the other voice.",
            "Order: lines play from top to bottom. Move a line up or down to change when it is spoken.",
            "Export: with Microsoft neural voices, the dialogue downloads as voice-dialogue.mp3. Browser voice playback does not create a file, and separate files for each speaker are not produced.",
            "Fallback: if a line fails to generate, playback stops and names that line. Shorten the line or try again.",
          ],
        },
        { type: "p", text: "To assign voices to characters in a scene, start with the [character voice generator](/voices/character)." },
      ],
    },
  ],

  "/chatgpt-vs-gemini-text-to-speech": [
    {
      title: "Matched passage, accents and account steps",
      blocks: [
        { type: "p", text: "Checked December 20, 2026. The recorded samples above are the clips published with each extension. The ChatGPT Reader clips last about 5.2 to 6.3 seconds and the Gemini Reader clips last about 2.3 to 2.6 seconds, so the recordings differ and are not a reading of one matched passage." },
        { type: "p", text: "To compare both extensions on the same passage, paste this text into each one after installation:" },
        { type: "pre", text: "The last ferry leaves the harbour at six forty on Tuesday, and the timetable is posted at the garage." },
        {
          type: "table",
          caption: "ChatGPT Reader and Gemini Reader comparison",
          headers: ["Item", "ChatGPT Reader", "Gemini Reader"],
          rows: [
            ["Site", "chatgpt.com", "gemini.google.com"],
            ["Account", "Asks you to log in to ChatGPT if signed out", "Uses the Gemini session on gemini.google.com"],
            ["Accent choices in samples", "Breeze, Cove and Ember", "English (US), English (UK) and English (Australia)"],
            ["Download format", "MP3, AAC or Opus; MP3 is the default", "AAC"],
            ["Browsers", "Chrome, Firefox, Edge", "Chrome, Firefox, Edge"],
          ],
        },
      ],
    },
  ],

  "/claude-vs-chatgpt-read-aloud": [
    {
      title: "Code, interruptions and longer answers",
      blocks: [
        {
          type: "list",
          items: [
            "Code: in both extensions, select the prose around a code block, or paste the answer and delete the code, so the code is left out of playback.",
            "Interrupted playback: if playback stops, check that you are signed in to the provider, refresh the page and restart from the paragraph where it stopped.",
            "Longer answers: split a long answer at its headings and listen to one section at a time. " + FREE_LIMIT,
          ],
        },
        { type: "p", text: "Claude Reader asks you to log in to Claude. ChatGPT Reader asks you to log in to ChatGPT if you are signed out." },
      ],
    },
  ],

  "/naturalreader-alternative": [
    {
      title: "MP3 export on this site",
      blocks: [
        { type: "p", text: "The [text to MP3](/text-to-mp3) page generates an MP3 from your text with a Microsoft neural voice and lets you download it as speech.mp3. NaturalReader’s voices and limits article says its free plan cannot convert to MP3." },
      ],
    },
  ],

  "/speechify-alternative": [
    {
      title: "Phone and desktop",
      blocks: [
        {
          type: "table",
          caption: "Phone and desktop options",
          headers: ["Task", "Phone browser", "Desktop browser"],
          rows: [
            ["Listen to pasted text", "Use the player on this page", "Use the player on this page"],
            ["Open a PDF or EPUB", "[PDF reader](/pdf-reader-aloud) and [EPUB reader](/epub-reader-aloud)", "[PDF reader](/pdf-reader-aloud) and [EPUB reader](/epub-reader-aloud)"],
            ["Install a reader extension", "Extensions install in desktop browsers; copy the desktop link from the extension page", "Install from the Chrome, Firefox or Edge store"],
          ],
        },
      ],
    },
  ],
};

export const AI_REVIEW: Record<string, ReviewSection[]> = {};

Object.assign(AI_REVIEW, guides, tools);

export function reviewFor(path: string) {
  return AI_REVIEW[path] || [];
}

Object.assign(AI_REVIEW, {
  "/gpt-reader": product({
    slug: "gpt-reader",
    name: "ChatGPT Reader",
    strengthTitle: "Where ChatGPT Reader fits among the nine extensions",
    strength: [
      "ChatGPT Reader is the extension in this catalog that runs on chatgpt.com and includes transcription. Its store listing is titled “ChatGPT Reader/Transcriber: Free AI Text to Speech/Speech to Text (TTS/STT)”. The other eight extensions on AI Readers are for listening to text.",
      "Its voice list includes Orbit, Breeze, Cove, Ember, Fathom, Rivage, Miko, Neer, Rindo, Hanul, Faro, Arrullo and Rio, with Cove as the default. The recorded samples above are Breeze, Cove and Ember.",
      "For installation steps and troubleshooting on chatgpt.com, use the [GPT Reader installation guide](https://www.gpt-reader.com/install). To turn a recording into text, use [audio transcription in GPT Reader](https://www.gpt-reader.com/transcribe-audio-chrome).",
    ],
    screenAlt: "ChatGPT Reader panel on chatgpt.com with the Text to Speech mode, the voice Fathom, Play Voice, and uploads for PDF, DOCX, TXT and EPUB",
    selectionAlt: "Context menu on selected text with Read Aloud Using GPT Reader and Send selected text to GPT Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "chatgpt.com",
    signIn: "The extension asks you to log in to ChatGPT if you are signed out: “Log in to ChatGPT first, then click Activate again.”",
    firstUse: [
      "Install ChatGPT Reader from the Chrome, Firefox or Edge store.",
      "Open chatgpt.com and sign in to ChatGPT.",
      "Open the extension, paste “The last ferry left the island at dusk.” and choose a voice.",
      "Press Play Voice and listen to the sentence.",
    ],
    limitation: "ChatGPT Reader depends on chatgpt.com and your ChatGPT session. If ChatGPT reports a usage limit, playback can stop until the limit resets. The [free text to speech tool](/free-text-to-speech) on this site works without a ChatGPT account and uses Microsoft neural voices or device voices.",
    objection: "Do I need a paid ChatGPT plan to try it?",
    answer: "The extension has a free tier and uses your ChatGPT session. Free audio downloads are limited to around 5 minutes, and playback speeds above 1.5x require the extension’s premium plan. ChatGPT’s own plan and the extension’s premium plan are separate.",
    extra: [
      {
        title: "Compare with the other extensions in the catalog",
        blocks: [
          {
            type: "table",
            caption: "Browser stores for the nine reader extensions",
            headers: ["Extension", "Chrome", "Firefox", "Edge", "Runs on"],
            rows: [
              ["[ChatGPT Reader](/gpt-reader)", "Yes", "Yes", "Yes", "chatgpt.com"],
              ["[Google Reader](/google-reader)", "Yes", "Yes", "No Edge listing", "Web pages, through the context menu"],
              ["[Gemini Reader](/gemini-reader)", "Yes", "Yes", "Yes", "gemini.google.com"],
              ["[Claude Reader](/claude-reader)", "Yes", "Yes", "Yes", "claude.ai"],
              ["[Grok Reader](/grok-reader)", "Yes", "Yes", "Yes", "grok.com"],
              ["[Qwen Reader](/qwen-reader)", "Yes", "Yes", "Yes", "chat.qwen.ai"],
              ["[Pi Reader](/pi-reader)", "Yes", "Yes", "Yes", "pi.ai"],
              ["[Mistral Reader](/mistral-reader)", "Yes", "Yes", "Yes", "chat.mistral.ai"],
              ["[Clipchamp Reader](/clipchamp-reader)", "Yes", "Yes", "Yes", "app.clipchamp.com"],
            ],
          },
          { type: "p", text: "If you use Edge and want Google voices, Gemini Reader has an Edge listing. If you want to compare the recorded voices before installing, open [voice comparison](/compare-voices?a=gpt-reader&b=gemini-reader)." },
        ],
      },
    ],
  }),

  "/google-reader": product({
    slug: "google-reader",
    name: "Google Reader",
    strengthTitle: "Google Reader for checking PDF reading order",
    strength: [
      "Google Reader reads PDFs, articles and documents with Google AI voices. Its store screenshot shows the label “Chirp 3: HD Voices” and the language “English (United States)”, with the voice Achernar selected. The recorded samples above are Achernar, Puck and Kore.",
      "The name Google Reader here refers to this voice extension. It is unrelated to the Google Reader RSS feed reader that Google discontinued in 2013.",
      "PDF text is extracted in the order stored in the file. A two-column page whose text was stored row by row can come out with the columns interleaved. The example on the [Google text to speech guide](/google-text-to-speech) shows that order and a way to fix it.",
    ],
    screenAlt: "Google Reader panel showing Chirp 3: HD Voices, English (United States), the voice Achernar, a Sign In button and Upgrade Membership",
    selectionAlt: "Context menu on selected text with Read Aloud Using Google Reader and Send selected text to Google Reader",
    stores: "Chrome and Firefox. This catalog has no Edge listing for Google Reader.",
    site: "Web pages, through the context menu on selected text, and documents uploaded in the extension panel",
    signIn: "The panel shows a Sign In button. Signing in is required before upgrading to a paid membership or redeeming a promo code.",
    firstUse: [
      "Install Google Reader for Chrome or Firefox.",
      "Open the extension and upload [reading-sample.pdf](/reading-sample.pdf), a one-page PDF with selectable text.",
      "Check that the preview starts with “The last ferry” and reads the paragraph in order.",
      "Choose a voice such as Achernar and press play.",
    ],
    limitation: "The extension reads the text stored in a PDF. A scanned PDF contains an image of the page and has no selectable text, so it needs optical character recognition before it can be read aloud.",
    objection: "Is this the old Google Reader RSS service?",
    answer: "No. This is a text to speech extension called Google Reader. The RSS service with the same name was discontinued by Google in 2013.",
  }),

  "/gemini-reader": product({
    slug: "gemini-reader",
    name: "Gemini Reader",
    strengthTitle: "Gemini Reader voices for US, UK and Australian English",
    strength: [
      "Gemini Reader runs on gemini.google.com. Its voice selector groups voices by language and region, and the recorded samples above are labelled English (US), English (UK) and English (Australia). Play all three to compare the same kind of clip across the three accents.",
      "The language selected in the voice picker decides which voice set is offered. An accent choice, such as English (Australia), changes how English is pronounced. Choosing a different language changes the language the voice is meant to read. The [Gemini text to speech guide](/gemini-text-to-speech) explains that difference with a matching phrase.",
    ],
    screenAlt: "Gemini Reader panel with a voice selector set to English (United States) and document upload options",
    selectionAlt: "Context menu on selected text with Read Aloud Using Gemini Reader and Send selected text to Gemini Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "gemini.google.com",
    signIn: "Gemini Reader runs inside gemini.google.com. Use the Gemini account that is signed in on that site.",
    firstUse: [
      "Install Gemini Reader for Chrome, Firefox or Edge.",
      "Open gemini.google.com and open the Gemini Reader panel.",
      "Set the voice selector to English (United States), paste “The last ferry leaves the harbour at six forty.” and play it.",
      "Change the selector to English (United Kingdom), then English (Australia), and play the same sentence each time.",
    ],
    limitation: "Gemini Reader saves audio as AAC. If a program you plan to use needs MP3, convert the downloaded file or use the [text to MP3 tool](/text-to-mp3), which produces MP3 files with Microsoft neural voices.",
    objection: "Can I hear the accent choices before installing?",
    answer: "Yes. The three recorded samples on this page are labelled English (US), English (UK) and English (Australia). They are fixed clips, so to hear your own sentence in each accent, install the extension and change the language selector.",
  }),

  "/claude-reader": product({
    slug: "claude-reader",
    name: "Claude Reader",
    strengthTitle: "Claude Reader for long explanations that contain code",
    strength: [
      "Claude Reader runs on claude.ai and reads Claude answers, pasted text and uploaded documents. Its voice menu lists Buttery, described as “Crisp and direct”, Airy, “Soft and gentle”, Mellow, “Rich and steady”, Glassy, “Bright and airy”, and Rounded. The recorded samples above are Buttery, Airy and Mellow.",
      "Long technical answers often include code blocks. To hear only the explanation, select the prose around the code and send that selection to the reader. The [Claude text to speech guide](/claude-text-to-speech) shows an explanation with a code block removed.",
    ],
    screenAlt: "Claude Reader panel showing the voice Airy, Play Voice, Text Settings and uploads for PDF, DOCX, TXT and EPUB",
    selectionAlt: "Context menu on selected text with Read Aloud Using Claude Reader and Send selected text to Claude Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "claude.ai",
    signIn: "Claude Reader asks you to log in to Claude: “log in to Claude to use Claude Reader.” Voice previews also ask for a Claude login.",
    firstUse: [
      "Install Claude Reader and open claude.ai.",
      "Log in to Claude.",
      "Select a paragraph of a Claude answer that does not include code, and choose Send selected text to Claude Reader.",
      "Choose a voice such as Mellow and press Play Voice.",
    ],
    limitation: "Claude Reader needs a Claude login before it can be used. Without an account, use the [free text to speech tool](/free-text-to-speech) to listen to pasted text with Microsoft neural voices.",
    objection: "Can I use Claude Reader without a Claude account?",
    answer: "No. The extension asks you to log in to Claude to use it. If you do not have a Claude account and only want to hear text, use the browser tool on this site.",
  }),

  "/grok-reader": product({
    slug: "grok-reader",
    name: "Grok Reader",
    strengthTitle: "Grok Reader for threads with links and usernames",
    strength: [
      "Grok Reader runs on grok.com. Its store screenshot shows the voice Ara selected and an MP3 download format. The recorded samples above are Leo, Rex and Sal.",
      "A Grok thread can include usernames beginning with @ and full web addresses. If those are included in the text sent to the reader, they are part of what gets read. The [Grok text to speech guide](/grok-text-to-speech) shows a thread excerpt before and after removing links and usernames.",
    ],
    screenAlt: "Grok Reader panel showing the voice Ara, MP3 format and a Sign In button",
    selectionAlt: "Context menu on selected text with Read Aloud Using Grok Reader and Send selected text to Grok Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "grok.com",
    signIn: "The panel shows a Sign In button, which is used for account features such as upgrading. When a usage limit is reached, the extension suggests logging in to another Grok account to reset the limit.",
    firstUse: [
      "Install Grok Reader and open grok.com.",
      "Select the text of one reply in a Grok conversation.",
      "Choose Send selected text to Grok Reader from the context menu.",
      "Remove any usernames or links you do not want read, then press play.",
    ],
    limitation: "Grok Reader reads the text it receives. It does not remove usernames, links or quoted posts for you, so edit the text before playback if you want them left out.",
    objection: "What happens when I reach the usage limit?",
    answer: "The extension message suggests logging in to another Grok account to reset the limit immediately. You can also wait and try again later, or listen to the text with the [free text to speech tool](/free-text-to-speech).",
  }),

  "/qwen-reader": product({
    slug: "qwen-reader",
    name: "Qwen Reader",
    strengthTitle: "Qwen Reader for notes that mix languages",
    strength: [
      "Qwen Reader runs on chat.qwen.ai. Its store screenshot shows the voice Cherry selected and a voice list that includes Dylan, Peter, Moon and Eric. The recorded samples above are Eric, Ryan and Lenn, and they last about 7 to 17 seconds.",
      "Notes that mix English with another script can be read with Qwen Reader. Check names and words in the second script by listening to a short passage first. The [Qwen text to speech guide](/qwen-text-to-speech) gives a mixed-language note to test.",
    ],
    screenAlt: "Qwen Reader panel showing the voice Cherry and a voice list with Dylan, Peter, Moon and Eric",
    selectionAlt: "Context menu on selected text with Read Aloud Using Qwen Reader and Send selected text to Qwen Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "chat.qwen.ai",
    signIn: "When a usage limit is reached, the extension suggests logging in to another Qwen account to reset the limit.",
    firstUse: [
      "Install Qwen Reader and open chat.qwen.ai.",
      "Paste one sentence that mixes English with a second language.",
      "Choose a voice such as Cherry and play the sentence.",
      "Listen for how the words in the second language are pronounced before adding the rest of the notes.",
    ],
    limitation: "The recorded samples on this page are English clips. They do not show how Qwen Reader pronounces other languages, so test a short passage in the language you need.",
    objection: "Which voice should I start with?",
    answer: "Cherry is the voice selected in the store screenshot and is the default in the extension. Play the recorded Eric, Ryan and Lenn samples here, then compare them with Cherry in the extension.",
  }),

  "/pi-reader": product({
    slug: "pi-reader",
    name: "Pi Reader",
    strengthTitle: "Pi Reader for conversational voices",
    strength: [
      "Pi Reader runs on pi.ai. Its voices are named Pi 1 through Pi 8, and each has a short description in the voice picker. The recorded samples above are Pi 1, Pi 2 and Pi 3. The store screenshot shows Pi 1 selected with MP3 as the format.",
      "One voice reads the whole passage. If you want a short exchange read by two different voices, assign a voice to each speaker in the [two-voice dialogue tool](/voice-dialogue). The [Pi text to speech guide](/pi-text-to-speech) explains how to change the Pi voice between parts of an exchange.",
    ],
    screenAlt: "Pi Reader panel showing the voice Pi 1, MP3 format and document upload options",
    selectionAlt: "Context menu on selected text with Read Aloud Using Pi Reader and Send selected text to Pi Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "pi.ai and hey.pi.ai",
    signIn: "When a usage limit is reached, the extension suggests logging in to another Pi account to reset the limit.",
    firstUse: [
      "Install Pi Reader and open pi.ai.",
      "Paste a short exchange, such as “Did the last ferry leave already?” followed by “Yes, at dusk.”",
      "Choose Pi 1 and play the exchange.",
      "Change to Pi 2 and play it again to compare the voices.",
    ],
    limitation: "Pi Reader uses the one voice you select for the passage. It does not switch voices automatically when the speaker changes.",
    objection: "Can I hear Pi voices before installing?",
    answer: "Yes. Play Pi 1, Pi 2 and Pi 3 above. These are fixed recordings. To hear your own text with them, install Pi Reader.",
  }),

  "/mistral-reader": product({
    slug: "mistral-reader",
    name: "Mistral Reader",
    strengthTitle: "Mistral Reader for technical notes with acronyms",
    strength: [
      "Mistral Reader runs on chat.mistral.ai. The extension uses a single fixed voice named Mistral, and its store screenshot shows the document upload panel without a voice selector. The recorded Mistral sample above lasts about 34 seconds, which is long enough to hear how the voice handles a longer passage.",
      "Acronyms in technical notes can be read as words or spelled out letter by letter. The [Mistral text to speech guide](/mistral-text-to-speech) compares an acronym written normally with the same acronym spaced out.",
    ],
    screenAlt: "Mistral Reader panel showing document upload options without a voice selector",
    selectionAlt: "Context menu on selected text with Read Aloud Using Mistral Reader and Send selected text to Mistral Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "chat.mistral.ai",
    signIn: "When a usage limit is reached, the extension suggests logging in to another Mistral account to reset the limit.",
    firstUse: [
      "Install Mistral Reader and open chat.mistral.ai.",
      "Paste “The API returns a JSON file, and the URL points to the PDF.”",
      "Press play and listen to how API, JSON, URL and PDF are read.",
      "If an acronym sounds wrong, rewrite it with spaces between the letters and play it again.",
    ],
    limitation: "Mistral Reader has one voice. If you want to choose among several voices, compare the other extensions on [voice comparison](/compare-voices).",
    objection: "Can I change the Mistral voice?",
    answer: "Mistral Reader uses one fixed voice, Mistral. You can still change playback speed and edit the text, for example by spacing out acronyms.",
  }),

  "/clipchamp-reader": product({
    slug: "clipchamp-reader",
    name: "Clipchamp Reader",
    strengthTitle: "Clipchamp Reader for turning a short narration into audio",
    strength: [
      "Clipchamp Reader runs on app.clipchamp.com. Its store screenshot shows English (United States) and the voice Brandon. The recorded samples above are the Microsoft neural voices Ava, Andrew and Emma.",
      "The extension creates narration audio from text and can download it. It is separate from the editing features of the Clipchamp video editor, such as arranging clips on a timeline. The [Clipchamp text to speech guide](/clipchamp-text-to-speech) separates the extension steps from editor steps.",
    ],
    screenAlt: "Clipchamp Reader panel showing English (United States) and the voice Brandon",
    selectionAlt: "Context menu on selected text with Read Aloud Using Clipchamp Reader and Send selected text to Clipchamp Reader",
    stores: "Chrome, Firefox and Microsoft Edge",
    site: "app.clipchamp.com",
    signIn: "Clipchamp Reader runs on app.clipchamp.com. Open that site and use the account you normally use for Clipchamp.",
    firstUse: [
      "Install Clipchamp Reader and open app.clipchamp.com.",
      "Paste a short narration: “Welcome to the harbour walk. Our tour starts at the old pier.”",
      "Choose a voice and play it.",
      "Download the audio as MP3 and check the file in your downloads folder.",
    ],
    limitation: FREE_LIMIT + " Longer narration needs a paid plan or must be split into shorter files.",
    objection: "Do I need to edit a video to use Clipchamp Reader?",
    answer: "No. You can paste text into the extension and download the narration as an audio file without building a video project.",
  }),
});

function addGapSections(path: string, sections: ReviewSection[]) {
  AI_REVIEW[path] = [...(AI_REVIEW[path] || []), ...sections];
}

addGapSections("/chatgpt-vs-gemini-text-to-speech", [
  {
    title: "Who should choose ChatGPT Reader or Gemini Reader",
    blocks: [
      { type: "list", items: [
        "Choose ChatGPT Reader if you listen to answers on chatgpt.com, want MP3, AAC or Opus downloads, or also need transcription.",
        "Choose Gemini Reader if you listen on gemini.google.com and want to choose English voices labelled for the US, the UK or Australia.",
      ] },
      { type: "p", text: "The published clips above differ in length and wording, so they are not matched recordings of one passage. To compare the voices on the same words, paste the matched passage above into both extensions." },
      { type: "p", text: "If you want to move text from Gemini to ChatGPT Reader, follow [switch from Gemini to ChatGPT Reader](https://www.gpt-reader.com/switch-from-gemini-to-chatgpt-reader). It explains which settings do not transfer." },
      { type: "links", items: [
        { href: "/compare-voices", label: "Compare recorded voices" },
        { href: "/gemini-reader", label: "Gemini Reader" },
      ] },
    ],
  },
]);

addGapSections("/claude-vs-chatgpt-read-aloud", [
  {
    title: "Who should choose Claude Reader or ChatGPT Reader",
    blocks: [
      { type: "list", items: [
        "Choose Claude Reader if your explanations are written on claude.ai and you want to listen to them there.",
        "Choose ChatGPT Reader if your answers are on chatgpt.com, or if you want to download audio as MP3, AAC or Opus.",
      ] },
      { type: "p", text: "To listen to a Claude explanation with ChatGPT Reader, follow [switch from Claude to ChatGPT Reader](https://www.gpt-reader.com/switch-from-claude-to-chatgpt-reader). It shows how to remove code and citations and copy the text manually." },
      { type: "links", items: [
        { href: "/compare-voices", label: "Compare recorded voices" },
        { href: "/claude-reader", label: "Claude Reader" },
      ] },
    ],
  },
]);

addGapSections("/compare-voices", [
  {
    title: "Compare alternatives and browser support",
    blocks: [
      { type: "p", text: "This page compares recorded voices. To choose a tool by task, such as reading a PDF or saving an MP3, use the [text to speech alternatives](/alternatives) directory. To check which reader extensions support your browser, filter the [text to speech Chrome extensions](/text-to-speech-chrome-extensions) table." },
    ],
  },
]);

addGapSections("/naturalreader-alternative", [
  {
    title: "Who should choose AI Readers or NaturalReader",
    blocks: [
      { type: "list", items: [
        "Choose the PDF reader on this site if your PDF has selectable text and you want to check the extracted text before listening.",
        "Keep [NaturalReader](https://www.naturalreaders.com/online/) if you use its document reader or need its OCR for scanned pages.",
      ] },
    ],
  },
  {
    title: "A selectable PDF and a scanned page",
    blocks: [
      { type: "table", caption: "PDF samples", headers: ["Sample", "Contents", "Text extraction"], rows: [
        ["[reading-sample.pdf](/reading-sample.pdf)", "One page with selectable text, titled “The last ferry”", "The PDF reader extracts the text and shows it in the preview."],
        ["[scanned-sample.pdf](/scanned-sample.pdf)", "An image of a page with no selectable text", "The PDF reader reports that no selectable text was found. The page needs optical character recognition first."],
        ["[two-column-sample.pdf](/two-column-sample.pdf)", "Two columns", "Check the preview for the order of the columns."],
      ] },
      { type: "table", caption: "Text extraction, OCR and cost", headers: ["Feature", "AI Readers PDF reader", "NaturalReader"], rows: [
        ["Text extraction from selectable PDFs", "Available in the browser", "Available for supported documents"],
        ["OCR for scanned pages", "Not included; use OCR elsewhere first", "Included in paid plans; the free plan does not include OCR"],
        ["MP3 conversion", "[Text to MP3](/text-to-mp3) downloads speech.mp3", "The free plan cannot convert to MP3"],
      ] },
      { type: "p", text: "The plan details above come from NaturalReader’s published articles cited on this page. See the [PDF reading guide](/blog/how-to-read-pdf-aloud) for steps with each sample." },
    ],
  },
  {
    title: "Reasons to keep NaturalReader",
    blocks: [
      { type: "p", text: "Keep NaturalReader if you regularly read scanned documents and use its OCR, or if you keep your documents in its reader." },
    ],
  },
  {
    title: "Questions about NaturalReader and PDFs",
    blocks: [
      { type: "list", items: [
        "Can this PDF reader read a scan? It needs selectable text. Convert the scan with OCR first.",
        "Which NaturalReader features have a cost? Its published articles list OCR with paid plans and say the free plan cannot convert to MP3.",
        "Where can I compare other tools? Open the [alternatives directory](/alternatives).",
      ] },
    ],
  },
]);

addGapSections("/pdf-reader-aloud", [
  {
    title: "PDF troubleshooting and sample files",
    blocks: [
      { type: "p", text: "If the text is out of order or a page has no text, follow the [guide to reading a PDF aloud](/blog/how-to-read-pdf-aloud). It covers selectable, two-column and scanned pages." },
      { type: "links", items: [
        { href: "/reading-sample.pdf", label: "Sample PDF with selectable text" },
        { href: "/two-column-sample.pdf", label: "Two-column sample PDF" },
        { href: "/scanned-sample.pdf", label: "Scanned sample PDF" },
        { href: "/help", label: "Help center" },
        { href: "/naturalreader-alternative", label: "NaturalReader alternative" },
      ] },
    ],
  },
]);

addGapSections("/speechify-alternative", [
  {
    title: "Who should choose AI Readers or Speechify",
    blocks: [
      { type: "list", items: [
        "Choose the player on this page if you want to listen to pasted text in a browser on a computer or phone without an account.",
        "Keep [Speechify](https://speechify.com/web/) if you use its web app and other apps for a library of reading material.",
      ] },
    ],
  },
  {
    title: "Listening on the web and on a phone",
    blocks: [
      { type: "pre", text: "The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home. At the top of the hill, Nina saw the lights of the village and followed the path down toward the bridge." },
      { type: "steps", items: [
        "Paste the passage into the player at the top of this page.",
        "Press Play for the first playback.",
        "Change the voice or speed and play it again.",
        "On a phone, open this page in the phone’s browser and repeat the steps.",
      ] },
      { type: "table", caption: "First playback and browser support", headers: ["Item", "AI Readers", "Speechify"], rows: [
        ["First playback", "Paste text into the player and press Play", "Add text in Speechify and start playback"],
        ["Desktop browser", "Player on this site; reader extensions for Chrome, Firefox and Edge", "Speechify web app"],
        ["Phone", "Player in the phone’s browser", "Speechify apps"],
        ["Reader extensions", "[Compare the nine extensions](/text-to-speech-chrome-extensions)", "Speechify extensions"],
      ] },
      { type: "p", text: "Reader extensions install in desktop browsers. On a phone, use the player on this site." },
    ],
  },
  {
    title: "Reasons to keep Speechify",
    blocks: [
      { type: "p", text: "Keep Speechify if you rely on its library across its apps, or if you prefer its voices and reading features." },
    ],
  },
  {
    title: "Questions about Speechify and browser listening",
    blocks: [
      { type: "list", items: [
        "Can I listen on a phone? Yes. Open the player in the phone’s browser.",
        "Do I need an extension? No. The player works on this website.",
        "Where are other comparisons? See the [alternatives directory](/alternatives).",
      ] },
    ],
  },
]);
