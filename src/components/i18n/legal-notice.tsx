import { LOCALE_NAMES, LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";

const NOTICES: Record<Locale, { title: string; body: string; link: string }> = {
  ar: { title: "السياسة القانونية باللغة الإنجليزية", body: "تظل النسخة الإنجليزية من هذه السياسة هي النسخة المعتمدة. لا توجد ترجمة معتمدة لهذه الصفحة.", link: "قراءة النسخة الإنجليزية الأصلية" },
  de: { title: "Rechtlicher Text auf Englisch", body: "Die englische Fassung dieser Richtlinie bleibt die maßgebliche Fassung. Für diese Seite liegt keine freigegebene Übersetzung vor.", link: "Englisches Original lesen" },
  es: { title: "Texto legal en inglés", body: "La versión en inglés de esta política sigue siendo la versión vigente. No hay una traducción aprobada de esta página.", link: "Leer el original en inglés" },
  fr: { title: "Texte juridique en anglais", body: "La version anglaise de cette politique reste la version de référence. Aucune traduction approuvée de cette page n’est disponible.", link: "Lire la version originale en anglais" },
  hi: { title: "कानूनी नीति अंग्रेज़ी में", body: "इस नीति का अंग्रेज़ी संस्करण ही मान्य संस्करण है। इस पृष्ठ का कोई स्वीकृत अनुवाद उपलब्ध नहीं है।", link: "अंग्रेज़ी मूल पाठ पढ़ें" },
  id: { title: "Kebijakan hukum dalam bahasa Inggris", body: "Versi bahasa Inggris dari kebijakan ini tetap menjadi versi yang berlaku. Belum ada terjemahan yang disetujui untuk halaman ini.", link: "Baca versi asli bahasa Inggris" },
  it: { title: "Testo legale in inglese", body: "La versione inglese di questa informativa resta quella di riferimento. Non è disponibile una traduzione approvata di questa pagina.", link: "Leggi l’originale in inglese" },
  ja: { title: "英語の法的文書", body: "このポリシーは英語版が正式な内容です。このページの承認済み翻訳はありません。", link: "英語の原文を読む" },
  ko: { title: "영어 법적 고지", body: "이 정책은 영어 원문이 기준입니다. 이 페이지의 승인된 번역은 없습니다.", link: "영어 원문 읽기" },
  nl: { title: "Juridische tekst in het Engels", body: "De Engelse versie van dit beleid blijft de geldende versie. Er is geen goedgekeurde vertaling van deze pagina.", link: "Lees het Engelse origineel" },
  "pt-br": { title: "Texto jurídico em inglês", body: "A versão em inglês desta política continua sendo a versão oficial. Não há uma tradução aprovada desta página.", link: "Ler o original em inglês" },
  ru: { title: "Юридический текст на английском языке", body: "Английская версия этого документа остаётся основной. Утверждённого перевода этой страницы нет.", link: "Читать оригинал на английском языке" },
  th: { title: "เอกสารทางกฎหมายภาษาอังกฤษ", body: "นโยบายฉบับภาษาอังกฤษยังคงเป็นฉบับที่ใช้อ้างอิง หน้านี้ยังไม่มีคำแปลที่ได้รับอนุมัติ", link: "อ่านต้นฉบับภาษาอังกฤษ" },
  tr: { title: "İngilizce yasal metin", body: "Bu politikanın İngilizce sürümü geçerli sürüm olmaya devam eder. Bu sayfanın onaylanmış bir çevirisi yoktur.", link: "İngilizce aslını okuyun" },
  vi: { title: "Văn bản pháp lý bằng tiếng Anh", body: "Bản tiếng Anh của chính sách này vẫn là bản có hiệu lực. Trang này chưa có bản dịch được phê duyệt.", link: "Đọc bản gốc tiếng Anh" },
  "zh-cn": { title: "英文法律条款", body: "本政策以英文版本为准。本页面尚无经过批准的翻译。", link: "阅读英文原文" },
  "zh-tw": { title: "英文法律條款", body: "本政策以英文版本為準。本頁面尚無經過核准的翻譯。", link: "閱讀英文原文" },
};

export default function LegalNotice({ locale, path, title }: { locale: Locale; path: string; title: string }) {
  const notice = NOTICES[locale];
  return (
    <main lang={LOCALE_TAGS[locale]} dir={locale === "ar" ? "rtl" : "ltr"} style={{ maxWidth: 760, margin: "0 auto", padding: "48px 20px", lineHeight: 1.7 }}>
      <h1>{notice.title}</h1>
      <p>{title}</p>
      <p>{notice.body}</p>
      <p>
        <a href={path} hrefLang="en" lang="en">{notice.link} ({LOCALE_NAMES.en})</a>
      </p>
    </main>
  );
}
