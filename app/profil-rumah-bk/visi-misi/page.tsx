export default function VisiMisi() {
  return (
    <>
      <div className="page-title">
        <h1>Visi dan Misi</h1>
        <p>
          Bagian ini menampilkan arah dan tujuan layanan Bimbingan dan Konseling
          di sekolah.
        </p>
      </div>

      <div className="grid two">
        <section className="card">
          <h2>Visi</h2>
          <p>
            Terwujudnya peserta didik yang mandiri, berkembang optimal, dan
            berkarakter.
          </p>
        </section>

        <section className="card">
          <h2>Misi</h2>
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
    </>
  );
}
