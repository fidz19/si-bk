import { NextResponse } from "next/server";
import { serviceHeaders, verifyAdmin } from "@/app/lib/supabase";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export async function GET(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const fallback = normalizePhone(process.env.NEXT_PUBLIC_BK_WHATSAPP || "");
  const r = await fetch(
    `${c.url}/rest/v1/sibk_settings?select=key,value&key=eq.bk_whatsapp&limit=1`,
    { headers: serviceHeaders(c.key), cache: "no-store" }
  ).catch(() => null);

  if (!r || !r.ok) {
    return NextResponse.json({
      bk_whatsapp: fallback,
      source: "env",
    });
  }

  const rows = (await r.json().catch(() => [])) as {
    key: string;
    value: string;
  }[];
  const saved = rows[0]?.value ? normalizePhone(rows[0].value) : "";

  return NextResponse.json({
    bk_whatsapp: saved || fallback,
    source: saved ? "database" : "env",
  });
}

export async function PATCH(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const raw = typeof body?.bk_whatsapp === "string" ? body.bk_whatsapp : "";
  const normalized = normalizePhone(raw);

  if (normalized && (normalized.length < 9 || normalized.length > 16)) {
    return NextResponse.json(
      { error: "Nomor WhatsApp tidak valid (9–16 digit angka)." },
      { status: 400 }
    );
  }

  const r = await fetch(
    `${c.url}/rest/v1/sibk_settings?on_conflict=key`,
    {
      method: "POST",
      headers: serviceHeaders(c.key, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify({
        key: "bk_whatsapp",
        value: normalized,
        updated_at: new Date().toISOString(),
      }),
    }
  );

  if (!r.ok) {
    return NextResponse.json(
      {
        error:
          "Gagal menyimpan pengaturan. Pastikan tabel sibk_settings sudah dibuat di Supabase.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, bk_whatsapp: normalized });
}
