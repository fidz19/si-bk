import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { serviceHeaders, verifyAdmin } from "@/app/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  const c = await verifyAdmin(request);
  if (!c) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File gambar poster tidak ditemukan." },
      { status: 400 }
    );
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Format poster harus JPG, PNG, WebP, atau GIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Ukuran poster maksimal 5 MB." },
      { status: 400 }
    );
  }

  const filename = `poster-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const buffer = await file.arrayBuffer();

  const uploadRes = await fetch(
    `${c.url}/storage/v1/object/sibk-posters/${filename}`,
    {
      method: "POST",
      headers: serviceHeaders(c.key, {
        "Content-Type": file.type,
        "x-upsert": "true",
      }),
      body: buffer,
    }
  );

  if (!uploadRes.ok) {
    return NextResponse.json(
      { error: "Gagal mengunggah poster ke penyimpanan." },
      { status: 502 }
    );
  }

  const publicUrl = `${c.url}/storage/v1/object/public/sibk-posters/${filename}`;
  return NextResponse.json({ url: publicUrl }, { status: 201 });
}
