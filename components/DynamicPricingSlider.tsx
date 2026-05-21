"use client";

import { useState } from "react";
import { Sparkles, TrendingUp, Clock } from "lucide-react";

export function DynamicPricingSlider() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [demandMultiplier, setDemandMultiplier] = useState(1.0);

  const basePrice = 45;
  const adjustedPrice = basePrice * demandMultiplier;

  const getPredictedSelloutTime = () => {
    if (demandMultiplier <= 1.0) return "12 days";
    if (demandMultiplier <= 1.2) return "8 days";
    if (demandMultiplier <= 1.5) return "5 days";
    return "3 days";
  };

  const getRevenueImpact = () => {
    const baseRevenue = basePrice * 500;
    const projectedRevenue = adjustedPrice * 500;
    const increase = projectedRevenue - baseRevenue;
    return increase > 0 ? `+$${increase.toLocaleString()}` : "$0";
  };

  return (
    <div className="bg-white p-6 rounded-[14px] border border-[rgba(45,55,72,0.08)]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D97757]" />
          <h3 style={{ fontWeight: 600, color: '#2D3748' }}>AI Dynamic Pricing</h3>
        </div>

        <button
          onClick={() => setIsEnabled(!isEnabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            isEnabled ? 'bg-[#2C4C3B]' : 'bg-[#E8E6E3]'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {isEnabled ? (
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[#6B7280]" style={{ fontSize: '0.875rem' }}>
                Demand Sensitivity
              </label>
              <span style={{ fontWeight: 700, color: '#2C4C3B' }}>
                {demandMultiplier.toFixed(1)}x
              </span>
            </div>

            <input
              type="range"
              min="0.8"
              max="2.0"
              step="0.1"
              value={demandMultiplier}
              onChange={(e) => setDemandMultiplier(parseFloat(e.target.value))}
              className="w-full h-2 bg-[#E8E6E3] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#2C4C3B] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#2C4C3B] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
            />

            <div className="flex justify-between mt-2">
              <span className="text-[#6B7280]" style={{ fontSize: '0.75rem' }}>Conservative</span>
              <span className="text-[#6B7280]" style={{ fontSize: '0.75rem' }}>Aggressive</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[#F9F8F6] rounded-[12px]">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-[#2C4C3B]" />
                <span className="text-[#6B7280]" style={{ fontSize: '0.75rem' }}>
                  Adjusted Price
                </span>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2C4C3B' }}>
                ${adjustedPrice.toFixed(2)}
              </div>
              <p className="text-[#6B7280] mt-1" style={{ fontSize: '0.75rem' }}>
                from ${basePrice}
              </p>
            </div>

            <div className="p-4 bg-[#F9F8F6] rounded-[12px]">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-[#D97757]" />
                <span className="text-[#6B7280]" style={{ fontSize: '0.75rem' }}>
                  Predicted Sellout
                </span>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#D97757' }}>
                {getPredictedSelloutTime()}
              </div>
              <p className="text-[#6B7280] mt-1" style={{ fontSize: '0.75rem' }}>
                estimated
              </p>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-br from-[#2C4C3B]/5 to-[#D97757]/5 rounded-[12px] border border-[rgba(45,55,72,0.08)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#6B7280]" style={{ fontSize: '0.875rem' }}>
                  Projected Revenue Impact
                </p>
                <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#2C4C3B' }}>
                  {getRevenueImpact()}
                </p>
              </div>
              <Sparkles className="w-8 h-8 text-[#D97757] opacity-50" />
            </div>
          </div>

          <div className="p-3 bg-[#D97757]/5 border border-[#D97757]/20 rounded-[10px]">
            <p className="text-[#D97757]" style={{ fontSize: '0.75rem' }}>
              AI continuously adjusts pricing based on demand signals, weather forecasts, and social media trends
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#E8E6E3] flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-[#6B7280]" />
          </div>
          <p style={{ fontWeight: 500, color: '#2D3748' }}>Dynamic Pricing Disabled</p>
          <p className="text-[#6B7280] mt-1" style={{ fontSize: '0.875rem' }}>
            Enable to optimize revenue with AI-powered pricing
          </p>
        </div>
      )}
    </div>
  );
}
