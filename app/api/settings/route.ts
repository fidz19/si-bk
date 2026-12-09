import { NextResponse } from "next/server";
import { getSupabaseConfig, serviceHeaders } from "@/app/lib/supabase";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export async function GET() {
  const fallback = normalizePhone(process.env.NEXT_PUBLIC_BK_WHATSAPP || "");
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json({ bk_whatsapp: fallback });
  }

  const r = await fetch(
    `${cfg.url}/rest/v1/sibk_settings?select=key,value&key=eq.bk_whatsapp&limit=1`,
    { headers: serviceHeaders(cfg.key), cache: "no-store" }
  ).catch(() => null);

  if (!r || !r.ok) {
    return NextResponse.json({ bk_whatsapp: fallback });
  }

  const rows = (await r.json().catch(() => [])) as {
    key: string;
    value: string;
  }[];
  const saved = rows[0]?.value ? normalizePhone(rows[0].value) : "";

  return NextResponse.json({ bk_whatsapp: saved || fallback });
}
