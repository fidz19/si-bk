import { NextResponse } from "next/server";
import {
  isSafeHttpUrl,
  serviceHeaders,
  verifyAdmin,
} from "@/app/lib/supabase";

function parseInfoPayload(body: Record<string, unknown> | null) {
  if (!body) return null;
  const tag = typeof body.tag === "string" ? body.tag.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const subtitle =
    typeof body.subtitle === "string" ? body.subtitle.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const cta_label =
    typeof body.cta_label === "string" && body.cta_label.trim()
      ? body.cta_label.trim()
      : "Lihat Informasi";
  const cta_url = typeof body.cta_url === "string" ? body.cta_url.trim() : "";
  const poster_url =
    typeof body.poster_url === "string" ? body.poster_url.trim() : "";
  const sort_order = Number.isFinite(Number(body.sort_order))
    ? Math.trunc(Number(body.sort_order))
    : 0;

  if (
    !tag ||
    tag.length > 60 ||
    !title ||
    title.length > 120 ||
    subtitle.length > 160 ||
    !description ||
    description.length > 1500 ||
    cta_label.length > 60 ||
    cta_url.length > 500 ||
    poster_url.length > 500 ||
    !isSafeHttpUrl(cta_url) ||
    !isSafeHttpUrl(poster_url)
  ) {
    return null;
  }

  return {
    tag,
    title,
    subtitle,
    description,
    cta_label,
    cta_url,
    poster_url,
    sort_order,
  };
}

export async function GET(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_infos?select=*&order=sort_order.asc,created_at.desc`,
    { headers: serviceHeaders(c.key), cache: "no-store" }
  );
  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal memuat informasi." },
    { status: r.ok ? 200 : 502 }
  );
}

export async function POST(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const payload = parseInfoPayload(body);
  if (!payload) {
    return NextResponse.json(
      { error: "Data informasi tidak valid." },
      { status: 400 }
    );
  }

  const r = await fetch(`${c.url}/rest/v1/sibk_infos`, {
    method: "POST",
    headers: serviceHeaders(c.key, {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    }),
    body: JSON.stringify(payload),
  });

  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal menyimpan informasi." },
    { status: r.ok ? 201 : 502 }
  );
}

export async function PATCH(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const payload = parseInfoPayload(body);
  if (!id || !payload) {
    return NextResponse.json(
      { error: "Data informasi tidak valid." },
      { status: 400 }
    );
  }

  const r = await fetch(
    `${c.url}/rest/v1/sibk_infos?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: serviceHeaders(c.key, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify(payload),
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
  if (typeof id !== "string" || !id) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_infos?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: serviceHeaders(c.key) }
  );
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
