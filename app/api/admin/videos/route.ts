import { NextResponse } from "next/server";
import {
  extractYouTubeId,
  serviceHeaders,
  verifyAdmin,
} from "@/app/lib/supabase";

const CATEGORIES = ["Belajar", "Pribadi", "Karier", "Sosial"] as const;

export async function GET(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const r = await fetch(
    `${c.url}/rest/v1/sibk_videos?select=*&order=category.asc,sort_order.asc,created_at.desc`,
    { headers: serviceHeaders(c.key), cache: "no-store" }
  );
  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal memuat video." },
    { status: r.ok ? 200 : 502 }
  );
}

export async function POST(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const category = typeof body?.category === "string" ? body.category : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const rawUrl =
    typeof body?.youtube_url === "string" ? body.youtube_url.trim() : "";
  const sortOrder = Number.isFinite(Number(body?.sort_order))
    ? Math.trunc(Number(body.sort_order))
    : 0;
  const youtubeId = extractYouTubeId(rawUrl);

  if (
    !CATEGORIES.includes(category as (typeof CATEGORIES)[number]) ||
    !title ||
    title.length > 140 ||
    !youtubeId
  ) {
    return NextResponse.json(
      { error: "Data video tidak valid. Pastikan link YouTube benar." },
      { status: 400 }
    );
  }

  const normalizedUrl = rawUrl.startsWith("http")
    ? rawUrl
    : `https://youtu.be/${youtubeId}`;

  const r = await fetch(`${c.url}/rest/v1/sibk_videos`, {
    method: "POST",
    headers: serviceHeaders(c.key, {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    }),
    body: JSON.stringify({
      category,
      title,
      youtube_id: youtubeId,
      youtube_url: normalizedUrl,
      sort_order: sortOrder,
    }),
  });

  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal menyimpan video." },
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
  const category = typeof body?.category === "string" ? body.category : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const rawUrl =
    typeof body?.youtube_url === "string" ? body.youtube_url.trim() : "";
  const sortOrder = Number.isFinite(Number(body?.sort_order))
    ? Math.trunc(Number(body.sort_order))
    : 0;
  const youtubeId = extractYouTubeId(rawUrl);

  if (
    !id ||
    !CATEGORIES.includes(category as (typeof CATEGORIES)[number]) ||
    !title ||
    title.length > 140 ||
    !youtubeId
  ) {
    return NextResponse.json(
      { error: "Data video tidak valid. Pastikan link YouTube benar." },
      { status: 400 }
    );
  }

  const normalizedUrl = rawUrl.startsWith("http")
    ? rawUrl
    : `https://youtu.be/${youtubeId}`;

  const r = await fetch(
    `${c.url}/rest/v1/sibk_videos?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: serviceHeaders(c.key, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify({
        category,
        title,
        youtube_id: youtubeId,
        youtube_url: normalizedUrl,
        sort_order: sortOrder,
      }),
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
    `${c.url}/rest/v1/sibk_videos?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: serviceHeaders(c.key) }
  );
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
