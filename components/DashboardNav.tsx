"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, QrCode, LogOut, Menu, X, UserCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/check-in", label: "Check-In", icon: QrCode },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-[rgba(45,55,72,0.08)] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[8px] bg-[#2C4C3B] flex items-center justify-center">
                <span className="text-white text-xs font-bold">T</span>
              </div>
              <span style={{ fontWeight: 700, color: "#2D3748", fontSize: "1rem", letterSpacing: "0.05em" }}>
                TixFlow
              </span>
              <span className="text-[#6B7280] text-xs ml-1">Organizer</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-[8px] transition-colors text-sm font-medium ${
                    pathname === href
                      ? "bg-[#2C4C3B]/10 text-[#2C4C3B]"
                      : "text-[#6B7280] hover:text-[#2D3748] hover:bg-[#F9F8F6]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F9F8F6]">
                <UserCircle className="w-4 h-4 text-[#2C4C3B]" />
                <span className="text-[#2D3748] text-sm" style={{ fontWeight: 600 }}>{user.name}</span>
              </div>
            )}
            <button
              onClick={logout}
              className="p-2 text-[#6B7280] hover:text-[#DC2626] hover:bg-[#DC2626]/5 rounded-[8px] transition-colors"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-[#6B7280] hover:bg-[#F9F8F6] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden pt-4 pb-2 border-t border-[rgba(45,55,72,0.08)] mt-2 space-y-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
                  pathname === href
                    ? "text-[#2C4C3B] bg-[#2C4C3B]/10"
                    : "text-[#6B7280] hover:text-[#2D3748] hover:bg-[#F1F5F0]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span style={{ fontWeight: 600 }}>{label}</span>
              </Link>
            ))}
            {user && (
              <div className="flex items-center gap-2 px-3 py-3">
                <UserCircle className="w-4 h-4 text-[#2C4C3B]" />
                <span className="text-[#2D3748] text-sm" style={{ fontWeight: 600 }}>{user.name}</span>
              </div>
            )}
            <button
              onClick={() => { logout(); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span style={{ fontWeight: 600 }}>Sign out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
