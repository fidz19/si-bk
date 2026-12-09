"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

type SubmissionItem = {
  id: string;
  type: string;
  name: string;
  class_name: string;
  topic: string;
  message: string;
  status: string;
  created_at: string;
};

type VideoItem = {
  id: string;
  category: "Belajar" | "Pribadi" | "Karier" | "Sosial";
  title: string;
  youtube_id: string;
  youtube_url: string;
  sort_order: number;
};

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
};

type AdminTab = "kiriman" | "video" | "informasi" | "pengaturan";

const EMPTY_VIDEO = {
  id: "",
  category: "Belajar" as VideoItem["category"],
  title: "",
  youtube_url: "",
  sort_order: 0,
};

const EMPTY_INFO = {
  id: "",
  tag: "INFORMASI PENDIDIKAN",
  title: "",
  subtitle: "",
  description: "",
  cta_label: "Lihat Informasi",
  cta_url: "",
  poster_url: "",
  sort_order: 0,
};

export default function Admin() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("kiriman");

  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [infos, setInfos] = useState<InfoItem[]>([]);

  const [videoForm, setVideoForm] = useState(EMPTY_VIDEO);
  const [infoForm, setInfoForm] = useState(EMPTY_INFO);
  const [waNumber, setWaNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function loadAll(activeToken = token) {
    setLoading(true);
    setError("");
    const headers = { Authorization: `Bearer ${activeToken}` };

    const [subRes, vidRes, infoRes, setRes] = await Promise.all([
      fetch("/api/admin/submissions", { headers, cache: "no-store" }).catch(
        () => null
      ),
      fetch("/api/admin/videos", { headers, cache: "no-store" }).catch(
        () => null
      ),
      fetch("/api/admin/infos", { headers, cache: "no-store" }).catch(
        () => null
      ),
      fetch("/api/admin/settings", { headers, cache: "no-store" }).catch(
        () => null
      ),
    ]);

    setLoading(false);

    if (!subRes || !subRes.ok) {
      setError("Tidak dapat memuat data admin. Pastikan akun sesuai ADMIN_EMAIL.");
      return;
    }

    setItems(await subRes.json());
    if (vidRes && vidRes.ok) {
      setVideos(await vidRes.json());
    }
    if (infoRes && infoRes.ok) {
      setInfos(await infoRes.json());
    }
    if (setRes && setRes.ok) {
      const s = await setRes.json();
      setWaNumber(typeof s?.bk_whatsapp === "string" ? s.bk_whatsapp : "");
    }
  }

  async function login(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon || anon.startsWith("your-")) {
      setError("Konfigurasi Supabase belum lengkap.");
      return;
    }

    setLoading(true);
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: anon, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).catch(() => null);

    if (!res) {
      setLoading(false);
      setError("Gagal terhubung ke server autentikasi.");
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError("Email atau kata sandi Supabase tidak valid.");
      return;
    }

    setToken(data.access_token);
    await loadAll(data.access_token);
  }

  // --- Kiriman handlers ---
  async function updateStatus(id: string, status: string) {
    setError("");
    const res = await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, status }),
    }).catch(() => null);

    if (res && res.ok) await loadAll();
    else setError("Gagal memperbarui status.");
  }

  async function removeSubmission(id: string) {
    if (!confirm("Hapus kiriman ini?")) return;
    setError("");
    const res = await fetch("/api/admin/submissions", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    }).catch(() => null);

    if (res && res.ok) await loadAll();
    else setError("Gagal menghapus kiriman.");
  }

  function exportCsv() {
    if (!items.length) {
      alert("Belum ada data untuk diunduh.");
      return;
    }
    const rows = [
      ["Jenis", "Tanggal", "Nama", "Kelas", "Topik", "Pesan", "Status"],
      ...items.map((x) => [
        x.type,
        new Date(x.created_at).toLocaleString("id-ID"),
        x.name,
        x.class_name,
        x.topic,
        x.message,
        x.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" })
    );
    a.download = "rekap-SIBK.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // --- Video Zona Inspirasi CRUD ---
  async function saveVideo(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");

    const isEdit = Boolean(videoForm.id);
    const res = await fetch("/api/admin/videos", {
      method: isEdit ? "PATCH" : "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(videoForm),
    }).catch(() => null);

    setSaving(false);

    if (!res || !res.ok) {
      const data = await res?.json().catch(() => null);
      setError(data?.error || "Gagal menyimpan video.");
      return;
    }

    setFeedback(
      isEdit ? "Video berhasil diperbarui." : "Video baru berhasil ditambahkan."
    );
    setVideoForm(EMPTY_VIDEO);
    await loadAll();
  }

  async function deleteVideo(id: string) {
    if (!confirm("Hapus video ini dari Zona Inspirasi?")) return;
    setError("");
    setFeedback("");
    const res = await fetch("/api/admin/videos", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    }).catch(() => null);

    if (res && res.ok) {
      if (videoForm.id === id) setVideoForm(EMPTY_VIDEO);
      setFeedback("Video berhasil dihapus.");
      await loadAll();
    } else {
      setError("Gagal menghapus video.");
    }
  }

  // --- Papan Informasi CRUD + Upload Poster ---
  async function handlePosterUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setFeedback("");

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }).catch(() => null);

    setUploading(false);

    if (!res || !res.ok) {
      const data = await res?.json().catch(() => null);
      setError(data?.error || "Gagal mengunggah poster.");
      return;
    }

    const data = await res.json();
    setInfoForm((prev) => ({ ...prev, poster_url: data.url }));
    setFeedback("Poster berhasil diunggah.");
    e.target.value = "";
  }

  async function saveInfo(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");

    const isEdit = Boolean(infoForm.id);
    const res = await fetch("/api/admin/infos", {
      method: isEdit ? "PATCH" : "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(infoForm),
    }).catch(() => null);

    setSaving(false);

    if (!res || !res.ok) {
      const data = await res?.json().catch(() => null);
      setError(data?.error || "Gagal menyimpan informasi.");
      return;
    }

    setFeedback(
      isEdit
        ? "Informasi berhasil diperbarui."
        : "Informasi baru berhasil ditambahkan."
    );
    setInfoForm(EMPTY_INFO);
    await loadAll();
  }

  async function deleteInfo(id: string) {
    if (!confirm("Hapus informasi ini dari Papan Informasi?")) return;
    setError("");
    setFeedback("");
    const res = await fetch("/api/admin/infos", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    }).catch(() => null);

    if (res && res.ok) {
      if (infoForm.id === id) setInfoForm(EMPTY_INFO);
      setFeedback("Informasi berhasil dihapus.");
      await loadAll();
    } else {
      setError("Gagal menghapus informasi.");
    }
  }

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bk_whatsapp: waNumber }),
    }).catch(() => null);

    setSaving(false);

    if (!res || !res.ok) {
      const data = await res?.json().catch(() => null);
      setError(data?.error || "Gagal menyimpan pengaturan.");
      return;
    }

    const data = await res.json();
    setWaNumber(data.bk_whatsapp || "");
    setFeedback("Nomor WhatsApp tujuan konseling berhasil disimpan.");
  }

  const countKonseling = items.filter((x) => x.type === "Janji konseling").length;
  const countCurhat = items.filter(
    (x) => x.type === "Lapor cepat / curhat"
  ).length;
  const countMenfess = items.filter((x) => x.type === "Menfess").length;

  return (
    <>
      <div className="page-title">
        <h1>Dashboard Admin SIBK</h1>
        <p>
          Kelola kiriman siswa, video Zona Inspirasi, dan Papan Informasi
          beserta posternya.
        </p>
      </div>

      {!token ? (
        <form className="sibk-form" onSubmit={login}>
          <p className="hint" style={{ marginTop: 0, marginBottom: 16 }}>
            Masuk dengan akun admin Supabase yang emailnya sesuai konfigurasi
            server.
          </p>
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Kata sandi</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              required
            />
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Memverifikasi..." : "Masuk Dashboard →"}
          </button>
        </form>
      ) : (
        <>
          <div className="admin-toolbar">
            <button
              className="btn ghost"
              type="button"
              onClick={() => loadAll()}
              disabled={loading}
            >
              {loading ? "Memuat..." : "Muat ulang semua"}
            </button>
            <button
              className="btn ghost"
              type="button"
              onClick={() => {
                setToken("");
                setItems([]);
                setVideos([]);
                setInfos([]);
                setFeedback("");
                setError("");
              }}
            >
              Keluar
            </button>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Menu admin">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "kiriman"}
              className={`admin-tab${activeTab === "kiriman" ? " active" : ""}`}
              onClick={() => {
                setActiveTab("kiriman");
                setFeedback("");
                setError("");
              }}
            >
              Kiriman ({items.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "video"}
              className={`admin-tab${activeTab === "video" ? " active" : ""}`}
              onClick={() => {
                setActiveTab("video");
                setFeedback("");
                setError("");
              }}
            >
              Zona Inspirasi ({videos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "informasi"}
              className={`admin-tab${activeTab === "informasi" ? " active" : ""}`}
              onClick={() => {
                setActiveTab("informasi");
                setFeedback("");
                setError("");
              }}
            >
              Papan Informasi ({infos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pengaturan"}
              className={`admin-tab${activeTab === "pengaturan" ? " active" : ""}`}
              onClick={() => {
                setActiveTab("pengaturan");
                setFeedback("");
                setError("");
              }}
            >
              Pengaturan WA
            </button>
          </div>

          {feedback && (
            <p role="status" className="form-feedback" style={{ marginBottom: 16 }}>
              {feedback}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="form-feedback error"
              style={{ marginBottom: 16 }}
            >
              {error}
            </p>
          )}

          {/* TAB 1: KIRIMAN */}
          {activeTab === "kiriman" && (
            <>
              <div className="stats-grid">
                <article className="card">
                  <h3>Janji Konseling</h3>
                  <p className="stat-value">{countKonseling}</p>
                </article>
                <article className="card">
                  <h3>Ruang Curhat</h3>
                  <p className="stat-value">{countCurhat}</p>
                </article>
                <article className="card">
                  <h3>Menfess</h3>
                  <p className="stat-value">{countMenfess}</p>
                </article>
              </div>

              <div className="admin-toolbar">
                <button className="btn" type="button" onClick={exportCsv}>
                  Unduh rekap CSV
                </button>
              </div>

              <div className="card">
                {!items.length ? (
                  <p>Belum ada kiriman.</p>
                ) : (
                  items.map((x) => (
                    <article className="submission-item" key={x.id}>
                      <div className="submission-head">
                        <span className="badge">{x.type}</span>
                        <small className="hint" style={{ margin: 0 }}>
                          {new Date(x.created_at).toLocaleString("id-ID")}
                        </small>
                      </div>
                      <h3 style={{ margin: "6px 0 4px" }}>{x.topic}</h3>
                      <p style={{ marginBottom: 6 }}>
                        <strong>Pengirim:</strong> {x.name}
                        {x.class_name ? ` (${x.class_name})` : ""}
                      </p>
                      <p>{x.message}</p>
                      <div className="submission-actions">
                        <select
                          className="status-select"
                          aria-label="Status kiriman"
                          value={x.status}
                          onChange={(e) => updateStatus(x.id, e.target.value)}
                        >
                          <option value="baru">Baru</option>
                          <option value="diproses">Diproses</option>
                          <option value="selesai">Selesai</option>
                        </select>
                        <button
                          className="btn danger"
                          type="button"
                          onClick={() => removeSubmission(x.id)}
                        >
                          Hapus kiriman
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </>
          )}

          {/* TAB 2: ZONA INSPIRASI (VIDEO CRUD) */}
          {activeTab === "video" && (
            <div className="admin-split">
              <form className="sibk-form" onSubmit={saveVideo}>
                <h2 style={{ marginTop: 0, marginBottom: 14, fontSize: 20 }}>
                  {videoForm.id ? "Edit Video" : "Tambah Video Baru"}
                </h2>

                <div className="field">
                  <label htmlFor="vid-category">Bidang / Kategori</label>
                  <select
                    id="vid-category"
                    value={videoForm.category}
                    onChange={(e) =>
                      setVideoForm((prev) => ({
                        ...prev,
                        category: e.target.value as VideoItem["category"],
                      }))
                    }
                    required
                  >
                    <option value="Belajar">Belajar</option>
                    <option value="Pribadi">Pribadi</option>
                    <option value="Karier">Karier</option>
                    <option value="Sosial">Sosial</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="vid-title">Judul Video</label>
                  <input
                    id="vid-title"
                    value={videoForm.title}
                    onChange={(e) =>
                      setVideoForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Tips Mengatur Waktu Belajar"
                    required
                    maxLength={140}
                  />
                </div>

                <div className="field">
                  <label htmlFor="vid-url">Link YouTube atau ID Video</label>
                  <input
                    id="vid-url"
                    value={videoForm.youtube_url}
                    onChange={(e) =>
                      setVideoForm((prev) => ({
                        ...prev,
                        youtube_url: e.target.value,
                      }))
                    }
                    placeholder="https://youtu.be/... atau https://youtube.com/watch?v=..."
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="vid-order">Urutan Tampil (opsional)</label>
                  <input
                    id="vid-order"
                    type="number"
                    value={videoForm.sort_order}
                    onChange={(e) =>
                      setVideoForm((prev) => ({
                        ...prev,
                        sort_order: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>

                <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                  <button className="btn" type="submit" disabled={saving}>
                    {saving
                      ? "Menyimpan..."
                      : videoForm.id
                        ? "Simpan Perubahan"
                        : "Tambah Video"}
                  </button>
                  {videoForm.id && (
                    <button
                      className="btn ghost"
                      type="button"
                      onClick={() => setVideoForm(EMPTY_VIDEO)}
                    >
                      Batal Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="card">
                <h2 style={{ marginBottom: 12 }}>Daftar Video Tayang</h2>
                {!videos.length ? (
                  <p>
                    Belum ada video. Tambahkan video baru di form sebelah kiri.
                  </p>
                ) : (
                  videos.map((v) => (
                    <article className="submission-item" key={v.id}>
                      <div className="admin-media-row">
                        <img
                          className="admin-thumb"
                          alt={v.title}
                          src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`}
                        />
                        <div style={{ flex: 1 }}>
                          <div className="submission-head">
                            <span className="badge">{v.category}</span>
                            <small className="hint" style={{ margin: 0 }}>
                              Urutan: {v.sort_order}
                            </small>
                          </div>
                          <h3 style={{ margin: "4px 0" }}>{v.title}</h3>
                          <a
                            href={v.youtube_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 12 }}
                          >
                            {v.youtube_url} ↗
                          </a>
                          <div className="submission-actions">
                            <button
                              className="btn ghost"
                              type="button"
                              onClick={() =>
                                setVideoForm({
                                  id: v.id,
                                  category: v.category,
                                  title: v.title,
                                  youtube_url: v.youtube_url,
                                  sort_order: v.sort_order,
                                })
                              }
                            >
                              Edit
                            </button>
                            <button
                              className="btn danger"
                              type="button"
                              onClick={() => deleteVideo(v.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PAPAN INFORMASI + POSTER CRUD */}
          {activeTab === "informasi" && (
            <div className="admin-split">
              <form className="sibk-form" onSubmit={saveInfo}>
                <h2 style={{ marginTop: 0, marginBottom: 14, fontSize: 20 }}>
                  {infoForm.id ? "Edit Informasi" : "Tambah Informasi Baru"}
                </h2>

                <div className="field">
                  <label htmlFor="info-tag">Kategori / Label</label>
                  <input
                    id="info-tag"
                    value={infoForm.tag}
                    onChange={(e) =>
                      setInfoForm((prev) => ({ ...prev, tag: e.target.value }))
                    }
                    placeholder="Contoh: INFORMASI PENDIDIKAN / KEGIATAN"
                    required
                    maxLength={60}
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-title">Judul Informasi</label>
                  <input
                    id="info-title"
                    value={infoForm.title}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Contoh: SMBT 2026 atau Lomba Esai Nasional"
                    required
                    maxLength={120}
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-subtitle">Subjudul (opsional)</label>
                  <input
                    id="info-subtitle"
                    value={infoForm.subtitle}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        subtitle: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Seleksi masuk perguruan tinggi"
                    maxLength={160}
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-desc">Deskripsi / Rincian</label>
                  <textarea
                    id="info-desc"
                    value={infoForm.description}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Tuliskan jadwal, persyaratan, atau informasi penting lainnya..."
                    required
                    maxLength={1500}
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-poster-file">
                    Upload Poster (JPG/PNG/WebP, maks. 5 MB)
                  </label>
                  <input
                    id="info-poster-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handlePosterUpload}
                    disabled={uploading}
                  />
                  {uploading && (
                    <p className="hint" style={{ marginTop: 6 }}>
                      Mengunggah poster...
                    </p>
                  )}
                  {infoForm.poster_url && (
                    <div className="poster-preview-wrap">
                      <img alt="Pratinjau poster" src={infoForm.poster_url} />
                      <button
                        type="button"
                        className="btn danger"
                        onClick={() =>
                          setInfoForm((prev) => ({ ...prev, poster_url: "" }))
                        }
                      >
                        Hapus Poster
                      </button>
                    </div>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="info-poster-url">
                    Atau URL Gambar Poster (opsional)
                  </label>
                  <input
                    id="info-poster-url"
                    type="url"
                    value={infoForm.poster_url}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        poster_url: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-cta-label">Teks Tombol / Badge</label>
                  <input
                    id="info-cta-label"
                    value={infoForm.cta_label}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        cta_label: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Daftar Sekarang / Info Resmi"
                    maxLength={60}
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-cta-url">
                    Tautan Informasi (opsional)
                  </label>
                  <input
                    id="info-cta-url"
                    type="url"
                    value={infoForm.cta_url}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        cta_url: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                </div>

                <div className="field">
                  <label htmlFor="info-order">Urutan Tampil (opsional)</label>
                  <input
                    id="info-order"
                    type="number"
                    value={infoForm.sort_order}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        sort_order: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>

                <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                  <button
                    className="btn"
                    type="submit"
                    disabled={saving || uploading}
                  >
                    {saving
                      ? "Menyimpan..."
                      : infoForm.id
                        ? "Simpan Perubahan"
                        : "Tambah Informasi"}
                  </button>
                  {infoForm.id && (
                    <button
                      className="btn ghost"
                      type="button"
                      onClick={() => setInfoForm(EMPTY_INFO)}
                    >
                      Batal Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="card">
                <h2 style={{ marginBottom: 12 }}>Daftar Papan Informasi</h2>
                {!infos.length ? (
                  <p>
                    Belum ada informasi. Tambahkan informasi baru di form
                    sebelah kiri.
                  </p>
                ) : (
                  infos.map((info) => (
                    <article className="submission-item" key={info.id}>
                      <div className="admin-media-row">
                        {info.poster_url && (
                          <img
                            className="admin-thumb"
                            alt={`Poster ${info.title}`}
                            src={info.poster_url}
                          />
                        )}
                        <div style={{ flex: 1 }}>
                          <div className="submission-head">
                            <span className="badge">{info.tag}</span>
                            <small className="hint" style={{ margin: 0 }}>
                              Urutan: {info.sort_order}
                            </small>
                          </div>
                          <h3 style={{ margin: "4px 0" }}>{info.title}</h3>
                          {info.subtitle && (
                            <p style={{ fontWeight: 600, marginBottom: 4 }}>
                              {info.subtitle}
                            </p>
                          )}
                          <p>{info.description}</p>
                          <div className="submission-actions">
                            <button
                              className="btn ghost"
                              type="button"
                              onClick={() =>
                                setInfoForm({
                                  id: info.id,
                                  tag: info.tag,
                                  title: info.title,
                                  subtitle: info.subtitle,
                                  description: info.description,
                                  cta_label: info.cta_label,
                                  cta_url: info.cta_url,
                                  poster_url: info.poster_url,
                                  sort_order: info.sort_order,
                                })
                              }
                            >
                              Edit
                            </button>
                            <button
                              className="btn danger"
                              type="button"
                              onClick={() => deleteInfo(info.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}
          {/* TAB 4: PENGATURAN WHATSAPP */}
          {activeTab === "pengaturan" && (
            <form className="sibk-form" onSubmit={saveSettings}>
              <h2 style={{ marginTop: 0, marginBottom: 10, fontSize: 20 }}>
                Nomor WhatsApp Tujuan Konseling
              </h2>
              <p className="hint" style={{ marginTop: 0, marginBottom: 16 }}>
                Nomor ini dipakai saat siswa mengirim formulir Janji Konseling
                atau Lapor Cepat via WhatsApp. Perubahan berlaku langsung tanpa
                perlu deploy ulang.
              </p>

              <div className="field">
                <label htmlFor="set-wa">Nomor WhatsApp Guru BK</label>
                <input
                  id="set-wa"
                  type="tel"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="Contoh: 081234567890 atau 6281234567890"
                  maxLength={25}
                />
                <p className="hint" style={{ marginTop: 6 }}>
                  Format awalan <code>08...</code> otomatis diubah menjadi{" "}
                  <code>628...</code> saat disimpan.
                </p>
              </div>

              <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                <button className="btn" type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan Nomor WA"}
                </button>
                {waNumber.replace(/\D/g, "") && (
                  <a
                    className="btn ghost"
                    href={`https://wa.me/${waNumber.replace(/\D/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tes Buka WhatsApp ↗
                  </a>
                )}
              </div>
            </form>
          )}
        </>
      )}

      {!token && error && (
        <p role="alert" className="form-feedback error">
          {error}
        </p>
      )}
    </>
  );
}
