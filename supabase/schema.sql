-- 1. Tabel Kiriman (Janji Konseling, Lapor Cepat / Curhat, Menfess)
create table if not exists public.sibk_submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Janji konseling', 'Lapor cepat / curhat', 'Menfess')),
  name text not null,
  class_name text not null,
  topic text not null,
  message text not null,
  status text not null default 'baru' check (status in ('baru', 'diproses', 'selesai')),
  created_at timestamptz not null default now()
);
alter table public.sibk_submissions enable row level security;
revoke all on public.sibk_submissions from anon, authenticated;
grant all on public.sibk_submissions to service_role;

-- 2. Tabel Video Zona Inspirasi
create table if not exists public.sibk_videos (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Belajar', 'Pribadi', 'Karier', 'Sosial')),
  title text not null,
  youtube_id text not null,
  youtube_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_sibk_videos_cat_order
  on public.sibk_videos (category, sort_order, created_at desc);
alter table public.sibk_videos enable row level security;
revoke all on public.sibk_videos from anon, authenticated;
grant all on public.sibk_videos to service_role;

-- 3. Tabel Papan Informasi (dengan Poster)
create table if not exists public.sibk_infos (
  id uuid primary key default gen_random_uuid(),
  tag text not null,
  title text not null,
  subtitle text not null default '',
  description text not null,
  cta_label text not null default 'Lihat Informasi',
  cta_url text not null default '',
  poster_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_sibk_infos_order
  on public.sibk_infos (sort_order, created_at desc);
alter table public.sibk_infos enable row level security;
revoke all on public.sibk_infos from anon, authenticated;
grant all on public.sibk_infos to service_role;

-- 4. Bucket Storage untuk Poster Papan Informasi (publik agar bisa tampil di web)
insert into storage.buckets (id, name, public)
values ('sibk-posters', 'sibk-posters', true)
on conflict (id) do update set public = true;

-- 5. Data awal Zona Inspirasi (hanya diisi jika tabel masih kosong)
insert into public.sibk_videos (category, title, youtube_id, youtube_url, sort_order)
select v.category, v.title, v.youtube_id, v.youtube_url, v.sort_order
from (
  values
    ('Belajar', 'Inspirasi Belajar 1', '9wKIOXjzVs0', 'https://youtu.be/9wKIOXjzVs0', 1),
    ('Belajar', 'Inspirasi Belajar 2', 'Eul2--WZM5Y', 'https://youtu.be/Eul2--WZM5Y', 2),
    ('Belajar', 'Inspirasi Belajar 3', 'umXhAjTtfPM', 'https://youtu.be/umXhAjTtfPM', 3),
    ('Pribadi', 'Inspirasi Pribadi 1', 'YP2GMOPazpY', 'https://youtu.be/YP2GMOPazpY', 1),
    ('Pribadi', 'Inspirasi Pribadi 2', 'HcTtjoCnPqM', 'https://youtu.be/HcTtjoCnPqM', 2),
    ('Pribadi', 'Inspirasi Pribadi 3', 'Mk3O0BTH3hw', 'https://youtu.be/Mk3O0BTH3hw', 3),
    ('Karier', 'Inspirasi Karier 1', 'umXhAjTtfPM', 'https://youtu.be/umXhAjTtfPM', 1),
    ('Karier', 'Inspirasi Karier 2', '4WnTyiMKSz0', 'https://youtu.be/4WnTyiMKSz0', 2),
    ('Karier', 'Inspirasi Karier 3', 'llv2m5wMNUk', 'https://youtu.be/llv2m5wMNUk', 3),
    ('Sosial', 'Inspirasi Sosial 1', 'cZVqkVIv52A', 'https://youtu.be/cZVqkVIv52A', 1)
) as v(category, title, youtube_id, youtube_url, sort_order)
where not exists (select 1 from public.sibk_videos limit 1);

-- 6. Data awal Papan Informasi (hanya diisi jika tabel masih kosong)
insert into public.sibk_infos (tag, title, subtitle, description, cta_label, cta_url, poster_url, sort_order)
select i.tag, i.title, i.subtitle, i.description, i.cta_label, i.cta_url, i.poster_url, i.sort_order
from (
  values
    ('INFORMASI PENDIDIKAN', 'SMBT', 'Seleksi masuk perguruan tinggi', 'Gunakan bagian ini untuk memasang poster resmi, jadwal, persyaratan, dan tautan informasi SMBT sesuai pengumuman penyelenggara terbaru.', 'Informasi SMBT', '', '', 1),
    ('INFORMASI PENDIDIKAN', 'SMB', 'Informasi seleksi dan penerimaan', 'Tambahkan poster resmi, jadwal pendaftaran, persyaratan, dan tautan SMB yang sesuai dengan informasi sekolah atau penyelenggara.', 'Informasi SMB', '', '', 2),
    ('KEGIATAN PESERTA DIDIK', 'LOMBA', 'Kesempatan untuk mengembangkan potensi', 'Pasang poster lomba, bidang yang dilombakan, batas pendaftaran, persyaratan, dan kontak panitia setelah informasi resmi tersedia.', 'Informasi Lomba', '', '', 3)
) as i(tag, title, subtitle, description, cta_label, cta_url, poster_url, sort_order)
where not exists (select 1 from public.sibk_infos limit 1);

-- 7. Tabel Pengaturan SIBK (contoh: nomor WhatsApp tujuan konseling)
create table if not exists public.sibk_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.sibk_settings enable row level security;
revoke all on public.sibk_settings from anon, authenticated;
grant all on public.sibk_settings to service_role;
