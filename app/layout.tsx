import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "TixFlow — Organizer Dashboard",
  description: "Manage your events, merchandise, community, and analytics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F9F8F6]">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
