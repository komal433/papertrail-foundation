import "./globals.css";

export const metadata = { title: "PaperTrail" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-5xl p-6">{children}</body>
    </html>
  );
}
