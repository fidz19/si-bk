import WhatsAppForm from "../components/WhatsAppForm";

export default function Janji() {
  return (
    <>
      <div className="page-title">
        <h1>Janji Konseling</h1>
        <p>
          Isi permohonan singkat. Rincian akan disimpan dan diteruskan ke
          WhatsApp guru BK untuk mengatur jadwal.
        </p>
      </div>
      <WhatsAppForm kind="Janji konseling" />
    </>
  );
}
