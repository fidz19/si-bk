import { NextResponse } from "next/server";
import { serviceHeaders, verifyAdmin } from "@/app/lib/supabase";

export async function GET(request: Request) {
  const c = await verifyAdmin(request);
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
  const c = await verifyAdmin(request);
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
  const c = await verifyAdmin(request);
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
