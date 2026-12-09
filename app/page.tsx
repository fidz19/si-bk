import Link from "next/link";

const bidangLayanan = [
  {
    emoji: "📚",
    title: "Bidang Belajar",
    desc: "Membantu peserta didik membangun kebiasaan belajar, mengatur waktu, memahami pelajaran, dan mengatasi kesulitan belajar.",
  },
  {
    emoji: "🧭",
    title: "Bidang Karier",
    desc: "Membantu mengenali minat dan kemampuan, memahami pilihan pendidikan lanjutan, serta merencanakan masa depan.",
  },
  {
    emoji: "🌱",
    title: "Bidang Pribadi",
    desc: "Membantu mengenali diri, mengembangkan rasa percaya diri, mengelola emosi, dan membangun kebiasaan positif.",
  },
  {
    emoji: "🤝",
    title: "Bidang Sosial",
    desc: "Membantu menjalin pertemanan sehat, berkomunikasi dengan baik, menghargai perbedaan, dan menyelesaikan konflik.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow">Teman untuk bertumbuh dan berkembang</div>
          <h1>Selamat Datang di SIBK</h1>
          <p>
            SIBK (Sistem Informasi Bimbingan dan Konseling) merupakan media
            informasi dan layanan BK yang membantu peserta didik mengenal
            layanan konseling, menemukan informasi yang bermanfaat, serta
            menyampaikan kebutuhan dan aspirasi.
          </p>
          <div className="hero-actions">
            <Link className="btn light" href="/profil-rumah-bk">
              Kenali Rumah BK →
            </Link>
            <Link className="btn ghost" href="/ruang-curhat">
              Ruang Curhat ↗
            </Link>
          </div>
        </div>
        <div className="hero-logo">
          <img
            alt="Logo Sistem Informasi BK"
            src="/images/logo-sibk.png"
          />
        </div>
      </section>

      <div className="head">
        <h2>Apa Itu Konseling?</h2>
        <p>Kenali pendampingan yang dapat membantu peserta didik.</p>
      </div>
      <div className="card">
        <p>
          Konseling adalah proses bantuan melalui percakapan antara konselor dan
          konseli (peserta didik) untuk memahami keadaan diri, membicarakan
          kesulitan, menemukan pilihan, dan merencanakan langkah yang baik.
          Konseling dilakukan dengan sikap saling menghargai dan menjaga
          kerahasiaan sesuai aturan serta batas keselamatan yang berlaku.
        </p>
      </div>

      <div className="head">
        <h2>Empat Bidang Layanan BK</h2>
        <p>
          Layanan diberikan sesuai kebutuhan dan tahap perkembangan peserta
          didik.
        </p>
      </div>
      <div className="grid">
        {bidangLayanan.map((item) => (
          <article className="card" key={item.title}>
            <div className="emoji" aria-hidden="true">
              {item.emoji}
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </article>
        ))}
      </div>

      <div className="banner">
        SIBK dapat diadaptasi untuk peserta didik SD, SMP, SMA, maupun SMK.
        Bentuk layanan disesuaikan dengan usia, kebutuhan, dan kebijakan satuan
        pendidikan.
      </div>
    </>
  );
}
