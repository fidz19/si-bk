"use client";

import { useEffect, useState } from "react";

type VideoItem = {
  id: string;
  category: "Belajar" | "Pribadi" | "Karier" | "Sosial";
  title: string;
  youtube_id: string;
  youtube_url: string;
  sort_order: number;
};

const CATEGORY_META: {
  key: VideoItem["category"];
  title: string;
  subtitle: string;
}[] = [
  {
    key: "Belajar",
    title: "📚 Bidang Belajar",
    subtitle: "Video untuk mendukung kebiasaan dan semangat belajar.",
  },
  {
    key: "Pribadi",
    title: "🌱 Bidang Pribadi",
    subtitle: "Video untuk mengenal dan mengembangkan diri.",
  },
  {
    key: "Karier",
    title: "🧭 Bidang Karier",
    subtitle: "Video untuk mengenali potensi dan merencanakan masa depan.",
  },
  {
    key: "Sosial",
    title: "🤝 Bidang Sosial",
    subtitle: "Video untuk membangun hubungan dan interaksi yang sehat.",
  },
];

export default function Inspirasi() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/videos", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Gagal memuat video.");
        return r.json();
      })
      .then((data) => {
        if (active && Array.isArray(data)) setVideos(data);
      })
      .catch(() => {
        if (active) setError("Belum dapat memuat daftar video saat ini.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sections = CATEGORY_META.map((meta) => ({
    ...meta,
    items: videos.filter((v) => v.category === meta.key),
  })).filter((s) => s.items.length > 0);

  return (
    <>
      <div className="page-title">
        <h1>Zona Inspirasi</h1>
        <p>Kumpulan video YouTube berdasarkan empat bidang layanan BK.</p>
      </div>

      {loading && (
        <div className="card">
          <p>Memuat video inspirasi...</p>
        </div>
      )}

      {!loading && error && (
        <div className="notice">{error}</div>
      )}

      {!loading && !error && !sections.length && (
        <div className="card">
          <p>Belum ada video yang ditayangkan. Silakan cek kembali nanti.</p>
        </div>
      )}

      {sections.map((section) => (
        <section key={section.key}>
          <div className="head">
            <h2>{section.title}</h2>
            <p>{section.subtitle}</p>
          </div>
          <div className="video-grid">
            {section.items.map((video) => (
              <article className="video" key={video.id}>
                <iframe
                  allowFullScreen
                  loading="lazy"
                  src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}`}
                  title={video.title}
                />
                <h3>{video.title}</h3>
                <a
                  href={video.youtube_url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Buka video di YouTube ↗
                </a>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
