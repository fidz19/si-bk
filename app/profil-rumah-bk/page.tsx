const guruBKList = [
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

export default function Profil() {
  return (
    <>
      <div className="page-title">
        <h1>Profil Rumah BK</h1>
        <p>Ruang aman untuk tumbuh, belajar, dan didengarkan.</p>
      </div>

      <div className="card">
        <p>
          Rumah BK menjadi ruang aman bagi peserta didik untuk mengenali potensi
          diri, berbagi cerita, dan memperoleh pendampingan dari guru Bimbingan
          dan Konseling secara ramah, informatif, dan mudah diakses.
        </p>
      </div>

      <div className="head" id="visi-misi">
        <h2>Visi &amp; Misi</h2>
        <p>
          Arah dan tujuan layanan Bimbingan dan Konseling di sekolah.
        </p>
      </div>

      <div className="grid two">
        <section className="card">
          <h3>Visi</h3>
          <p>
            Terwujudnya peserta didik yang mandiri, berkembang optimal, dan
            berkarakter.
          </p>
        </section>

        <section className="card">
          <h3>Misi</h3>
          <ol>
            <li>
              Memberikan pendampingan yang menghargai kebutuhan dan potensi
              setiap peserta didik.
            </li>
            <li>
              Mendukung perkembangan pribadi, sosial, belajar, dan perencanaan
              masa depan.
            </li>
            <li>
              Membangun lingkungan sekolah yang aman, peduli, dan inklusif.
            </li>
          </ol>
        </section>
      </div>
      <p className="hint">
        Visi dan misi ini contoh sementara. Sesuaikan dengan dokumen resmi
        sekolah.
      </p>

      <div className="head" id="guru-bk">
        <h2>Profil Guru BK</h2>
        <p>Kenali guru BK dan tim yang terlibat dalam layanan SIBK.</p>
      </div>

      <div className="people">
        {guruBKList.map((person) => (
          <article className="person" key={person.name}>
            <img alt={`Foto ${person.name}`} src={person.img} />
            <h3>{person.name}</h3>
            <p>{person.role}</p>
          </article>
        ))}
      </div>
    </>
  );
}
