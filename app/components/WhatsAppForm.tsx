"use client";

import { useEffect, useState, type FormEvent } from "react";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export default function WhatsAppForm({
  kind,
}: {
  kind: "Janji konseling" | "Lapor cepat / curhat";
}) {
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [waNumber, setWaNumber] = useState(
    normalizePhone(process.env.NEXT_PUBLIC_BK_WHATSAPP || "")
  );

  useEffect(() => {
    let active = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && typeof data?.bk_whatsapp === "string" && data.bk_whatsapp) {
          setWaNumber(normalizePhone(data.bk_whatsapp));
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const fields = Object.fromEntries(
      ["nama", "kelas", "topik", "pesan"].map((k) => [
        k,
        String(data.get(k) || ""),
      ])
    );

    setSubmitting(true);
    setIsError(false);
    setStatus("Menyimpan kiriman...");

    const saved = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, type: kind }),
    })
      .then((r) => r.ok)
      .catch(() => false);

    setSubmitting(false);

    if (!saved) {
      setIsError(true);
      setStatus("Kiriman gagal disimpan. Coba lagi nanti.");
      return;
    }

    const phone = normalizePhone(waNumber);
    if (!phone) {
      setStatus("Kiriman tersimpan. Nomor WhatsApp guru BK belum disetel.");
      form.reset();
      return;
    }

    const message = [
      `Permohonan ${kind}`,
      ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`),
    ].join("\n");

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setStatus("Kiriman tersimpan. WhatsApp guru BK dibuka.");
    form.reset();
  }

  return (
    <form className="sibk-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="wa-nama">Nama</label>
        <input
          id="wa-nama"
          name="nama"
          placeholder="Masukkan nama"
          required
          maxLength={100}
        />
      </div>
      <div className="field">
        <label htmlFor="wa-kelas">Kelas / tingkat</label>
        <input
          id="wa-kelas"
          name="kelas"
          placeholder="Contoh: IX / 9"
          required
          maxLength={40}
        />
      </div>
      <div className="field">
        <label htmlFor="wa-topik">
          {kind === "Janji konseling"
            ? "Waktu yang diharapkan"
            : "Topik laporan / curhat"}
        </label>
        <input
          id="wa-topik"
          name="topik"
          required
          maxLength={120}
          placeholder={
            kind === "Janji konseling"
              ? "Contoh: Selasa, setelah jam pelajaran"
              : "Belajar, pertemanan, pribadi, atau lainnya"
          }
        />
      </div>
      <div className="field">
        <label htmlFor="wa-pesan">Pesan</label>
        <textarea
          id="wa-pesan"
          name="pesan"
          rows={4}
          placeholder="Tuliskan pesanmu secara singkat dan jelas"
          required
          maxLength={1500}
        />
      </div>
      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Mengirim..." : "Lanjutkan ke WhatsApp ↗"}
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
  );
}
