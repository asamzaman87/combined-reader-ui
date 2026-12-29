"use client";

import { useEffect, useState } from "react";
import { VOICE_BY_ID, VOICE_CATALOG, type CatalogVoice } from "@/lib/server-voice/voice-catalog";
import { speechVoiceUpdate, type LiveVoice, type VoiceUpdate } from "@/lib/speech-client";

const DEFAULT_VOICE = VOICE_CATALOG[0].id;

const prefix = (locale: string) => locale.split("-")[0].toLowerCase();
const byLocale = new Map<string, string>();
const byPrefix = new Map<string, string>();
for (const voice of VOICE_CATALOG) {
  if (!byLocale.has(voice.locale)) byLocale.set(voice.locale, voice.language);
  const key = prefix(voice.locale);
  if (!byPrefix.has(key)) byPrefix.set(key, voice.language);
}

function readableLocale(voice: LiveVoice) {
  if (voice.localeName && !voice.localeName.includes(voice.locale)) return voice.localeName;
  try {
    const region = new Intl.Locale(voice.locale).region;
    const language = new Intl.DisplayNames("en", { type: "language" }).of(voice.locale.split("-")[0]);
    if (language && language !== voice.locale) {
      return region ? `${language} (${new Intl.DisplayNames("en", { type: "region" }).of(region)})` : language;
    }
  } catch {
    /* Keep the value sent by the speech service. */
  }
  return voice.localeName || voice.locale;
}

function toCatalogVoice(voice: LiveVoice): CatalogVoice {
  const localeName = readableLocale(voice);
  const language = byLocale.get(voice.locale) || byPrefix.get(prefix(voice.locale)) || localeName.split("(")[0].trim() || localeName;
  return {
    id: voice.id,
    name: voice.name || voice.id,
    locale: voice.locale,
    localeName,
    language,
    gender: String(voice.gender).toLowerCase() === "male" ? "Male" : "Female",
    styles: Array.isArray(voice.styles) ? voice.styles : [],
    traits: Array.isArray(voice.traits) ? voice.traits : [],
  };
}

export function applyVoiceUpdate(update: VoiceUpdate | null): CatalogVoice[] {
  if (!update || !Array.isArray(update.added) || !Array.isArray(update.removed)) return VOICE_CATALOG;
  if (!update.added.length && !update.removed.length) return VOICE_CATALOG;
  const removed = new Set(update.removed);
  removed.delete(DEFAULT_VOICE);
  const seen = new Set<string>();
  const voices = VOICE_CATALOG.filter((voice) => {
    if (removed.has(voice.id) || seen.has(voice.id)) return false;
    seen.add(voice.id);
    return true;
  });
  for (const voice of update.added) {
    if (!voice || typeof voice.id !== "string" || typeof voice.locale !== "string") continue;
    if (seen.has(voice.id) || VOICE_BY_ID.has(voice.id) || removed.has(voice.id)) continue;
    seen.add(voice.id);
    voices.push(toCatalogVoice(voice));
  }
  return voices;
}

let catalogPromise: Promise<CatalogVoice[]> | null = null;

function loadVoiceCatalog() {
  catalogPromise ??= speechVoiceUpdate().then(applyVoiceUpdate, () => VOICE_CATALOG);
  return catalogPromise;
}

/** The voice catalog, updated after mount with voices added or retired by the speech service. */
export function useVoiceCatalog(): readonly CatalogVoice[] {
  const [voices, setVoices] = useState<readonly CatalogVoice[]>(VOICE_CATALOG);
  useEffect(() => {
    let active = true;
    void loadVoiceCatalog().then((next) => {
      if (active) setVoices(next);
    });
    return () => {
      active = false;
    };
  }, []);
  return voices;
}
