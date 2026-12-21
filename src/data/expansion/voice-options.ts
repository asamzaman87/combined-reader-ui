import type { ListeningOption } from "@/components/expansion/listening-test";

const option = (voice: string, extra: Partial<ListeningOption> = {}): ListeningOption => ({
  key: [voice, extra.style, extra.pitch, extra.rate].filter(Boolean).join("-").replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
  voice,
  ...extra,
});

export const VOICE_PAGE_OPTIONS: Record<string, ListeningOption[]> = {
  american: [
    option("en-US-AvaMultilingualNeural", { note: "US English." }),
    option("en-US-AndrewMultilingualNeural", { note: "US English." }),
    option("en-US-AdamMultilingualNeural", { note: "US English." }),
    option("en-GB-SoniaNeural", { note: "UK English reference." }),
  ],
  announcer: [
    option("en-US-JennyNeural", { style: "newscast", note: "Newscast speaking style." }),
    option("en-US-GuyNeural", { style: "newscast", note: "Newscast speaking style." }),
    option("en-US-JennyNeural", { note: "Same voice without the newscast style, for comparison." }),
    option("en-IN-NeerjaNeural", { style: "newscast", note: "Indian English voice with the newscast style." }),
  ],
  australian: [
    option("en-AU-NatashaNeural", { note: "Australian English." }),
    option("en-AU-WilliamNeural", { note: "Australian English." }),
    option("en-US-AvaMultilingualNeural", { note: "US English reference." }),
  ],
  british: [
    option("en-GB-SoniaNeural"),
    option("en-GB-RyanNeural"),
    option("en-GB-AbbiNeural"),
    option("en-GB-ThomasNeural"),
  ],
  calm: [
    option("en-US-DavisNeural", { note: "Described by the voice service as soothing, calm and smooth." }),
    option("en-US-BrianNeural", { note: "Described by the voice service as sincere, calm and approachable." }),
    option("en-US-DavisNeural", { style: "whispering", note: "Whispering style." }),
    option("en-US-DavisNeural", { rate: "0.75", note: "Same voice generated at 0.75x speed. Slower speech changes pace, not the voice itself." }),
  ],
  character: [
    option("en-US-EmmaMultilingualNeural", { label: "Pip · Emma Multilingual · US English · Female" }),
    option("en-US-AndrewMultilingualNeural", { label: "Ondo · Andrew Multilingual · US English · Male" }),
    option("en-GB-RyanNeural", { label: "Alternative for Ondo · Ryan · UK English · Male" }),
  ],
  deep: [
    option("en-US-ChristopherNeural", { note: "Described by the voice service as deep and warm." }),
    option("en-US-AdamMultilingualNeural", { note: "Described by the voice service as warm, engaging and deep." }),
    option("en-US-NovaTurboMultilingualNeural", { note: "Described by the voice service as deep and resonant." }),
    option("en-US-ChristopherNeural", { pitch: "-10%", note: "Christopher with pitch lowered by 10%. Speed stays at 1x." }),
  ],
  female: [
    option("en-US-AvaMultilingualNeural"),
    option("en-US-EmmaMultilingualNeural"),
    option("en-GB-SoniaNeural"),
    option("en-US-AriaNeural"),
    option("en-US-ElizabethNeural", { note: "Described by the voice service as authoritative, formal and serious." }),
  ],
  "indian-english": [
    option("en-IN-NeerjaNeural"),
    option("en-IN-PrabhatNeural"),
    option("en-US-AvaMultilingualNeural", { note: "US English reference." }),
  ],
  male: [
    option("en-US-AndrewMultilingualNeural"),
    option("en-US-GuyNeural"),
    option("en-US-SteffanNeural"),
    option("en-US-AndrewMultilingualNeural", { style: "empathetic", note: "Empathetic speaking style." }),
    option("en-US-GuyNeural", { style: "cheerful", note: "Cheerful speaking style." }),
  ],
  narrator: [
    option("en-US-AriaNeural", { style: "narration-professional", note: "Professional narration style." }),
    option("en-US-ChristopherNeural"),
    option("en-GB-SoniaNeural"),
  ],
  scary: [
    option("en-US-AriaNeural", { note: "Neutral reading." }),
    option("en-US-AriaNeural", { style: "terrified", note: "Terrified speaking style." }),
    option("en-US-AriaNeural", { style: "whispering", note: "Whispering style." }),
    option("en-US-DavisNeural", { style: "whispering", note: "Whispering style." }),
  ],
};
