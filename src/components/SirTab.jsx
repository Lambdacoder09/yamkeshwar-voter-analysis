import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

const SIR_RATE = 0.084;

export default function SirTab({ booths, sirView, setSirView, onSelectBooth, onInspectVoteCutters }) {
  const sirBooths = booths
    .filter((b) => b.y2024 && b.y2024.total > 0)
    .map((b) => {
      const estSirDrop = Math.round(b.y2024.total * SIR_RATE);
      const absMargin24 = Math.abs(b.y2024.margin);
      const incHeldAtRisk = b.y2024.margin <= 0 && absMargin24 <= estSirDrop * 1.5;
      const narrowLossInSirZone = b.y2024.margin > 0 && b.y2024.margin <= estSirDrop;
      return { ...b, estSirDrop, absMargin24, incHeldAtRisk, narrowLossInSirZone };
    })
    .filter((b) => {
      if (sirView === 'INC_AT_RISK') return b.incHeldAtRisk;
      if (sirView === 'NARROW_LOSS') return b.narrowLossInSirZone;
      return b.incHeldAtRisk || b.narrowLossInSirZone;
    })
    .sort((a, b) => a.absMargin24 - b.absMargin24);

  const allCount = booths.filter(
    (b) =>
      b.y2024 &&
      b.y2024.total > 0 &&
      ((b.y2024.margin <= 0 && Math.abs(b.y2024.margin) <= Math.round(b.y2024.total * SIR_RATE) * 1.5) ||
        (b.y2024.margin > 0 && b.y2024.margin <= Math.round(b.y2024.total * SIR_RATE)))
  ).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-rose-200 rounded-xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm sm:text-base">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2>Reported SIR-Affected Seats in India (2025–2026)</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            In <strong className="text-slate-900">Uttarakhand</strong>, the next Assembly election is due in <strong className="text-slate-900">early 2027</strong> (no post-SIR election has been held yet). However, independent media data investigations (<em>The Wire</em>, <em>The Quint</em>, <em>The Reporters&apos; Collective</em>) analyzed the <strong className="text-slate-900">2025 Bihar Assembly Election</strong> (~68.66 lakh voters deleted, ~6% roll contraction) and flagged tight contests where <strong className="text-slate-900">final victory margins were smaller than local SIR deletions</strong>:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900">Valmiki Nagar (Bihar)</p>
              <p className="text-slate-600 mt-1">Flagged by <em>The Wire</em> among tight races where local SIR roll deletions outpaced the narrow margin.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900">Chanpatia (Bihar)</p>
              <p className="text-slate-600 mt-1">Flagged in post-poll data reviews as a razor-thin contest inside high-deletion SIR belts.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900">Forbesganj (Bihar)</p>
              <p className="text-slate-600 mt-1">Highlighted in <em>The Wire</em> analysis of narrow opposition losses vs. pre-poll SIR purges.</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Note: ECI &amp; NDA countered that SIR deletions were statutory ASDD cleanups and state-wide vote-share shifts drove the overall majority.
          </p>
        </div>

        <div className="bg-white border border-amber-200 rounded-xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm sm:text-base">
            <Info className="w-5 h-5 shrink-0" />
            <h2>36-Yamkeshwar Pre-2027 SIR Vulnerability Model</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Yamkeshwar recorded a net reduction of <strong className="text-slate-900">7,400+ voters (~8.4%)</strong> during the 2025–26 SIR. Because booth-wise SIR deletion PDFs are not in the local dataset, this view applies Yamkeshwar&apos;s verified <strong className="text-slate-900">8.4% SIR rate</strong> to each booth&apos;s 2024 polled total to flag booths where the <strong className="text-slate-900">margin is smaller than the estimated SIR drop</strong>—meaning targeted deletions can flip the booth unless protected via <strong className="text-slate-900">Form-6</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { id: 'ALL', label: `All Vulnerable (${allCount})` },
              { id: 'INC_AT_RISK', label: 'INC-Held at Risk' },
              { id: 'NARROW_LOSS', label: 'Narrow Loss (≤ 8.4% SIR)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSirView(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
                  sirView === f.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4 shadow-xs">
        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-sky-900">Vote-Cutter Impact: Seats &amp; Booths Lost Where Split Pool Exceeded Margin</h3>
          <p className="text-xs text-slate-700">
            <strong>Uttarakhand 2022 Seats:</strong> <strong>Srinagar</strong> (INC lost by 587 vs AAP/UKD/IND), <strong>Manglaur</strong> (INC lost by 598 vs AAP/IND; later won 2024 bypoll), and <strong>Tehri</strong> (INC lost by 951 vs third-party/IND).
          </p>
          <p className="text-xs text-slate-600">
            <strong>36-Yamkeshwar (2024):</strong> 5 booths lost by INC where <code className="px-1 py-0.5 rounded bg-white border border-sky-200 text-sky-800">Others + NOTA ≥ Margin</code> (#60 Thalnadi, #54 Jaurasi Talli, #78 UMS Timli, #127 Diuli, #126 Bhaun).
          </p>
        </div>
        {onInspectVoteCutters && (
          <button
            onClick={onInspectVoteCutters}
            className="shrink-0 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs cursor-pointer transition shadow-xs self-start md:self-center"
          >
            Inspect 5 Vote-Cutter Booths →
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{sirBooths.length}</strong> SIR-vulnerable booths
          </span>
          <span>Est. SIR = 8.4% of 2024 votes</span>
        </div>

        {/* Mobile TWA Card List */}
        <div className="md:hidden divide-y divide-slate-100">
          {sirBooths.map((b) => (
            <button
              key={b.sno_2022}
              onClick={() => onSelectBooth(b)}
              className="w-full text-left p-3.5 hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    <span className="font-mono text-xs text-slate-400 mr-1.5">#{b.sno_2022}</span>
                    {b.name_en}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{b.cluster}</p>
                </div>
                {b.incHeldAtRisk ? (
                  <span className="shrink-0 text-[10px] px-2 py-0.5 rounded border font-medium bg-rose-50 text-rose-700 border-rose-200">
                    INC At Risk
                  </span>
                ) : (
                  <span className="shrink-0 text-[10px] px-2 py-0.5 rounded border font-medium bg-amber-50 text-amber-800 border-amber-200">
                    Narrow Loss
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs pt-1">
                <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                  <p className="text-[10px] text-slate-400">22 Margin</p>
                  <p className={`font-semibold ${b.y2022.margin < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                  <p className="text-[10px] text-slate-400">24 Margin</p>
                  <p className={`font-semibold ${b.y2024.margin < 0 ? 'text-emerald-600' : b.y2024.margin === 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                  <p className="text-[10px] text-slate-400">SIR Drop</p>
                  <p className="font-bold text-rose-600">~{b.estSirDrop}</p>
                </div>
                <div className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100">
                  <p className="text-[10px] text-slate-400">24 INC</p>
                  <p className="font-semibold text-sky-600">{b.y2024.inc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto max-h-[520px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Polling Station</th>
                <th className="px-3 py-3">Risk Type</th>
                <th className="px-3 py-3 text-right">2022 Margin</th>
                <th className="px-3 py-3 text-right">2024 Margin</th>
                <th className="px-3 py-3 text-right">2024 Total</th>
                <th className="px-3 py-3 text-right">Est. 8.4% SIR Drop</th>
                <th className="px-3 py-3 text-right">2024 INC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sirBooths.map((b) => (
                <tr key={b.sno_2022} onClick={() => onSelectBooth(b)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">{b.sno_2022}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-slate-900">{b.name_en}</p>
                    <p className="text-xs text-slate-500">{b.cluster}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    {b.incHeldAtRisk ? (
                      <span className="text-[11px] px-2 py-0.5 rounded border font-medium bg-rose-50 text-rose-700 border-rose-200">
                        INC Lead At Risk (Form-6 Priority)
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded border font-medium bg-amber-50 text-amber-800 border-amber-200">
                        Narrow Loss ≤ SIR Drop
                      </span>
                    )}
                  </td>
                  <td className={`px-3 py-2.5 text-right font-semibold ${b.y2022.margin < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                  </td>
                  <td className={`px-3 py-2.5 text-right font-semibold ${b.y2024.margin < 0 ? 'text-emerald-600' : b.y2024.margin === 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{b.y2024.total}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-rose-600">~{b.estSirDrop}</td>
                  <td className="px-3 py-2.5 text-right text-sky-600 font-semibold">{b.y2024.inc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
