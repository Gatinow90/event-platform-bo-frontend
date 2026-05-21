"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B] flex items-center justify-center">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <span style={{ fontWeight: 700, color: '#2D3748', fontSize: '1.5rem', letterSpacing: '0.05em' }}>
              TixFlow
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#2D3748' }}>Organizer Portal</h1>
          <p className="text-[#6B7280] mt-2">Sign in to manage your events</p>
        </div>

        <div className="bg-white rounded-[16px] border border-[rgba(45,55,72,0.08)] p-8">
          {error && (
            <div className="mb-4 p-3 rounded-[10px] bg-[#D97757]/10 border border-[#D97757]/20">
              <p className="text-[#D97757] text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm mb-2" style={{ fontWeight: 500, color: '#2D3748' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="organizer@example.com"
                className="w-full px-4 py-3 rounded-[12px] border border-[rgba(45,55,72,0.12)] bg-[#F9F8F6] focus:outline-none focus:ring-2 focus:ring-[#2C4C3B]/20 focus:border-[#2C4C3B] transition-all"
              />
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ fontWeight: 500, color: '#2D3748' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-[12px] border border-[rgba(45,55,72,0.12)] bg-[#F9F8F6] focus:outline-none focus:ring-2 focus:ring-[#2C4C3B]/20 focus:border-[#2C4C3B] transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[12px] bg-[#2C4C3B] text-white hover:bg-[#234032] transition-colors disabled:opacity-60"
              style={{ fontWeight: 600 }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-[#6B7280] text-xs">
          Test: organizer@tixflow.com / password123
        </p>
      </div>
    </div>
  );
}
