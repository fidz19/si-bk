import { NextResponse } from "next/server";

function serviceHeaders(key: string, extra?: Record<string, string>) {
  const headers: Record<string, string> = { apikey: key, ...extra };
  if (!key.startsWith("sb_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

async function authorized(request: Request) {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).replace(/\/$/, "");
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const pubKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    key;
  const admin = process.env.ADMIN_EMAIL;
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!url || !key || key.startsWith("your-") || !pubKey || !admin || !token) {
    return null;
  }

  const user = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: pubKey, Authorization: `Bearer ${token}` },
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  return user?.email?.toLowerCase() === admin.toLowerCase()
    ? { url, key }
    : null;
}

export async function GET(request: Request) {
  const c = await authorized(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_submissions?select=*&order=created_at.desc`,
    {
      headers: serviceHeaders(c.key),
      cache: "no-store",
    }
  );
  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal memuat data." },
    { status: r.ok ? 200 : 502 }
  );
}

export async function PATCH(request: Request) {
  const c = await authorized(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const { id, status } = await request.json().catch(() => ({}));
  if (
    typeof id !== "string" ||
    !["baru", "diproses", "selesai"].includes(status)
  ) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_submissions?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: serviceHeaders(c.key, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify({ status }),
    }
  );
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}

export async function DELETE(request: Request) {
  const c = await authorized(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const { id } = await request.json().catch(() => ({}));
  if (typeof id !== "string") {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_submissions?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: serviceHeaders(c.key),
    }
  );
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
