"use client";

import * as React from "react";
import {
  CssBaseline,
  GlobalStyles,
  Divider,
  ThemeProvider as MuiThemeProvider,
  createTheme,
} from "@mui/material";
import { getLandingPageTheme } from "./theme-config";
import { useThemeContext } from "@/components/context/theme-context";
import Footer from "@/app/(landing-page)/_components/footer/footer";
import PartnerLinks from "@/components/gap/partner-links";

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const { mode } = useThemeContext();
  const LPtheme = createTheme(getLandingPageTheme(mode));

  return (
    <MuiThemeProvider theme={LPtheme}>
      <CssBaseline />
      <GlobalStyles styles={{
        ":where(a[href])": { color: mode === "dark" ? "#93ccff" : "#115b99", textUnderlineOffset: "0.18em" },
        ":where(a[href]):focus-visible, summary:focus-visible": { outline: "2px solid currentColor", outlineOffset: 3 },
        "body": { overflowWrap: "anywhere" },
        "h1, h2, h3": { textWrap: "balance" },
        "audio": { maxWidth: "100%" },
        // Tables scroll inside their wrappers, so keep words intact instead of splitting them.
        "table": { overflowWrap: "break-word" },
        ".MuiGrid-item, .MuiStack-root > :not(.MuiFormControl-root)": { minWidth: 0 },
        ".MuiButton-root": { maxWidth: "100%", overflowWrap: "anywhere" },
        ".MuiTypography-body2": { fontWeight: 500, lineHeight: 1.6 },
        ".MuiTypography-h4": { lineHeight: 1.25, fontSize: "clamp(1.5rem, 3vw, 2.1rem)" },
        "summary": { cursor: "pointer" },
        "@media (max-width: 600px)": {
          "h1.MuiTypography-root": { fontSize: "clamp(1.65rem, 7.6vw, 2.2rem)", lineHeight: 1.18 },
          "h2.MuiTypography-root": { fontSize: "1.45rem", lineHeight: 1.3 },
          ".MuiTypography-subtitle1": { fontSize: "1.1rem", lineHeight: 1.45 },
        },
      }} />
      {children}
      <PartnerLinks />
      <Divider sx={{ borderBottomWidth: 2 }} />
      <Footer />
    </MuiThemeProvider>
  );
}
