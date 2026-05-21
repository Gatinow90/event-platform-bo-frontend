"use client";

import { QrCode, CheckCircle2, XCircle, Search, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getMyEvents, getCheckInStats, getRecentCheckIns } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface CheckInEntry {
  id: string;
  name: string;
  ticketType: string;
  checkInTime: string;
  status: "success" | "duplicate" | "invalid";
}

export function CheckInPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [recentCheckIns, setRecentCheckIns] = useState<CheckInEntry[]>([]);
  const [checkedIn, setCheckedIn] = useState(0);
  const [totalCapacity, setTotalCapacity] = useState(0);
  const [eventName, setEventName] = useState("Summer Music Festival 2026");
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) { router.push("/login"); return; }
    if (!user) return;

    getMyEvents()
      .then(async (events) => {
        const evt = events[0];
        if (!evt) return;
        setEventName(evt.title);
        setTotalCapacity(evt.ticketTiers?.reduce((s: number, t: any) => s + t.capacity, 0) ?? 0);

        const [stats, recent] = await Promise.all([
          getCheckInStats(evt.id).catch(() => 0),
          getRecentCheckIns(evt.id).catch(() => []),
        ]);
        setCheckedIn(stats as number);
        setRecentCheckIns(
          (recent as any[]).map((entry) => ({
            id: entry.id,
            name: entry.user?.name ?? "Unknown",
            ticketType: entry.order?.items?.[0]?.ticketTier?.name ?? "General",
            checkInTime: new Date(entry.checkedInAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            }),
            status: "success" as const,
          }))
        );
      })
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, isLoading]);

  const percentageCheckedIn = totalCapacity ? Math.round((checkedIn / totalCapacity) * 100) : 0;

  const filtered = recentCheckIns.filter(
    (e) =>
      !searchQuery ||
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#2C4C3B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F8F6]">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        <div className="bg-gradient-to-br from-[#2C4C3B] to-[#234032] p-8 rounded-[16px] text-white mb-8">
          <h1 className="tracking-wide mb-2" style={{ fontSize: "2rem", fontWeight: 700 }}>
            Event Check-In
          </h1>
          <p className="opacity-90">{eventName}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-[#2C4C3B]" />
              <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Checked In</span>
            </div>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: "#2C4C3B" }}>{checkedIn}</div>
          </div>

          <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-[#D97757]" />
              <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Entry Rate</span>
            </div>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: "#D97757" }}>{percentageCheckedIn}%</div>
          </div>

          <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
            <div className="flex items-center gap-2 mb-2">
              <QrCode className="w-5 h-5 text-[#2D3748]" />
              <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Remaining</span>
            </div>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: "#2D3748" }}>{totalCapacity - checkedIn}</div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[14px] border border-[rgba(45,55,72,0.08)] mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-full max-w-[256px] mx-auto aspect-square bg-gradient-to-br from-[#2C4C3B]/5 to-[#D97757]/5 rounded-[16px] border-2 border-dashed border-[rgba(45,55,72,0.15)] flex items-center justify-center">
              <div className="text-center">
                <QrCode className="w-16 h-16 text-[#2C4C3B] mx-auto mb-4" />
                <p style={{ fontWeight: 600, color: "#2D3748" }}>Scan QR Code</p>
                <p className="text-[#6B7280] mt-1" style={{ fontSize: "0.875rem" }}>Point camera at ticket</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or ticket ID..."
              className="w-full pl-12 pr-4 py-4 rounded-[12px] border border-[rgba(45,55,72,0.08)] bg-[#F9F8F6] focus:outline-none focus:ring-2 focus:ring-[#2C4C3B]/20 focus:border-[#2C4C3B] transition-all"
              style={{ fontSize: "1rem" }}
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
          <h3 className="mb-4" style={{ fontWeight: 600, color: "#2D3748" }}>Recent Check-Ins</h3>

          {filtered.length === 0 ? (
            <p className="text-center py-8 text-[#6B7280]" style={{ fontWeight: 500 }}>
              {checkedIn === 0 ? "No check-ins yet." : "No results match your search."}
            </p>
          ) : (
            <div className="space-y-3">
              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 rounded-[10px] border border-[rgba(45,55,72,0.08)]"
                >
                  <div className="flex items-center gap-4">
                    {entry.status === "success" ? (
                      <CheckCircle2 className="w-6 h-6 text-[#2C4C3B]" />
                    ) : entry.status === "duplicate" ? (
                      <XCircle className="w-6 h-6 text-[#D97757]" />
                    ) : (
                      <XCircle className="w-6 h-6 text-[#DC2626]" />
                    )}
                    <div>
                      <p style={{ fontWeight: 600, color: "#2D3748" }}>{entry.name}</p>
                      <p className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>
                        {entry.ticketType} · {entry.checkInTime}
                      </p>
                    </div>
                  </div>

                  {entry.status === "success" && (
                    <div
                      className="px-3 py-1 bg-[#2C4C3B]/10 text-[#2C4C3B] rounded-full"
                      style={{ fontSize: "0.75rem", fontWeight: 600 }}
                    >
                      VALID
                    </div>
                  )}
                  {entry.status === "duplicate" && (
                    <div
                      className="px-3 py-1 bg-[#D97757]/10 text-[#D97757] rounded-full"
                      style={{ fontSize: "0.75rem", fontWeight: 600 }}
                    >
                      DUPLICATE
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
