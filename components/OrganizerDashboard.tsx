"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  TrendingUp, Users, DollarSign, Calendar, Sparkles, MessageCircle,
  Flag, Pin, Trash2, Eye, Lock, AlertTriangle, ShoppingBag, Plus, Edit,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DynamicPricingSlider } from "./DynamicPricingSlider";
import { getMyEvents, getEventMerch, getCommunityReports, toggleMerch, resolveReport, generateCopy } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface CommunitySettings {
  allowUserPosts: boolean;
  requireModeration: boolean;
  allowComments: boolean;
  allowAnonymous: boolean;
}

const revenueData = [
  { date: "Apr 20", revenue: 1200 },
  { date: "Apr 21", revenue: 2100 },
  { date: "Apr 22", revenue: 3500 },
  { date: "Apr 23", revenue: 4200 },
  { date: "Apr 24", revenue: 5800 },
  { date: "Apr 25", revenue: 7200 },
  { date: "Apr 26", revenue: 8900 },
  { date: "Apr 27", revenue: 11500 },
];

export function OrganizerDashboard() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "merchandise" | "community">("overview");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [event, setEvent] = useState<any>(null);
  const [merchandise, setMerchandise] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [settings, setSettings] = useState<CommunitySettings>({
    allowUserPosts: true,
    requireModeration: false,
    allowComments: true,
    allowAnonymous: false,
  });

  useEffect(() => {
    if (!isLoading && !user) { router.push("/login"); return; }
    if (!user) return;

    getMyEvents()
      .then(async (events) => {
        const evt = events[0];
        if (!evt) return;
        setEvent(evt);
        const [m, r] = await Promise.all([
          getEventMerch(evt.id).catch(() => []),
          getCommunityReports(evt.id).catch(() => []),
        ]);
        setMerchandise(m);
        setReports(r);
      })
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, isLoading]);

  const totalSold = event?.ticketTiers?.reduce((s: number, t: any) => s + t.sold, 0) ?? 0;
  const totalCapacity = event?.ticketTiers?.reduce((s: number, t: any) => s + t.capacity, 0) ?? 0;
  const totalRevenue = event?.ticketTiers?.reduce((s: number, t: any) => s + t.price * t.sold, 0) ?? 0;
  const daysUntil = event
    ? Math.max(0, Math.ceil((new Date(event.startDate).getTime() - Date.now()) / 86400000))
    : 0;

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim() || !event) return;
    setAiLoading(true);
    try {
      const { result } = await generateCopy(aiPrompt, { title: event.title, date: event.startDate, venue: event.venue });
      setAiResult(result);
    } catch {
      setAiResult('"Experience an unforgettable evening of live music under the summer sky. Limited tickets — grab yours now! #TixFlow"');
    } finally {
      setAiLoading(false);
    }
  };

  const handleResolveReport = async (id: string, action: "remove" | "dismiss") => {
    if (!event) return;
    try {
      await resolveReport(event.id, id, action);
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch { /* no-op */ }
  };

  const handleToggleMerch = async (id: string) => {
    if (!event) return;
    try {
      await toggleMerch(event.id, id);
      setMerchandise((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item))
      );
    } catch { /* no-op */ }
  };

  const handleToggleSetting = (key: keyof CommunitySettings) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#2C4C3B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F8F6]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="mb-8">
          <h1 className="tracking-wide mb-2" style={{ fontSize: "2rem", fontWeight: 600, color: "#2D3748" }}>
            Organizer Dashboard
          </h1>
          <p className="text-[#6B7280]">
            {event ? `Managing: ${event.title}` : "Manage your event, merchandise, and community"}
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[rgba(45,55,72,0.08)] mb-8 overflow-hidden">
          <div className="flex border-b border-[rgba(45,55,72,0.08)]">
            {(["overview", "merchandise", "community"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 transition-colors ${
                  activeTab === tab
                    ? "bg-[#2C4C3B]/5 text-[#2C4C3B] border-b-2 border-[#2C4C3B]"
                    : "text-[#6B7280] hover:bg-[#F9F8F6]"
                }`}
                style={{ fontWeight: 500 }}
              >
                {tab === "overview" ? "Overview & Analytics" : tab === "merchandise" ? "Merchandise" : "Community Admin"}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Total Revenue</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  ${totalRevenue.toLocaleString()}
                </div>
                <div className="flex items-center gap-1 mt-2 text-[#2C4C3B]" style={{ fontSize: "0.875rem" }}>
                  <TrendingUp className="w-4 h-4" />
                  <span>Live</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[10px] bg-[#D97757]/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#D97757]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Tickets Sold</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>{totalSold}</div>
                <div className="text-[#6B7280] mt-2" style={{ fontSize: "0.875rem" }}>
                  of {totalCapacity} capacity
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Days Until Event</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>{daysUntil}</div>
                <div className="text-[#6B7280] mt-2" style={{ fontSize: "0.875rem" }}>
                  {event ? new Date(event.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[10px] bg-[#D97757]/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-[#D97757]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Fill Rate</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  {totalCapacity ? Math.round((totalSold / totalCapacity) * 100) : 0}%
                </div>
                <div className="text-[#6B7280] mt-2" style={{ fontSize: "0.875rem" }}>of total capacity</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                  <h3 className="mb-6" style={{ fontWeight: 600, color: "#2D3748" }}>Revenue Velocity</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,55,72,0.08)" />
                      <XAxis dataKey="date" stroke="#6B7280" style={{ fontSize: "0.75rem" }} />
                      <YAxis stroke="#6B7280" style={{ fontSize: "0.75rem" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid rgba(45,55,72,0.08)",
                          borderRadius: "12px",
                          padding: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#2C4C3B"
                        strokeWidth={3}
                        dot={{ fill: "#2C4C3B", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                  <h3 className="mb-4" style={{ fontWeight: 600, color: "#2D3748" }}>Ticket Breakdown</h3>
                  <div className="space-y-4">
                    {event?.ticketTiers?.map((tier: any) => (
                      <div key={tier.id} className="flex items-center justify-between p-4 bg-[#F9F8F6] rounded-[12px]">
                        <div>
                          <p style={{ fontWeight: 500, color: "#2D3748" }}>{tier.name}</p>
                          <p className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>
                            ${tier.price} · {tier.sold} of {tier.capacity} sold
                          </p>
                        </div>
                        <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#2C4C3B" }}>
                          ${(tier.price * tier.sold).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <DynamicPricingSlider />

                <div className="bg-gradient-to-br from-[#2C4C3B] to-[#234032] p-6 rounded-[14px] text-white">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5" />
                    <h3 style={{ fontWeight: 600 }}>AI Copilot</h3>
                  </div>
                  <p className="mb-4 opacity-90" style={{ fontSize: "0.875rem" }}>
                    Generate event copy, social assets, or get insights instantly.
                  </p>
                  <div className="space-y-3">
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g., Write a compelling Instagram caption..."
                      className="w-full px-4 py-3 rounded-[12px] bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 resize-none"
                      rows={3}
                    />
                    <button
                      onClick={handleAiGenerate}
                      disabled={aiLoading}
                      className="w-full bg-white text-[#2C4C3B] py-3 rounded-[12px] hover:bg-white/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                      style={{ fontWeight: 600 }}
                    >
                      <Sparkles className="w-4 h-4" />
                      {aiLoading ? "Generating..." : "Generate"}
                    </button>
                    {aiResult && (
                      <div className="p-4 bg-white/10 rounded-[12px] border border-white/20">
                        <p style={{ fontSize: "0.875rem" }}>{aiResult}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageCircle className="w-5 h-5 text-[#D97757]" />
                    <h3 style={{ fontWeight: 600, color: "#2D3748" }}>Quick Actions</h3>
                  </div>
                  <div className="space-y-2">
                    <button className="w-full text-left px-4 py-3 rounded-[10px] border border-[rgba(45,55,72,0.08)] hover:bg-[#F9F8F6] transition-colors">
                      <p style={{ fontWeight: 500, color: "#2D3748", fontSize: "0.875rem" }}>Send update to attendees</p>
                    </button>
                    <button className="w-full text-left px-4 py-3 rounded-[10px] border border-[rgba(45,55,72,0.08)] hover:bg-[#F9F8F6] transition-colors">
                      <p style={{ fontWeight: 500, color: "#2D3748", fontSize: "0.875rem" }}>Download attendee list</p>
                    </button>
                    <button className="w-full text-left px-4 py-3 rounded-[10px] border border-[rgba(45,55,72,0.08)] hover:bg-[#F9F8F6] transition-colors">
                      <p style={{ fontWeight: 500, color: "#2D3748", fontSize: "0.875rem" }}>View refund requests</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "merchandise" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 600, color: "#2D3748" }}>Merchandise Management</h2>
                <p className="text-[#6B7280] mt-1">Manage products available at checkout</p>
              </div>
              <button
                className="px-6 py-3 bg-[#2C4C3B] text-white rounded-[10px] hover:bg-[#234032] transition-colors flex items-center gap-2"
                style={{ fontWeight: 600 }}
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Merch Revenue</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  ${merchandise.reduce((sum, item) => sum + item.price * (item.sold ?? 0), 0).toLocaleString()}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#D97757]/10 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-[#D97757]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Items Sold</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  {merchandise.reduce((sum, item) => sum + (item.sold ?? 0), 0)}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Active Products</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  {merchandise.filter((m) => m.isActive).length}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#D97757]/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-[#D97757]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Total Stock</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  {merchandise.reduce((sum, item) => sum + (item.stock ?? 0), 0)}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {merchandise.map((item: any) => (
                <div key={item.id} className="bg-white rounded-[14px] border border-[rgba(45,55,72,0.08)] overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className="w-20 h-20 rounded-[12px] bg-gradient-to-br from-[#2C4C3B]/10 to-[#D97757]/10 flex items-center justify-center flex-shrink-0"
                        style={{ fontSize: "2.5rem" }}
                      >
                        {item.imageEmoji ?? "🛍️"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-1">
                          <h3 style={{ fontWeight: 600, color: "#2D3748" }}>{item.name}</h3>
                          <button
                            onClick={() => handleToggleMerch(item.id)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              item.isActive ? "bg-[#2C4C3B]" : "bg-[#E8E6E3]"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                item.isActive ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>
                        <p className="text-[#6B7280] mb-3" style={{ fontSize: "0.875rem" }}>{item.description}</p>
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="text-[#6B7280]" style={{ fontSize: "0.75rem" }}>Price</p>
                            <p style={{ fontWeight: 700, color: "#2C4C3B", fontSize: "1.25rem" }}>${item.price}</p>
                          </div>
                          <div>
                            <p className="text-[#6B7280]" style={{ fontSize: "0.75rem" }}>Stock</p>
                            <p style={{ fontWeight: 600, color: "#2D3748" }}>{(item.stock ?? 0) - (item.sold ?? 0)}</p>
                          </div>
                          <div>
                            <p className="text-[#6B7280]" style={{ fontSize: "0.75rem" }}>Sold</p>
                            <p style={{ fontWeight: 600, color: "#2D3748" }}>{item.sold ?? 0}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="flex-1 px-4 py-2 border border-[rgba(45,55,72,0.08)] rounded-[8px] hover:bg-[#F9F8F6] transition-colors flex items-center justify-center gap-2"
                        style={{ fontSize: "0.875rem", fontWeight: 500 }}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      <button className="px-4 py-2 border border-[rgba(45,55,72,0.08)] text-[#DC2626] hover:bg-[#DC2626]/5 rounded-[8px] transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {merchandise.length === 0 && (
                <div className="col-span-2 text-center py-12 text-[#6B7280]" style={{ fontWeight: 500 }}>
                  No merchandise items yet. Add your first product!
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "community" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#D97757]/10 flex items-center justify-center">
                    <Flag className="w-5 h-5 text-[#D97757]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Pending Reports</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#D97757" }}>
                  {reports.filter((r) => r.status === "pending").length}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Total Reports</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>{reports.length}</div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Attendees</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>{totalSold}</div>
              </div>

              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[#2C4C3B]/10 flex items-center justify-center">
                    <Pin className="w-5 h-5 text-[#2C4C3B]" />
                  </div>
                  <span className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>Resolved</span>
                </div>
                <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2D3748" }}>
                  {reports.filter((r) => r.status !== "pending").length}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
              <h3 className="mb-6" style={{ fontWeight: 600, color: "#2D3748" }}>Community Permissions</h3>
              <div className="space-y-4">
                {([
                  { key: "allowUserPosts" as const, icon: MessageCircle, label: "Allow User Posts", desc: "Let attendees create new discussion posts" },
                  { key: "requireModeration" as const, icon: Eye, label: "Require Moderation", desc: "Review all posts before they go live" },
                  { key: "allowComments" as const, icon: MessageCircle, label: "Allow Comments", desc: "Enable comments and discussions on posts" },
                  { key: "allowAnonymous" as const, icon: Lock, label: "Anonymous Posting", desc: "Allow users to post without revealing identity" },
                ] as const).map(({ key, icon: Icon, label, desc }) => (
                  <div key={key} className="flex items-center justify-between p-4 rounded-[10px] border border-[rgba(45,55,72,0.08)]">
                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 text-[#2C4C3B] mt-0.5" />
                      <div>
                        <p style={{ fontWeight: 600, color: "#2D3748" }}>{label}</p>
                        <p className="text-[#6B7280]" style={{ fontSize: "0.875rem" }}>{desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleSetting(key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        settings[key] ? "bg-[#2C4C3B]" : "bg-[#E8E6E3]"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings[key] ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {reports.filter((r) => r.status === "pending").length > 0 && (
              <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
                <h3 className="mb-4" style={{ fontWeight: 600, color: "#2D3748" }}>Reported Content</h3>
                <div className="space-y-4">
                  {reports
                    .filter((r) => r.status === "pending")
                    .map((report: any) => (
                      <div key={report.id} className="p-6 rounded-[12px] border-2 border-[#D97757]/20 bg-[#D97757]/5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-[#D97757] flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className="px-2 py-0.5 bg-[#D97757] text-white rounded-full"
                                  style={{ fontSize: "0.65rem", fontWeight: 600 }}
                                >
                                  POST
                                </span>
                                <span style={{ fontWeight: 600, color: "#2D3748" }}>
                                  {report.reason}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-[#2D3748] mb-3 bg-white p-3 rounded-[8px]" style={{ fontSize: "0.875rem" }}>
                          {report.post?.content ?? ""}
                        </p>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleResolveReport(report.id, "remove")}
                            className="px-4 py-2 bg-[#DC2626] text-white rounded-[8px] hover:bg-[#DC2626]/90 transition-colors flex items-center gap-2"
                            style={{ fontSize: "0.875rem", fontWeight: 600 }}
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                          <button
                            onClick={() => handleResolveReport(report.id, "dismiss")}
                            className="px-4 py-2 border border-[rgba(45,55,72,0.08)] rounded-[8px] hover:bg-[#F9F8F6] transition-colors"
                            style={{ fontSize: "0.875rem", fontWeight: 500, color: "#6B7280" }}
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
