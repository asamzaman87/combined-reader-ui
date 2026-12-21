import type { Dictionary } from "./translate-core";
import { loadDictionary } from "./translate-server";

/**
 * The browser receives the dictionary for the current interface locale only.
 * Interactive controls can render messages that are absent from the initial HTML,
 * so the locale dictionary includes those messages as well.
 */
export function dictionaryForPage(locale: string, _route: string): Dictionary | null {
  return loadDictionary(locale);
}
