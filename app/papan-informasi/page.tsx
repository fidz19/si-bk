"use client";

import { useEffect, useState } from "react";

type InfoItem = {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  cta_label: string;
  cta_url: string;
  poster_url: string;
  sort_order: number;
  created_at?: string;
};

export default function Papan() {
  const [infos, setInfos] = useState<InfoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<InfoItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/infos", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Gagal memuat informasi.");
        return r.json();
      })
      .then((data) => {
        if (active && Array.isArray(data)) setInfos(data);
      })
      .catch(() => {
        if (active) setError("Belum dapat memuat papan informasi saat ini.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <>
      <div className="page-title">
        <h1>Papan Informasi</h1>
        <p>
          Tempat melihat pengumuman, informasi seleksi, dan kegiatan peserta
          didik.
        </p>
      </div>

      {loading && (
        <div className="card">
          <p>Memuat papan informasi...</p>
        </div>
      )}

      {!loading && error && <div className="notice">{error}</div>}

      {!loading && !error && !infos.length && (
        <div className="card">
          <p>Belum ada informasi yang ditayangkan saat ini.</p>
        </div>
      )}

      {!loading && infos.length > 0 && (
        <div className="poster-grid">
          {infos.map((item) => (
            <article className="poster" key={item.id}>
              {item.poster_url ? (
                <>
                  <button
                    type="button"
                    className="poster-media"
                    onClick={() => setSelected(item)}
                    aria-label={`Lihat selengkapnya ${item.title}`}
                  >
                    <img alt={`Poster ${item.title}`} src={item.poster_url} />
                    <span className="poster-zoom-hint">Lihat Poster ↗</span>
                  </button>
                  <div className="poster-head-inline">
                    <span>{item.tag}</span>
                    <h3>{item.title}</h3>
                    {item.subtitle && <p>{item.subtitle}</p>}
                  </div>
                </>
              ) : (
                <div className="poster-top">
                  <span>{item.tag}</span>
                  <h3>{item.title}</h3>
                  {item.subtitle && <p>{item.subtitle}</p>}
                </div>
              )}

              <div className="poster-body">
                <p className="poster-desc-clamp">{item.description}</p>
                <div className="poster-card-actions">
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setSelected(item)}
                  >
                    Lihat selengkapnya →
                  </button>
                  {item.cta_url && (
                    <a
                      className="btn"
                      href={item.cta_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.cta_label || "Buka Tautan"} ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="poster-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail ${selected.title}`}
          onClick={() => setSelected(null)}
        >
          <div
            className="poster-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="poster-modal-bar">
              <div className="poster-detail-meta" style={{ marginBottom: 0 }}>
                <span className="badge">{selected.tag}</span>
                {selected.created_at && (
                  <small className="hint" style={{ margin: 0 }}>
                    {new Date(selected.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </small>
                )}
              </div>
              <button
                type="button"
                className="btn ghost"
                onClick={() => setSelected(null)}
              >
                Tutup ✕
              </button>
            </div>

            <h2 className="poster-detail-title">{selected.title}</h2>
            {selected.subtitle && (
              <p className="poster-detail-subtitle">{selected.subtitle}</p>
            )}

            {selected.poster_url && (
              <img
                alt={`Poster ${selected.title}`}
                src={selected.poster_url}
              />
            )}

            <p className="poster-detail-desc">{selected.description}</p>

            <div className="poster-detail-actions">
              {selected.cta_url && (
                <a
                  className="btn"
                  href={selected.cta_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {selected.cta_label || "Buka Tautan"} ↗
                </a>
              )}
              {selected.poster_url && (
                <a
                  className="btn ghost"
                  href={selected.poster_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buka Poster Ukuran Penuh ↗
                </a>
              )}
              <button
                type="button"
                className="btn ghost"
                onClick={() => setSelected(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
