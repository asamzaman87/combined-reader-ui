"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { stopSampleVoice } from "@/app/(landing-page)/_components/sample-voice-player";

export default function StopAudioOnNavigation() {
  const pathname = usePathname();

  useEffect(() => {
    return () => {
      stopSampleVoice();
      window.speechSynthesis?.cancel();
      document.querySelectorAll("audio").forEach((audio) => audio.pause());
    };
  }, [pathname]);

  useEffect(() => {
    const onPlay = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLAudioElement)) return;
      stopSampleVoice();
      document.querySelectorAll("audio").forEach((audio) => {
        if (audio !== target && !audio.paused) audio.pause();
      });
    };
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);

  return null;
}
