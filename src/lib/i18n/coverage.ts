import pages from "@/data/i18n/editions.json";

export function isEdition(locale: string): locale is keyof typeof pages {
  return Object.prototype.hasOwnProperty.call(pages,locale);
}

export function hasEdition(locale:string, path:string) {
  if(!isEdition(locale)) return true;
  if(["/","/help","/install","/languages"].includes(path)||path.startsWith("/language/")) return true;
  if(path==="/blog") return Object.keys(pages[locale]).some(p=>p.startsWith("/blog/"));
  return Object.prototype.hasOwnProperty.call(pages[locale],path);
}
