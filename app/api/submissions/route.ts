import { NextResponse } from "next/server";

function getServerConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key.startsWith("your-")) return null;
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  if (!key.startsWith("sb_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return { url: url.replace(/\/$/, ""), headers };
}

export async function POST(request: Request) {
  const cfg = getServerConfig();
  if (!cfg) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  if (
    !body ||
    !["Janji konseling", "Lapor cepat / curhat", "Menfess"].includes(
      body.type
    ) ||
    typeof body.nama !== "string" ||
    body.nama.length > 100 ||
    typeof body.kelas !== "string" ||
    body.kelas.length > 40 ||
    typeof body.topik !== "string" ||
    body.topik.length > 120 ||
    typeof body.pesan !== "string" ||
    !body.pesan.trim() ||
    body.pesan.length > 1500
  ) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  const result = await fetch(`${cfg.url}/rest/v1/sibk_submissions`, {
    method: "POST",
    headers: cfg.headers,
    body: JSON.stringify({
      type: body.type,
      name: body.nama,
      class_name: body.kelas,
      topic: body.topik,
      message: body.pesan,
    }),
  });

  return NextResponse.json(
    result.ok ? { ok: true } : { error: "Kiriman gagal disimpan." },
    { status: result.ok ? 201 : 502 }
  );
}
