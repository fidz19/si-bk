"use client";

import { useState, type FormEvent } from "react";

export default function Menfess() {
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setSubmitting(true);
    setIsError(false);
    setStatus("Mengirim pesan anonim...");

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "Menfess",
        nama: "Anonim",
        kelas: "",
        topik: String(data.get("jenis") || ""),
        pesan: String(data.get("pesan") || ""),
      }),
    }).catch(() => null);

    setSubmitting(false);

    if (!res || !res.ok) {
      setIsError(true);
      setStatus("Pesan gagal disimpan. Coba lagi nanti.");
      return;
    }

    setStatus("Pesan anonim berhasil terkirim.");
    form.reset();
  }

  return (
    <>
      <div className="page-title">
        <h1>Menfess: Kritik dan Saran</h1>
        <p>Sampaikan masukan untuk membantu pengembangan layanan BK.</p>
      </div>

      <div className="banner">
        Kamu dapat menulis kritik atau saran tanpa mengisi nama, kelas, nomor
        telepon, maupun alamat email.
      </div>

      <form className="sibk-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="menfess-jenis">Jenis pesan</label>
          <select id="menfess-jenis" name="jenis" required defaultValue="">
            <option value="" disabled>
              Pilih jenis pesan
            </option>
            <option>Kritik</option>
            <option>Saran</option>
            <option>Apresiasi</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="menfess-pesan">Pesan kamu</label>
          <textarea
            id="menfess-pesan"
            name="pesan"
            required
            maxLength={1500}
            rows={5}
            placeholder="Tuliskan kritik atau saran dengan sopan dan jelas..."
          />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Mengirim..." : "Kirim secara anonim"}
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
    </>
  );
}
