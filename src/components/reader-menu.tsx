"use client";

import { Box, Button, Container, Stack } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Group = { label: string; links: { href: string; label: string }[] };

export default function ReaderMenu({ groups, brand, extras = [] }: {
  groups: Group[];
  brand: string;
  extras?: Group["links"];
}) {
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  function close() {
    setExpanded(false);
    root.current?.querySelectorAll("details[open]").forEach(el => el.removeAttribute("open"));
  }

  useEffect(close, [path]);
  useEffect(() => {
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  return (
    <Box component="header" ref={root} sx={{ bgcolor: "background.default", borderBottom: 1, borderColor: "divider" }}
      onKeyDown={e => {
        if (e.key !== "Escape") return;
        const active = root.current?.querySelector<HTMLDetailsElement>("details[open]");
        if (active) {
          active.open = false;
          active.querySelector("summary")?.focus();
        } else if (expanded) {
          close();
          toggle.current?.focus();
        }
      }}
      onClick={e => { if ((e.target as Element).closest("a")) close(); }}
    >
      <Container maxWidth="lg" sx={{
        display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
        minHeight: { xs: 58, lg: 68 }, py: 1, gap: 1,
        "& a": { color: "text.primary", textDecoration: "none" },
        "& a:hover": { textDecoration: "underline" },
      }}>
        <Box component={Link} href="/" sx={{ fontSize: { xs: "0.96rem", sm: "1.2rem" }, fontWeight: 700, flex: "1 1 0" }}>{brand}</Box>
        <Button ref={toggle} variant="outlined" color="inherit" aria-expanded={expanded} aria-controls="reader-links"
          sx={{ display: { lg: "none" }, textTransform: "none" }}
          onClick={() => expanded ? close() : setExpanded(true)}>
          {expanded ? "Close" : "Menu"}
        </Button>
        <Stack component="nav" id="reader-links" aria-label="Primary" direction={{ xs: "column", lg: "row" }}
          sx={{ display: { xs: expanded ? "flex" : "none", lg: "flex" }, width: { xs: "100%", lg: "auto" }, gap: { xs: 0, lg: 2.5 }, fontWeight: 500,
            "& summary, & > a": { py: 1.25, cursor: "pointer" },
            "& details[open] > summary": { fontWeight: 700 },
          }}>
          {groups.map(group => (
            <Box key={group.label} component="details" sx={{ position: "relative" }}
              onToggle={event => {
                const current = event.currentTarget;
                if (current.open) root.current?.querySelectorAll("details[open]").forEach(el => {
                  if (el !== current) el.removeAttribute("open");
                });
              }}>
              <summary>{group.label}</summary>
              <Box component="ul" sx={{
                position: { xs: "static", lg: "absolute" }, insetInlineEnd: 0, zIndex: 30,
                border: 1, borderColor: "divider", bgcolor: "background.paper",
                borderRadius: 2, boxShadow: { lg: 4 }, listStyle: "none", p: 1,
                width: { lg: 295 }, maxHeight: "65dvh", overflowY: "auto",
                "& a": { display: "block", p: 1, borderRadius: 1, fontSize: "0.9rem" },
                "& a:hover, & a:focus-visible": { bgcolor: "action.hover" },
              }}>
                {group.links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
              </Box>
            </Box>
          ))}
          {extras.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </Stack>
      </Container>
    </Box>
  );
}
