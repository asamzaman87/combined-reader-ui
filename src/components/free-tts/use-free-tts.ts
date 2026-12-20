"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackTool } from "@/app/analytics";
import type { BrowserVoice } from "./types";

function loadBrowserVoices(): BrowserVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return [];
  }

  return window.speechSynthesis
    .getVoices()
    .sort((a, b) => Number(b.default) - Number(a.default) || a.lang.localeCompare(b.lang))
    .map((voice) => ({
      id: voice.voiceURI,
      name: voice.name + (voice.localService ? " · Device" : " · Online"),
      lang: voice.lang,
    }));
}

export function useFreeTts() {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const [loading, setLoading] = useState(true);
  const [browserVoices, setBrowserVoices] = useState<BrowserVoice[]>([]);
  const [browserVoiceId, setBrowserVoiceId] = useState("");
  const [rate, setRate] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const syncVoices = () => {
      const voices = loadBrowserVoices();
      setBrowserVoices(voices);
      if (voices.length) setLoading(false);
      setBrowserVoiceId(current => voices.some(v => v.id === current) ? current : voices[0]?.id || "");
    };

    syncVoices();
    const timeout = window.setTimeout(() => {
      syncVoices();
      setLoading(false);
    }, 2500);
    window.speechSynthesis?.addEventListener("voiceschanged", syncVoices);
    return () => {
      clearTimeout(timeout);
      if (active.current) {
        active.current = null;
        window.speechSynthesis?.cancel();
      }
      window.speechSynthesis?.removeEventListener("voiceschanged", syncVoices);
    };
  }, []);

  const stop = useCallback(() => {
    active.current = null;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      setError(null);
      if (!text.trim() || typeof window === "undefined") {
        return;
      }

      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        trackTool({ name: "tool_error", reason: "unsupported" });
        setError("Text-to-speech is not supported in this browser.");
        return;
      }

      stop();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = window.speechSynthesis
        .getVoices()
        .find((item) => item.voiceURI === browserVoiceId);
      if (voice) {
        utterance.voice = voice;
      }
      utterance.rate = rate;
      active.current = utterance;
      utterance.onstart = () => {
        if (active.current !== utterance) return;
        setIsSpeaking(true);
        trackTool({ name: "tool_play_success" });
      };
      utterance.onend = () => {
        if (active.current !== utterance) return;
        active.current = null;
        setIsSpeaking(false);
      };
      const fail = () => {
        if (active.current !== utterance) return;
        active.current = null;
        setIsSpeaking(false);
        setError("Playback failed. Try a device voice, check your audio output or use a shorter passage.");
        trackTool({ name: "tool_error", reason: "playback" });
      };
      utterance.onerror = fail;
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        fail();
      }
    },
    [browserVoiceId, rate, stop],
  );

  return {
    loading,
    browserVoices,
    browserVoiceId,
    setBrowserVoiceId,
    rate,
    setRate,
    isSpeaking,
    error,
    speak,
    stop,
  };
}
