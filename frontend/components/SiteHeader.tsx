"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { LogoMark } from "./LogoMark";

const links = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Studio" },
  { href: "/jobs", label: "Jobs" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("lumen-theme");
    const next = saved === "light" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("lumen-theme", next);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-pearl/10 bg-void/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-pearl/15 bg-void-panel text-pearl transition group-hover:border-gold/45 group-hover:shadow-glow">
            <LogoMark size={24} className="text-pearl" />
          </span>
          <span className="font-display text-sm font-semibold tracking-[0.2em] text-pearl uppercase">
            Lumen Dub
          </span>
        </Link>

        <div className="hidden items-center gap-2 rounded-lg border border-pearl/10 bg-void-panel px-3 py-1.5 md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          <span className="text-[11px] font-medium tracking-wide text-pearl-mute">
            On-device
          </span>
        </div>

        <div className="flex items-center gap-1">
          <nav className="flex items-center gap-1" aria-label="Primary">
            {links.map((l) => {
              const active =
                pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-lg px-3 py-2 text-xs font-medium tracking-wide uppercase transition ${
                    active
                      ? "border-b border-gold text-pearl"
                      : "text-pearl-mute hover:bg-pearl/5 hover:text-pearl"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className="btn-ghost ml-2 !px-2.5 !py-2"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
