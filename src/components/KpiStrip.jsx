import React from 'react';
import { Target, TrendingUp } from 'lucide-react';

export default function KpiStrip() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>2022 Assembly (Grand Total)</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">175 Booths</span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div>
            <p className="text-2xl font-bold text-sky-400">
              17,980 <span className="text-xs font-normal text-slate-400">INC (37.1%)</span>
            </p>
            <p className="text-sm text-orange-400 font-medium">
              28,390 <span className="text-xs text-slate-400">BJP (58.5%)</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Margin</p>
            <p className="text-lg font-bold text-rose-400">-10,410</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2">INC won 25 booths • Turnout 53.4% (48,494)</p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>2024 Lok Sabha (EVM Only)</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">174 Booths</span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div>
            <p className="text-2xl font-bold text-sky-400">
              12,276 <span className="text-xs font-normal text-slate-400">INC (30.6%)</span>
            </p>
            <p className="text-sm text-orange-400 font-medium">
              25,654 <span className="text-xs text-slate-400">BJP (64.0%)</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Margin</p>
            <p className="text-lg font-bold text-rose-400">-13,378</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2">INC won 15 + 2 ties • Turnout 44.5% (40,085)</p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Turnout &amp; Vote-Split Pool (2024)</span>
          <TrendingUp className="w-4 h-4 text-amber-400" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold text-amber-400">
            2,155 <span className="text-xs font-normal text-slate-400">Others + NOTA</span>
          </p>
          <p className="text-sm text-slate-300 mt-0.5">1,481 Independents + 674 NOTA</p>
        </div>
        <p className="text-xs text-slate-500 mt-2">EVM turnout fell 6,947 votes; 78% of drop hit INC (-5,426)</p>
      </div>

      <div className="bg-gradient-to-br from-sky-950/60 to-slate-900 border border-sky-500/30 rounded-xl p-4">
        <div className="flex items-center justify-between text-xs text-sky-300">
          <span>2027 &quot;Cover Overall&quot; Target</span>
          <Target className="w-4 h-4 text-sky-400" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold text-white">
            +5,206 <span className="text-xs font-normal text-sky-300">Vote Switch</span>
          </p>
          <p className="text-sm text-slate-300 mt-0.5">Covers 10,410 overall deficit (~10.7% swing)</p>
        </div>
        <p className="text-xs text-sky-300/80 mt-2">66 Swing &amp; Battleground booths hold the key</p>
      </div>
    </section>
  );
}
