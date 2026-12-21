/**
 * Display details for voices accepted by /api/speech.
 * IDs and locales come from voice-registry.ts on the server; voice-catalog.test checks that they match.
 */

export type CatalogVoice = {
  id: string;
  name: string;
  locale: string;
  localeName: string;
  language: string;
  gender: "Female" | "Male";
  styles: readonly string[];
  traits: readonly string[];
};

export const VOICE_CATALOG: CatalogVoice[] = [
  {"id": "en-US-AvaMultilingualNeural", "name": "Ava Multilingual", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": [], "traits": ["Pleasant", "Friendly", "Caring"]},
  {"id": "en-US-AndrewMultilingualNeural", "name": "Andrew Multilingual", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": ["empathetic"], "traits": ["Confident", "Casual", "Warm"]},
  {"id": "en-GB-SoniaNeural", "name": "Sonia", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Female", "styles": [], "traits": ["Gentle", "Soft"]},
  {"id": "en-US-EmmaMultilingualNeural", "name": "Emma Multilingual", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": [], "traits": ["Cheerful", "Light-hearted", "Casual"]},
  {"id": "ar-SA-HamedNeural", "name": "Hamed", "locale": "ar-SA", "localeName": "Arabic (Saudi Arabia)", "language": "Arabic", "gender": "Male", "styles": [], "traits": []},
  {"id": "ar-SA-ZariyahNeural", "name": "Zariyah", "locale": "ar-SA", "localeName": "Arabic (Saudi Arabia)", "language": "Arabic", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "ar-EG-SalmaNeural", "name": "Salma", "locale": "ar-EG", "localeName": "Arabic (Egypt)", "language": "Arabic", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "ar-EG-ShakirNeural", "name": "Shakir", "locale": "ar-EG", "localeName": "Arabic (Egypt)", "language": "Arabic", "gender": "Male", "styles": [], "traits": []},
  {"id": "bn-BD-NabanitaNeural", "name": "Nabanita", "locale": "bn-BD", "localeName": "Bangla (Bangladesh)", "language": "Bengali", "gender": "Female", "styles": [], "traits": []},
  {"id": "bn-BD-PradeepNeural", "name": "Pradeep", "locale": "bn-BD", "localeName": "Bangla (Bangladesh)", "language": "Bengali", "gender": "Male", "styles": [], "traits": []},
  {"id": "bn-IN-BashkarNeural", "name": "Bashkar", "locale": "bn-IN", "localeName": "Bengali (India)", "language": "Bengali", "gender": "Male", "styles": [], "traits": []},
  {"id": "bn-IN-TanishaaNeural", "name": "Tanishaa", "locale": "bn-IN", "localeName": "Bengali (India)", "language": "Bengali", "gender": "Female", "styles": [], "traits": []},
  {"id": "zh-HK-HiuGaaiNeural", "name": "HiuGaai", "locale": "zh-HK", "localeName": "Chinese (Cantonese, Traditional)", "language": "Cantonese", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "zh-HK-HiuMaanNeural", "name": "HiuMaan", "locale": "zh-HK", "localeName": "Chinese (Cantonese, Traditional)", "language": "Cantonese", "gender": "Female", "styles": [], "traits": ["Bright", "Upbeat"]},
  {"id": "zh-CN-Maroonallegro:DragonHDOmniLatestNeural", "name": "Maroonallegro Dragon HD Omni Latest", "locale": "zh-CN", "localeName": "Chinese (Mandarin, Simplified)", "language": "Mandarin Chinese", "gender": "Female", "styles": [], "traits": []},
  {"id": "zh-CN-Xiaochen:DragonHDFlashLatestNeural", "name": "Xiaochen Dragon HD Flash Latest", "locale": "zh-CN", "localeName": "Chinese (Mandarin, Simplified)", "language": "Mandarin Chinese", "gender": "Female", "styles": [], "traits": []},
  {"id": "zh-TW-HsiaoChenNeural", "name": "HsiaoChen", "locale": "zh-TW", "localeName": "Chinese (Taiwanese Mandarin, Traditional)", "language": "Mandarin Chinese", "gender": "Female", "styles": [], "traits": ["Soft", "Caring"]},
  {"id": "zh-TW-HsiaoYuNeural", "name": "HsiaoYu", "locale": "zh-TW", "localeName": "Chinese (Taiwanese Mandarin, Traditional)", "language": "Mandarin Chinese", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "nl-NL-ColetteNeural", "name": "Colette", "locale": "nl-NL", "localeName": "Dutch (Netherlands)", "language": "Dutch", "gender": "Female", "styles": [], "traits": ["Bright", "Clear"]},
  {"id": "nl-NL-FennaNeural", "name": "Fenna", "locale": "nl-NL", "localeName": "Dutch (Netherlands)", "language": "Dutch", "gender": "Female", "styles": [], "traits": ["Bright", "Confident"]},
  {"id": "nl-BE-ArnaudNeural", "name": "Arnaud", "locale": "nl-BE", "localeName": "Dutch (Belgium)", "language": "Dutch", "gender": "Male", "styles": [], "traits": []},
  {"id": "nl-BE-DenaNeural", "name": "Dena", "locale": "nl-BE", "localeName": "Dutch (Belgium)", "language": "Dutch", "gender": "Female", "styles": [], "traits": []},
  {"id": "en-US-Adam:DragonHDLatestNeural", "name": "Adam Dragon HD Latest", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": [], "traits": []},
  {"id": "en-US-AdamMultilingualNeural", "name": "Adam Multilingual", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": [], "traits": ["Warm", "Engaging", "Deep"]},
  {"id": "en-GB-AbbiNeural", "name": "Abbi", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Female", "styles": [], "traits": []},
  {"id": "en-GB-Ada:DragonHDLatestNeural", "name": "Ada Dragon HD Latest", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Female", "styles": [], "traits": []},
  {"id": "fil-PH-Angelo:DragonHDLatestNeural", "name": "Angelo Dragon HD Latest", "locale": "fil-PH", "localeName": "Filipino (Philippines)", "language": "Filipino", "gender": "Male", "styles": [], "traits": []},
  {"id": "fil-PH-AngeloNeural", "name": "Angelo", "locale": "fil-PH", "localeName": "Filipino (Philippines)", "language": "Filipino", "gender": "Male", "styles": [], "traits": []},
  {"id": "fr-FR-AlainNeural", "name": "Alain", "locale": "fr-FR", "localeName": "French (France)", "language": "French", "gender": "Male", "styles": [], "traits": []},
  {"id": "fr-FR-BrigitteNeural", "name": "Brigitte", "locale": "fr-FR", "localeName": "French (France)", "language": "French", "gender": "Female", "styles": [], "traits": []},
  {"id": "fr-CA-AntoineNeural", "name": "Antoine", "locale": "fr-CA", "localeName": "French (Canada)", "language": "French", "gender": "Male", "styles": [], "traits": []},
  {"id": "fr-CA-JeanNeural", "name": "Jean", "locale": "fr-CA", "localeName": "French (Canada)", "language": "French", "gender": "Male", "styles": [], "traits": []},
  {"id": "de-DE-AmalaNeural", "name": "Amala", "locale": "de-DE", "localeName": "German (Germany)", "language": "German", "gender": "Female", "styles": [], "traits": ["Well-rounded", "Animated", "Bright"]},
  {"id": "de-DE-BerndNeural", "name": "Bernd", "locale": "de-DE", "localeName": "German (Germany)", "language": "German", "gender": "Male", "styles": [], "traits": []},
  {"id": "de-AT-IngridNeural", "name": "Ingrid", "locale": "de-AT", "localeName": "German (Austria)", "language": "German", "gender": "Female", "styles": [], "traits": []},
  {"id": "de-AT-JonasNeural", "name": "Jonas", "locale": "de-AT", "localeName": "German (Austria)", "language": "German", "gender": "Male", "styles": [], "traits": ["Light-hearted", "Whimsical", "Friendly"]},
  {"id": "hi-IN-AaravNeural", "name": "Aarav", "locale": "hi-IN", "localeName": "Hindi (India)", "language": "Hindi", "gender": "Male", "styles": [], "traits": []},
  {"id": "hi-IN-AartiNeural", "name": "Aarti", "locale": "hi-IN", "localeName": "Hindi (India)", "language": "Hindi", "gender": "Female", "styles": [], "traits": []},
  {"id": "id-ID-Ardi:DragonHDLatestNeural", "name": "Ardi Dragon HD Latest", "locale": "id-ID", "localeName": "Indonesian (Indonesia)", "language": "Indonesian", "gender": "Male", "styles": [], "traits": []},
  {"id": "id-ID-ArdiNeural", "name": "Ardi", "locale": "id-ID", "localeName": "Indonesian (Indonesia)", "language": "Indonesian", "gender": "Male", "styles": [], "traits": []},
  {"id": "it-IT-Alessio:DragonHDLatestNeural", "name": "Alessio Dragon HD Latest", "locale": "it-IT", "localeName": "Italian (Italy)", "language": "Italian", "gender": "Male", "styles": [], "traits": []},
  {"id": "it-IT-AlessioMultilingualNeural", "name": "Alessio Multilingual", "locale": "it-IT", "localeName": "Italian (Italy)", "language": "Italian", "gender": "Male", "styles": [], "traits": ["Cheerful", "Warm", "Gentle", "Friendly"]},
  {"id": "ja-JP-AoiNeural", "name": "Aoi", "locale": "ja-JP", "localeName": "Japanese (Japan)", "language": "Japanese", "gender": "Female", "styles": [], "traits": ["Curious", "Cheerful"]},
  {"id": "ja-JP-DaichiNeural", "name": "Daichi", "locale": "ja-JP", "localeName": "Japanese (Japan)", "language": "Japanese", "gender": "Male", "styles": [], "traits": []},
  {"id": "ko-KR-BongJinNeural", "name": "BongJin", "locale": "ko-KR", "localeName": "Korean (Korea)", "language": "Korean", "gender": "Male", "styles": [], "traits": []},
  {"id": "ko-KR-GookMinNeural", "name": "GookMin", "locale": "ko-KR", "localeName": "Korean (Korea)", "language": "Korean", "gender": "Male", "styles": [], "traits": []},
  {"id": "fa-IR-DilaraNeural", "name": "Dilara", "locale": "fa-IR", "localeName": "Persian (Iran)", "language": "Persian", "gender": "Female", "styles": [], "traits": []},
  {"id": "fa-IR-FaridNeural", "name": "Farid", "locale": "fa-IR", "localeName": "Persian (Iran)", "language": "Persian", "gender": "Male", "styles": [], "traits": []},
  {"id": "pl-PL-AgnieszkaNeural", "name": "Agnieszka", "locale": "pl-PL", "localeName": "Polish (Poland)", "language": "Polish", "gender": "Female", "styles": [], "traits": []},
  {"id": "pl-PL-MarekNeural", "name": "Marek", "locale": "pl-PL", "localeName": "Polish (Poland)", "language": "Polish", "gender": "Male", "styles": [], "traits": []},
  {"id": "pt-BR-AntonioNeural", "name": "Antonio", "locale": "pt-BR", "localeName": "Portuguese (Brazil)", "language": "Portuguese", "gender": "Male", "styles": [], "traits": ["Bright", "Upbeat"]},
  {"id": "pt-BR-BrendaNeural", "name": "Brenda", "locale": "pt-BR", "localeName": "Portuguese (Brazil)", "language": "Portuguese", "gender": "Female", "styles": [], "traits": []},
  {"id": "pt-PT-DuarteNeural", "name": "Duarte", "locale": "pt-PT", "localeName": "Portuguese (Portugal)", "language": "Portuguese", "gender": "Male", "styles": [], "traits": ["Serious", "Deep"]},
  {"id": "pt-PT-FernandaNeural", "name": "Fernanda", "locale": "pt-PT", "localeName": "Portuguese (Portugal)", "language": "Portuguese", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "ru-RU-DariyaNeural", "name": "Dariya", "locale": "ru-RU", "localeName": "Russian (Russia)", "language": "Russian", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "ru-RU-DmitryNeural", "name": "Dmitry", "locale": "ru-RU", "localeName": "Russian (Russia)", "language": "Russian", "gender": "Male", "styles": [], "traits": []},
  {"id": "es-MX-BeatrizNeural", "name": "Beatriz", "locale": "es-MX", "localeName": "Spanish (Mexico)", "language": "Spanish", "gender": "Female", "styles": [], "traits": []},
  {"id": "es-MX-CandelaNeural", "name": "Candela", "locale": "es-MX", "localeName": "Spanish (Mexico)", "language": "Spanish", "gender": "Female", "styles": [], "traits": []},
  {"id": "es-ES-AbrilNeural", "name": "Abril", "locale": "es-ES", "localeName": "Spanish (Spain)", "language": "Spanish", "gender": "Female", "styles": [], "traits": []},
  {"id": "es-ES-AlvaroNeural", "name": "Alvaro", "locale": "es-ES", "localeName": "Spanish (Spain)", "language": "Spanish", "gender": "Male", "styles": [], "traits": ["Confident", "Animated"]},
  {"id": "ta-IN-PallaviNeural", "name": "Pallavi", "locale": "ta-IN", "localeName": "Tamil (India)", "language": "Tamil", "gender": "Female", "styles": [], "traits": []},
  {"id": "ta-IN-ValluvarNeural", "name": "Valluvar", "locale": "ta-IN", "localeName": "Tamil (India)", "language": "Tamil", "gender": "Male", "styles": [], "traits": []},
  {"id": "ta-LK-KumarNeural", "name": "Kumar", "locale": "ta-LK", "localeName": "Tamil (Sri Lanka)", "language": "Tamil", "gender": "Male", "styles": [], "traits": []},
  {"id": "ta-LK-SaranyaNeural", "name": "Saranya", "locale": "ta-LK", "localeName": "Tamil (Sri Lanka)", "language": "Tamil", "gender": "Female", "styles": [], "traits": []},
  {"id": "te-IN-MohanNeural", "name": "Mohan", "locale": "te-IN", "localeName": "Telugu (India)", "language": "Telugu", "gender": "Male", "styles": [], "traits": []},
  {"id": "te-IN-ShrutiNeural", "name": "Shruti", "locale": "te-IN", "localeName": "Telugu (India)", "language": "Telugu", "gender": "Female", "styles": [], "traits": []},
  {"id": "th-TH-AcharaNeural", "name": "Achara", "locale": "th-TH", "localeName": "Thai (Thailand)", "language": "Thai", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "th-TH-NiwatNeural", "name": "Niwat", "locale": "th-TH", "localeName": "Thai (Thailand)", "language": "Thai", "gender": "Male", "styles": [], "traits": []},
  {"id": "tr-TR-AhmetNeural", "name": "Ahmet", "locale": "tr-TR", "localeName": "Turkish (Türkiye)", "language": "Turkish", "gender": "Male", "styles": [], "traits": []},
  {"id": "tr-TR-EmelNeural", "name": "Emel", "locale": "tr-TR", "localeName": "Turkish (Türkiye)", "language": "Turkish", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "uk-UA-OstapNeural", "name": "Ostap", "locale": "uk-UA", "localeName": "Ukrainian (Ukraine)", "language": "Ukrainian", "gender": "Male", "styles": [], "traits": []},
  {"id": "uk-UA-PolinaNeural", "name": "Polina", "locale": "uk-UA", "localeName": "Ukrainian (Ukraine)", "language": "Ukrainian", "gender": "Female", "styles": [], "traits": []},
  {"id": "ur-PK-AsadNeural", "name": "Asad", "locale": "ur-PK", "localeName": "Urdu (Pakistan)", "language": "Urdu", "gender": "Male", "styles": [], "traits": []},
  {"id": "ur-PK-UzmaNeural", "name": "Uzma", "locale": "ur-PK", "localeName": "Urdu (Pakistan)", "language": "Urdu", "gender": "Female", "styles": [], "traits": []},
  {"id": "ur-IN-GulNeural", "name": "Gul", "locale": "ur-IN", "localeName": "Urdu (India)", "language": "Urdu", "gender": "Female", "styles": [], "traits": []},
  {"id": "ur-IN-SalmanNeural", "name": "Salman", "locale": "ur-IN", "localeName": "Urdu (India)", "language": "Urdu", "gender": "Male", "styles": [], "traits": []},
  {"id": "vi-VN-HoaiMyNeural", "name": "HoaiMy", "locale": "vi-VN", "localeName": "Vietnamese (Vietnam)", "language": "Vietnamese", "gender": "Female", "styles": [], "traits": []},
  {"id": "vi-VN-NamMinhNeural", "name": "NamMinh", "locale": "vi-VN", "localeName": "Vietnamese (Vietnam)", "language": "Vietnamese", "gender": "Male", "styles": [], "traits": []},
  {"id": "en-AU-NatashaNeural", "name": "Natasha", "locale": "en-AU", "localeName": "English (Australia)", "language": "English", "gender": "Female", "styles": [], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "en-AU-WilliamNeural", "name": "William", "locale": "en-AU", "localeName": "English (Australia)", "language": "English", "gender": "Male", "styles": [], "traits": ["Engaging", "Strong"]},
  {"id": "en-IN-NeerjaNeural", "name": "Neerja", "locale": "en-IN", "localeName": "English (India)", "language": "English", "gender": "Female", "styles": ["newscast"], "traits": []},
  {"id": "en-IN-PrabhatNeural", "name": "Prabhat", "locale": "en-IN", "localeName": "English (India)", "language": "English", "gender": "Male", "styles": [], "traits": []},
  {"id": "en-US-ChristopherNeural", "name": "Christopher", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": [], "traits": ["Deep", "Warm"]},
  {"id": "en-US-NovaTurboMultilingualNeural", "name": "Nova Turbo Multilingual", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": [], "traits": ["Deep", "Resonant"]},
  {"id": "en-US-AriaNeural", "name": "Aria", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": ["narration-professional", "terrified", "whispering", "cheerful"], "traits": ["Crisp", "Bright", "Clear"]},
  {"id": "en-US-JennyNeural", "name": "Jenny", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": ["newscast"], "traits": ["Sincere", "Pleasant", "Approachable"]},
  {"id": "en-US-GuyNeural", "name": "Guy", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": ["newscast", "cheerful"], "traits": ["Light-hearted", "Whimsical", "Friendly"]},
  {"id": "en-US-DavisNeural", "name": "Davis", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": ["whispering"], "traits": ["Soothing", "Calm", "Smooth"]},
  {"id": "en-GB-RyanNeural", "name": "Ryan", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Male", "styles": ["whispering"], "traits": ["Bright", "Engaging"]},
  {"id": "en-US-ElizabethNeural", "name": "Elizabeth", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Female", "styles": [], "traits": ["Authoritative", "Formal", "Serious"]},
  {"id": "en-US-SteffanNeural", "name": "Steffan", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": [], "traits": ["Mature", "Authentic", "Warm"]},
  {"id": "en-US-BrianNeural", "name": "Brian", "locale": "en-US", "localeName": "English (United States)", "language": "English", "gender": "Male", "styles": [], "traits": ["Sincere", "Calm", "Approachable"]},
  {"id": "en-GB-ThomasNeural", "name": "Thomas", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Male", "styles": [], "traits": []},
  {"id": "en-GB-OliverNeural", "name": "Oliver", "locale": "en-GB", "localeName": "English (United Kingdom)", "language": "English", "gender": "Male", "styles": [], "traits": []},
];

export const VOICE_BY_ID = new Map(VOICE_CATALOG.map((voice) => [voice.id, voice]));

export function voiceLabel(voice: CatalogVoice) {
  return `${voice.name} · ${voice.localeName} · ${voice.gender}`;
}
