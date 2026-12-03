import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { TIER_COLORS } from '../constants/electoral';

export default function OverviewTab({ clusters, tierStats, onSelectTier }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Cluster-Wise Vote Comparison (2022 vs 2024)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Balli/Thalnadi (46.0% INC) and Dugadda/Dwarikhal (42.2% INC) are Congress&apos;s strongest belts
              </p>
            </div>
          </div>
          <div className="h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={clusters} margin={{ top: 8, right: 8, left: -12, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="cluster"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  angle={-22}
                  textAnchor="end"
                  interval={0}
                  height={64}
                />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    color: '#0f172a',
                    borderRadius: 10,
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="bjp_2022" name="BJP 2022" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inc_2022" name="INC 2022" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bjp_2024" name="BJP 2024" fill="#fdba74" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inc_2024" name="INC 2024" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">Booth Strategy Segmentation</h2>
            <p className="text-xs text-slate-500 mb-3 sm:mb-4">175 booths classified by 2022–2024 competitiveness</p>
            <div className="space-y-2">
              {tierStats.map((t) => (
                <button
                  key={t.tier}
                  onClick={() => onSelectTier(t.tier)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100/70 transition flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className={`text-[11px] sm:text-xs px-2 py-0.5 rounded border font-medium truncate ${TIER_COLORS[t.tier] || 'text-slate-700'}`}>
                    {t.tier}
                  </span>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    {t.count} <span className="text-xs font-normal text-slate-500">booths</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">Tap any tier to inspect its booths in the Explorer.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900">8-Cluster Performance Matrix</h2>
          <span className="text-[11px] sm:text-xs text-slate-500 shrink-0">By 2022 INC %</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 whitespace-nowrap">Cluster / Belt</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">Booths</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">2022 BJP</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">2022 INC</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">22 INC %</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">22 Margin</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">24 INC %</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">24 Margin</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right whitespace-nowrap">Won (22/24)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...clusters]
                .sort((a, b) => b.inc_pct_2022 - a.inc_pct_2022)
                .map((c) => (
                  <tr key={c.cluster} className="hover:bg-slate-50">
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 font-medium text-slate-900 whitespace-nowrap">{c.cluster}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-slate-600">{c.booths_2022}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-orange-600">{c.bjp_2022.toLocaleString()}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-sky-600 font-semibold">{c.inc_2022.toLocaleString()}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right font-semibold text-sky-700">{c.inc_pct_2022}%</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-rose-600">+{c.margin_2022.toLocaleString()}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-slate-600">{c.inc_pct_2024}%</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-rose-600">+{c.margin_2024.toLocaleString()}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right text-emerald-700 font-medium whitespace-nowrap">
                      {c.inc_won_2022} / {c.inc_won_2024}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
