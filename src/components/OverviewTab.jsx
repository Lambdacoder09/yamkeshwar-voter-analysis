import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { TIER_COLORS } from '../constants/electoral';

export default function OverviewTab({ clusters, tierStats, onSelectTier }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Cluster-Wise Vote Comparison (2022 vs 2024)</h2>
              <p className="text-xs text-slate-400">
                Balli/Thalnadi (46.0% INC) and Dugadda/Dwarikhal (42.2% INC) are Congress&apos;s strongest belts
              </p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={clusters} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="cluster"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  angle={-18}
                  textAnchor="end"
                  interval={0}
                  height={60}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="bjp_2022" name="BJP 2022" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inc_2022" name="INC 2022" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bjp_2024" name="BJP 2024" fill="#ea580c" opacity={0.65} radius={[4, 4, 0, 0]} />
                <Bar dataKey="inc_2024" name="INC 2024" fill="#0284c7" opacity={0.85} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Booth Strategy Segmentation</h2>
            <p className="text-xs text-slate-400 mb-4">175 booths classified by 2022–2024 competitiveness</p>
            <div className="space-y-2.5">
              {tierStats.map((t) => (
                <button
                  key={t.tier}
                  onClick={() => onSelectTier(t.tier)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-600 transition flex items-center justify-between cursor-pointer"
                >
                  <span className={`text-xs px-2 py-0.5 rounded border ${TIER_COLORS[t.tier] || 'text-slate-300'}`}>
                    {t.tier}
                  </span>
                  <span className="text-sm font-bold text-white">
                    {t.count} <span className="text-xs font-normal text-slate-400">booths</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Click any tier to inspect its booths in the Explorer.</p>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">8-Cluster Performance Matrix</h2>
          <span className="text-xs text-slate-400">Sorted by 2022 INC Vote Share %</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Cluster / Belt</th>
                <th className="px-4 py-3 text-right">Booths</th>
                <th className="px-4 py-3 text-right">2022 BJP</th>
                <th className="px-4 py-3 text-right">2022 INC</th>
                <th className="px-4 py-3 text-right">2022 INC %</th>
                <th className="px-4 py-3 text-right">2022 Margin</th>
                <th className="px-4 py-3 text-right">2024 INC %</th>
                <th className="px-4 py-3 text-right">2024 Margin</th>
                <th className="px-4 py-3 text-right">INC Won (22/24)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {[...clusters]
                .sort((a, b) => b.inc_pct_2022 - a.inc_pct_2022)
                .map((c) => (
                  <tr key={c.cluster} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-white">{c.cluster}</td>
                    <td className="px-4 py-3 text-right text-slate-300">{c.booths_2022}</td>
                    <td className="px-4 py-3 text-right text-orange-400">{c.bjp_2022.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-sky-400 font-semibold">{c.inc_2022.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-semibold text-sky-300">{c.inc_pct_2022}%</td>
                    <td className="px-4 py-3 text-right text-rose-400">+{c.margin_2022.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-slate-300">{c.inc_pct_2024}%</td>
                    <td className="px-4 py-3 text-right text-rose-400">+{c.margin_2024.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-emerald-400 font-medium">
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
