import Link from "next/link";

const konselorList = [
  {
    name: "M. Ulil Hijaa",
    role: "Tim Pengembang SIBK",
    img: "/images/konselor-1.jpeg",
  },
  {
    name: "Azza Anggita",
    role: "Tim Pengembang SIBK",
    img: "/images/konselor-2.jpeg",
  },
  {
    name: "Tri Wahyu Khoirun' Nisa",
    role: "Tim Pengembang SIBK",
    img: "/images/konselor-3.jpeg",
  },
  {
    name: "Maya Desyi Rahayu",
    role: "Tim Pengembang SIBK",
    img: "/images/konselor-4.jpeg",
  },
  {
    name: "Ririn Novitasari",
    role: "Tim Pengembang SIBK",
    img: "/images/konselor-5.jpeg",
  },
];

export default function GuruBK() {
  return (
    <>
      <div className="page-title">
        <h1>Profil Konselor</h1>
        <p>Kenali tim yang terlibat dalam pengembangan media SIBK.</p>
      </div>

      <div className="people">
        {konselorList.map((person) => (
          <article className="person" key={person.name}>
            <img alt={`Foto ${person.name}`} src={person.img} />
            <h3>{person.name}</h3>
            <p>{person.role}</p>
          </article>
        ))}
      </div>

      <div className="quick-links">
        <Link className="quick-link-card" href="/profil-rumah-bk">
          <span>
            Tentang Rumah BK
            <small>Mengenal ruang aman layanan bimbingan dan konseling.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="quick-link-card" href="/profil-rumah-bk/visi-misi">
          <span>
            Visi &amp; Misi
            <small>Arah dan tujuan layanan Bimbingan dan Konseling sekolah.</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </>
  );
}
