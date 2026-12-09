import WhatsAppForm from "../components/WhatsAppForm";

export default function Lapor() {
  return (
    <>
      <div className="page-title">
        <h1>Lapor Cepat / Curhat</h1>
        <p>
          Tulis pesan secukupnya. Formulir ini menyimpan laporan dan membuka
          WhatsApp guru BK dengan pesan yang sudah disiapkan.
        </p>
      </div>
      <WhatsAppForm kind="Lapor cepat / curhat" />
    </>
  );
}
