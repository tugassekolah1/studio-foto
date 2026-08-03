import "./globals.css";

export const metadata = {
  title: "Booking Studio Foto",
  description: "Booking sesi foto studio online — pilih tanggal dan jam yang tersedia.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
