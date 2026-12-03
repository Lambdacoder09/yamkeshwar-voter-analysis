import React from 'react';
import { Search, FileText } from 'lucide-react';
import { TIER_COLORS } from '../constants/electoral';

const NOTE_BADGE = {
  Verified: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'At Risk': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Action Needed': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function BoothsTab({
  booths,
  filteredBooths,
  clusters,
  search,
  setSearch,
  clusterFilter,
  setClusterFilter,
  tierFilter,
  setTierFilter,
  winnerFilter,
  setWinnerFilter,
  toggleSort,
  onSelectBooth,
  fieldNotesMap,
}) {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search booth #, English or Hindi name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={clusterFilter}
          onChange={(e) => setClusterFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="ALL">All 8 Clusters</option>
          {clusters.map((c) => (
            <option key={c.cluster} value={c.cluster}>{c.cluster}</option>
          ))}
        </select>
        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="ALL">All Strategy Tiers</option>
          {Object.keys(TIER_COLORS).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={winnerFilter}
          onChange={(e) => setWinnerFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="ALL">All Outcomes ({booths.length})</option>
          <option value="INC_22">INC Won 2022 (25)</option>
          <option value="INC_24">INC Won 2024 (15)</option>
          <option value="CLOSE_22">Close 2022 (Margin ≤35)</option>
        </select>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing <strong className="text-white">{filteredBooths.length}</strong> booths • Click any row for 2022 vs 2024 breakdown &amp; field notes
          </span>
          <span>Negative margin = INC Lead</span>
        </div>
        <div className="overflow-x-auto max-h-[600px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-950 text-xs uppercase text-slate-400 sticky top-0 z-10">
              <tr>
                <th onClick={() => toggleSort('sno_2022')} className="px-3 py-3 cursor-pointer hover:text-white">#</th>
                <th className="px-3 py-3">Polling Station</th>
                <th className="px-3 py-3">Tier</th>
                <th onClick={() => toggleSort('inc_22')} className="px-3 py-3 text-right cursor-pointer hover:text-white">22 INC</th>
                <th className="px-3 py-3 text-right">22 BJP</th>
                <th onClick={() => toggleSort('margin_22')} className="px-3 py-3 text-right cursor-pointer hover:text-white">22 Margin</th>
                <th onClick={() => toggleSort('total_24')} className="px-3 py-3 text-right cursor-pointer hover:text-white">24 Total</th>
                <th onClick={() => toggleSort('margin_24')} className="px-3 py-3 text-right cursor-pointer hover:text-white">24 Margin</th>
                <th onClick={() => toggleSort('inc_drop')} className="px-3 py-3 text-right cursor-pointer hover:text-white">INC Δ (22→24)</th>
                <th onClick={() => toggleSort('others_24')} className="px-3 py-3 text-right cursor-pointer hover:text-white">24 Oth+NOTA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredBooths.map((b) => {
                const incDelta = b.y2024 ? b.y2024.inc - b.y2022.inc : null;
                const note = fieldNotesMap[b.sno_2022];
                return (
                  <tr
                    key={b.sno_2022}
                    onClick={() => onSelectBooth(b)}
                    className="hover:bg-slate-800/50 cursor-pointer transition"
                  >
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-400">{b.sno_2022}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-white">{b.name_en}</p>
                        {note && (
                          <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border ${NOTE_BADGE[note.status] || NOTE_BADGE.Verified}`}>
                            <FileText className="w-2.5 h-2.5" />
                            {note.status}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{b.name_hi}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[11px] px-2 py-0.5 rounded border whitespace-nowrap ${TIER_COLORS[b.strategy_tier]}`}>
                        {b.strategy_tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-sky-400">{b.y2022.inc}</td>
                    <td className="px-3 py-2.5 text-right text-orange-400">{b.y2022.bjp}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${b.y2022.margin < 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-300">{b.y2024 ? b.y2024.total : 'Merged'}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${!b.y2024 ? 'text-slate-500' : b.y2024.margin < 0 ? 'text-emerald-400' : b.y2024.margin === 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                      {b.y2024 ? (b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin) : '—'}
                    </td>
                    <td className={`px-3 py-2.5 text-right text-xs font-medium ${incDelta === null ? 'text-slate-500' : incDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {incDelta === null ? '—' : incDelta >= 0 ? `+${incDelta}` : incDelta}
                    </td>
                    <td className="px-3 py-2.5 text-right text-amber-300">
                      {b.y2024 ? b.y2024.others + b.y2024.nota : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
