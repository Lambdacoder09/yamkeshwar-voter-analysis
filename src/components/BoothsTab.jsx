import React from 'react';
import { Search, FileText } from 'lucide-react';
import { TIER_COLORS } from '../constants/electoral';

const NOTE_BADGE = {
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'At Risk': 'bg-amber-50 text-amber-800 border-amber-200',
  'Action Needed': 'bg-rose-50 text-rose-700 border-rose-200',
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
    <div className="space-y-3 sm:space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3 shadow-xs">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 sm:top-3" />
          <input
            type="text"
            placeholder="Search booth #, English or Hindi name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white"
          />
        </div>
        <select
          value={clusterFilter}
          onChange={(e) => setClusterFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:bg-white"
        >
          <option value="ALL">All 8 Clusters</option>
          {clusters.map((c) => (
            <option key={c.cluster} value={c.cluster}>{c.cluster}</option>
          ))}
        </select>
        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:bg-white"
        >
          <option value="ALL">All Strategy Tiers</option>
          {Object.keys(TIER_COLORS).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={winnerFilter}
          onChange={(e) => setWinnerFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:bg-white"
        >
          <option value="ALL">All Outcomes ({booths.length})</option>
          <option value="INC_22">INC Won 2022 (25)</option>
          <option value="INC_24">INC Won 2024 (15)</option>
          <option value="CLOSE_22">Close 2022 (Margin ≤35)</option>
          <option value="VOTE_CUTTER">Vote-Cutter Lost 2024 (≤ Oth+NOTA) [5]</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filteredBooths.length}</strong> booths • Tap any booth for details
          </span>
          <span>Negative margin = INC Lead</span>
        </div>

        {/* Mobile TWA Card List */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredBooths.map((b) => {
            const incDelta = b.y2024 ? b.y2024.inc - b.y2022.inc : null;
            const note = fieldNotesMap[b.sno_2022];
            return (
              <button
                key={b.sno_2022}
                onClick={() => onSelectBooth(b)}
                className="w-full text-left p-3.5 hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs text-slate-400">#{b.sno_2022}</span>
                      <p className="text-sm font-semibold text-slate-900 truncate">{b.name_en}</p>
                      {note && (
                        <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border font-medium ${NOTE_BADGE[note.status] || NOTE_BADGE.Verified}`}>
                          <FileText className="w-2.5 h-2.5" />
                          {note.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{b.name_hi}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded border font-medium truncate ${TIER_COLORS[b.strategy_tier]}`}>
                    {b.strategy_tier}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs pt-0.5">
                  <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                    <p className="text-[10px] text-slate-400">22 INC/BJP</p>
                    <p className="font-semibold text-slate-800">
                      <span className="text-sky-600">{b.y2022.inc}</span>
                      <span className="text-slate-300">/</span>
                      <span className="text-orange-600">{b.y2022.bjp}</span>
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                    <p className="text-[10px] text-slate-400">22 Margin</p>
                    <p className={`font-semibold ${b.y2022.margin < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                    <p className="text-[10px] text-slate-400">24 Margin</p>
                    <p className={`font-semibold ${!b.y2024 ? 'text-slate-400' : b.y2024.margin < 0 ? 'text-emerald-600' : b.y2024.margin === 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                      {b.y2024 ? (b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin) : '—'}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                    <p className="text-[10px] text-slate-400">INC Δ</p>
                    <p className={`font-semibold ${incDelta === null ? 'text-slate-400' : incDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {incDelta === null ? '—' : incDelta >= 0 ? `+${incDelta}` : incDelta}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto max-h-[600px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th onClick={() => toggleSort('sno_2022')} className="px-3 py-3 cursor-pointer hover:text-slate-900">#</th>
                <th className="px-3 py-3">Polling Station</th>
                <th className="px-3 py-3">Tier</th>
                <th onClick={() => toggleSort('inc_22')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">22 INC</th>
                <th className="px-3 py-3 text-right">22 BJP</th>
                <th onClick={() => toggleSort('margin_22')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">22 Margin</th>
                <th onClick={() => toggleSort('total_24')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">24 Total</th>
                <th onClick={() => toggleSort('margin_24')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">24 Margin</th>
                <th onClick={() => toggleSort('inc_drop')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">INC Δ (22→24)</th>
                <th onClick={() => toggleSort('others_24')} className="px-3 py-3 text-right cursor-pointer hover:text-slate-900">24 Oth+NOTA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBooths.map((b) => {
                const incDelta = b.y2024 ? b.y2024.inc - b.y2022.inc : null;
                const note = fieldNotesMap[b.sno_2022];
                return (
                  <tr
                    key={b.sno_2022}
                    onClick={() => onSelectBooth(b)}
                    className="hover:bg-slate-50 cursor-pointer transition"
                  >
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-500">{b.sno_2022}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">{b.name_en}</p>
                        {note && (
                          <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border font-medium ${NOTE_BADGE[note.status] || NOTE_BADGE.Verified}`}>
                            <FileText className="w-2.5 h-2.5" />
                            {note.status}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{b.name_hi}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[11px] px-2 py-0.5 rounded border font-medium whitespace-nowrap ${TIER_COLORS[b.strategy_tier]}`}>
                        {b.strategy_tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-sky-600">{b.y2022.inc}</td>
                    <td className="px-3 py-2.5 text-right text-orange-600">{b.y2022.bjp}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${b.y2022.margin < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700">{b.y2024 ? b.y2024.total : 'Merged'}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${!b.y2024 ? 'text-slate-400' : b.y2024.margin < 0 ? 'text-emerald-600' : b.y2024.margin === 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                      {b.y2024 ? (b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin) : '—'}
                    </td>
                    <td className={`px-3 py-2.5 text-right text-xs font-medium ${incDelta === null ? 'text-slate-400' : incDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {incDelta === null ? '—' : incDelta >= 0 ? `+${incDelta}` : incDelta}
                    </td>
                    <td className="px-3 py-2.5 text-right text-amber-700 font-medium">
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
