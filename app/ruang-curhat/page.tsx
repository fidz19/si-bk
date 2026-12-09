"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function RuangCurhat() {
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nama = String(data.get("nama") || "").trim();
    const kelas = String(data.get("kelas") || "").trim();
    const topik = String(data.get("topik") || "").trim();
    const pesan = String(data.get("pesan") || "").trim();

    setSubmitting(true);
    setIsError(false);
    setStatus("Menyimpan pengajuan konsultasi...");

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "Lapor cepat / curhat",
        nama,
        kelas,
        topik,
        pesan,
      }),
    }).catch(() => null);

    setSubmitting(false);

    if (!res || !res.ok) {
      setIsError(true);
      setStatus("Pengajuan gagal disimpan. Coba lagi nanti.");
      return;
    }

    setStatus("Pengajuan konsultasi berhasil dikirim ke guru BK.");
    form.reset();
  }

  return (
    <>
      <div className="page-title">
        <h1>Ruang Curhat</h1>
        <p>
          Ruang untuk mengajukan konsultasi dan menyampaikan kebutuhan
          pendampingan.
        </p>
      </div>

      <form className="sibk-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="curhat-nama">Nama</label>
          <input
            id="curhat-nama"
            name="nama"
            placeholder="Masukkan nama"
            required
            maxLength={100}
          />
        </div>

        <div className="field">
          <label htmlFor="curhat-kelas">Kelas / tingkat</label>
          <input
            id="curhat-kelas"
            name="kelas"
            placeholder="Contoh: IX / 9"
            maxLength={40}
          />
        </div>

        <div className="field">
          <label htmlFor="curhat-topik">Topik yang ingin dibicarakan</label>
          <select id="curhat-topik" name="topik" required defaultValue="">
            <option value="" disabled>
              Pilih topik
            </option>
            <option>Pribadi</option>
            <option>Sosial</option>
            <option>Belajar</option>
            <option>Karier</option>
            <option>Lainnya</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="curhat-pesan">
            Pesan atau waktu yang diharapkan
          </label>
          <textarea
            id="curhat-pesan"
            name="pesan"
            placeholder="Tuliskan secara singkat kebutuhan konsultasimu"
            required
            maxLength={1500}
          />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Mengirim..." : "Ajukan konsultasi"}
        </button>

        {status && (
          <p
            role="status"
            className={`form-feedback${isError ? " error" : ""}`}
          >
            {status}
          </p>
        )}
      </form>

      <div className="notice">
        Jika kamu atau orang lain berada dalam bahaya langsung, segera hubungi
        orang dewasa tepercaya atau layanan darurat setempat.
      </div>

      <div className="quick-links">
        <Link className="quick-link-card" href="/janji-konseling">
          <span>
            Buat Janji Konseling via WhatsApp
            <small>Atur jadwal pertemuan langsung bersama guru BK.</small>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link className="quick-link-card" href="/lapor-cepat">
          <span>
            Lapor Cepat via WhatsApp
            <small>Sampaikan hal mendesak langsung ke WhatsApp guru BK.</small>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  );
}
