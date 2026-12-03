import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

const SIR_RATE = 0.084;

export default function SirTab({ booths, sirView, setSirView, onSelectBooth }) {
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/80 border border-rose-500/30 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-rose-400 font-semibold">
            <AlertTriangle className="w-5 h-5" />
            <h2>Reported SIR-Affected Seats in India (2025–2026)</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            In <strong>Uttarakhand</strong>, the next Assembly election is due in <strong>early 2027</strong> (no post-SIR election has been held yet). However, independent media data investigations (<em>The Wire</em>, <em>The Quint</em>, <em>The Reporters&apos; Collective</em>) analyzed the <strong>2025 Bihar Assembly Election</strong> (~68.66 lakh voters deleted, ~6% roll contraction) and flagged tight contests where <strong>final victory margins were smaller than local SIR deletions</strong>:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
              <p className="font-bold text-white">Valmiki Nagar (Bihar)</p>
              <p className="text-slate-400 mt-1">Flagged by <em>The Wire</em> among tight races where local SIR roll deletions outpaced the narrow margin.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
              <p className="font-bold text-white">Chanpatia (Bihar)</p>
              <p className="text-slate-400 mt-1">Flagged in post-poll data reviews as a razor-thin contest inside high-deletion SIR belts.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
              <p className="font-bold text-white">Forbesganj (Bihar)</p>
              <p className="text-slate-400 mt-1">Highlighted in <em>The Wire</em> analysis of narrow opposition losses vs. pre-poll SIR purges.</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Note: ECI &amp; NDA countered that SIR deletions were statutory ASDD cleanups and state-wide vote-share shifts drove the overall majority.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-amber-500/30 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-semibold">
            <Info className="w-5 h-5" />
            <h2>36-Yamkeshwar Pre-2027 SIR Vulnerability Model</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Yamkeshwar recorded a net reduction of <strong>7,400+ voters (~8.4%)</strong> during the 2025–26 SIR. Because booth-wise SIR deletion PDFs are not in the local dataset, this view applies Yamkeshwar&apos;s verified <strong>8.4% SIR rate</strong> to each booth&apos;s 2024 polled total to flag booths where the <strong>margin is smaller than the estimated SIR drop</strong>—meaning targeted deletions can flip the booth unless protected via <strong>Form-6</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { id: 'ALL', label: `All Vulnerable Booths (${allCount})` },
              { id: 'INC_AT_RISK', label: 'INC-Held Booths at Risk of Flip' },
              { id: 'NARROW_LOSS', label: 'Narrowly Lost (Margin ≤ 8.4% SIR)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSirView(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
                  sirView === f.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing <strong className="text-white">{sirBooths.length}</strong> SIR-vulnerable booths in 36-Yamkeshwar (sorted by smallest margin)
          </span>
          <span>Est. SIR Impact = 8.4% of 2024 booth votes</span>
        </div>
        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-950 text-xs uppercase text-slate-400 sticky top-0 z-10">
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
            <tbody className="divide-y divide-slate-800/60">
              {sirBooths.map((b) => (
                <tr key={b.sno_2022} onClick={() => onSelectBooth(b)} className="hover:bg-slate-800/50 cursor-pointer">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-400">{b.sno_2022}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-white">{b.name_en}</p>
                    <p className="text-xs text-slate-400">{b.cluster}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    {b.incHeldAtRisk ? (
                      <span className="text-[11px] px-2 py-0.5 rounded border bg-rose-500/20 text-rose-300 border-rose-500/40">
                        INC Lead At Risk (Form-6 Priority)
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded border bg-amber-500/20 text-amber-300 border-amber-500/40">
                        Narrow Loss ≤ SIR Drop
                      </span>
                    )}
                  </td>
                  <td className={`px-3 py-2.5 text-right font-semibold ${b.y2022.margin < 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {b.y2022.margin > 0 ? `+${b.y2022.margin}` : b.y2022.margin}
                  </td>
                  <td className={`px-3 py-2.5 text-right font-semibold ${b.y2024.margin < 0 ? 'text-emerald-400' : b.y2024.margin === 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {b.y2024.margin > 0 ? `+${b.y2024.margin}` : b.y2024.margin}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-300">{b.y2024.total}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-rose-300">~{b.estSirDrop}</td>
                  <td className="px-3 py-2.5 text-right text-sky-400 font-semibold">{b.y2024.inc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
