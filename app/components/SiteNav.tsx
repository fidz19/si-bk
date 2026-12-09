"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Beranda", match: (p: string) => p === "/" },
  {
    href: "/profil-rumah-bk",
    label: "Profil Rumah BK",
    match: (p: string) => p.startsWith("/profil-rumah-bk"),
  },
  {
    href: "/ruang-curhat",
    label: "Ruang Curhat",
    match: (p: string) =>
      p === "/ruang-curhat" || p === "/janji-konseling" || p === "/lapor-cepat",
  },
  {
    href: "/zona-inspirasi",
    label: "Zona Inspirasi",
    match: (p: string) => p === "/zona-inspirasi",
  },
  {
    href: "/papan-informasi",
    label: "Papan Informasi",
    match: (p: string) => p === "/papan-informasi",
  },
  {
    href: "/menfess",
    label: "Menfess",
    match: (p: string) => p === "/menfess",
  },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
          <header className="site-header">
        <div className="nav-wrap">
          <Link
            className="brand"
            href="/"
            onClick={() => setMenuOpen(false)}
          >
            <img alt="Logo SIBK" src="/images/logo-sibk.png" />
            <span>
              SIBK
              <small>SISTEM INFORMASI BK</small>
            </span>
          </Link>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰ Menu
          </button>
          <nav
            id="site-nav"
            className={`site-nav${menuOpen ? " open" : ""}`}
            aria-label="Navigasi utama"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={item.match(pathname) ? "active" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
