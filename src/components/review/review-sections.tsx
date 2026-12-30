import Link from "next/link";
import Image from "next/image";
import { Box, Stack, Typography } from "@mui/material";
import { prepareLocale } from "@/lib/i18n/translate";

export type ReviewBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "pre"; text: string; dir?: "ltr" | "rtl"; lang?: string }
  | { type: "image"; src: string; alt: string; caption: string; width: number; height: number }
  | { type: "table"; caption: string; headers: string[]; rows: string[][] }
  | { type: "links"; items: { href: string; label: string }[] }
  | { type: "audio"; src: string; label: string; downloadName?: string };

export type ReviewSection = {
  title: string;
  id?: string;
  blocks: ReviewBlock[];
};

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Splits **bold** text into <strong> elements. */
function bold(text: string, offset: number): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((chunk, index) => {
    const match = /^\*\*([^*]+)\*\*$/.exec(chunk);
    return match ? <strong key={`${offset}-${index}`}>{match[1]}</strong> : chunk;
  });
}

function Inline({ text }: { text: string }) {
  // Dictionary keys contain the raw ** markers and the translations omit them,
  // so other languages must receive the unsplit text.
  const english = prepareLocale() === "en";
  const plain = (value: string, offset: number) => (english ? bold(value, offset) : [value]);
  const parts: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  LINK.lastIndex = 0;
  while ((match = LINK.exec(text))) {
    if (match.index > last) parts.push(...plain(text.slice(last, match.index), last));
    const href = match[2];
    parts.push(
      /^https?:/.test(href) ? (
        <a key={`${match.index}-${href}`} href={href} rel="noopener noreferrer">{match[1]}</a>
      ) : href.startsWith("/") && !href.startsWith("//") ? (
        <Link key={`${match.index}-${href}`} href={href}>{match[1]}</Link>
      ) : (
        <a key={`${match.index}-${href}`} href={href} download>{match[1]}</a>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(...plain(text.slice(last), last));
  return <>{parts}</>;
}

function Block({ block }: { block: ReviewBlock }) {
  switch (block.type) {
    case "p":
      return <Typography><Inline text={block.text} /></Typography>;
    case "list":
      return (
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {block.items.map((item) => <li key={item}><Inline text={item} /></li>)}
        </Box>
      );
    case "steps":
      return (
        <Box component="ol" sx={{ m: 0, pl: 3 }}>
          {block.items.map((item) => <li key={item}><Inline text={item} /></li>)}
        </Box>
      );
    case "pre":
      return (
        <Box
          component="pre"
          dir={block.dir || "ltr"}
          lang={block.lang}
          sx={{ m: 0, p: 2, bgcolor: "action.hover", borderRadius: 1, whiteSpace: "pre-wrap", overflowX: "auto", fontFamily: "inherit", unicodeBidi: "plaintext" }}
        >
          {block.text}
        </Box>
      );
    case "image":
      return (
        <Box component="figure" sx={{ m: 0, maxWidth: 720 }}>
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(max-width: 760px) 100vw, 720px"
            loading="lazy"
            style={{ width: "100%", height: "auto", borderRadius: 8, border: "1px solid #ddd" }}
          />
          <Typography component="figcaption" variant="caption" color="text.secondary">{block.caption}</Typography>
        </Box>
      );
    case "table":
      return (
        <Box sx={{ overflowX: "auto" }}>
          <Box component="table" aria-label={block.caption} sx={{ width: "100%", minWidth: 480, borderCollapse: "collapse", "& th, & td": { border: 1, borderColor: "divider", p: 1, textAlign: "left", verticalAlign: "top", fontSize: "0.9rem" } }}>
            <thead>
              <tr>{block.headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")}>
                  {row.map((cell, index) => index === 0
                    ? <Box component="th" scope="row" key={index} sx={{ fontWeight: 600 }}><Inline text={cell} /></Box>
                    : <td key={index}><Inline text={cell} /></td>)}
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>
      );
    case "links":
      return (
        <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 3 }}>
          {block.items.map((item) => (
            <li key={item.href + item.label}>
              {/^https?:/.test(item.href) ? <a href={item.href}>{item.label}</a> : <Link href={item.href}>{item.label}</Link>}
            </li>
          ))}
        </Stack>
      );
    case "audio":
      return (
        <Box>
          <Typography variant="body2">{block.label}</Typography>
          <audio controls preload="none" src={block.src} aria-label={block.label} style={{ width: "100%", maxWidth: 520 }} />
          <Typography variant="body2">
            <a href={block.src} download={block.downloadName || block.src.split("/").pop()}>Download {block.downloadName || block.src.split("/").pop()}</a>
          </Typography>
        </Box>
      );
  }
}

export default function ReviewSections({ sections }: { sections: ReviewSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <Box component="section" key={section.title} id={section.id} sx={{ scrollMarginTop: 24 }}>
          <Typography component="h2" variant="h5" gutterBottom>{section.title}</Typography>
          <Stack spacing={1.5}>
            {section.blocks.map((block, index) => <Block key={index} block={block} />)}
          </Stack>
        </Box>
      ))}
    </>
  );
}
