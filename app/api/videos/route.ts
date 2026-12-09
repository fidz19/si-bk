import { NextResponse } from "next/server";
import { getSupabaseConfig, serviceHeaders } from "@/app/lib/supabase";

export async function GET() {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const r = await fetch(
    `${cfg.url}/rest/v1/sibk_videos?select=id,category,title,youtube_id,youtube_url,sort_order,created_at&order=sort_order.asc,created_at.desc`,
    { headers: serviceHeaders(cfg.key), cache: "no-store" }
  );

  return NextResponse.json(
    r.ok ? await r.json() : { error: "Gagal memuat daftar video." },
    { status: r.ok ? 200 : 502 }
  );
}
