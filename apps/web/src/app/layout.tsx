import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

export const metadata: Metadata = {
  title: "CIVORA — Connected Civic Ecosystem",
  description:
    "Ekosistem kolaborasi sipil yang menghubungkan warga, pemerintah, komunitas, dan relawan dari laporan hingga aksi nyata yang terukur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased selection:bg-[#70B7A5]/35 selection:text-[#172D38]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
