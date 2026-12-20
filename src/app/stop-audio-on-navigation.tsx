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

  return null;
}
