import React from 'react';
import { Target, TrendingUp } from 'lucide-react';

export default function KpiStrip() {
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500">
          <span className="truncate font-medium">2022 Assembly</span>
          <span className="shrink-0 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-medium">
            175
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
          <div>
            <p className="text-lg sm:text-2xl font-bold text-sky-600 leading-tight">
              17,980 <span className="text-[10px] sm:text-xs font-normal text-slate-500">INC 37.1%</span>
            </p>
            <p className="text-xs sm:text-sm text-orange-600 font-medium">
              28,390 <span className="text-[10px] sm:text-xs text-slate-500">BJP 58.5%</span>
            </p>
          </div>
          <div className="sm:text-right flex items-center sm:block gap-1.5">
            <p className="text-[10px] sm:text-xs text-slate-500">Margin</p>
            <p className="text-sm sm:text-lg font-bold text-rose-600">-10,410</p>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 mt-1.5 sm:mt-2 truncate">INC won 25 • 53.4% turnout</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500">
          <span className="truncate font-medium">2024 Lok Sabha</span>
          <span className="shrink-0 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-medium">
            174
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
          <div>
            <p className="text-lg sm:text-2xl font-bold text-sky-600 leading-tight">
              12,276 <span className="text-[10px] sm:text-xs font-normal text-slate-500">INC 30.6%</span>
            </p>
            <p className="text-xs sm:text-sm text-orange-600 font-medium">
              25,654 <span className="text-[10px] sm:text-xs text-slate-500">BJP 64.0%</span>
            </p>
          </div>
          <div className="sm:text-right flex items-center sm:block gap-1.5">
            <p className="text-[10px] sm:text-xs text-slate-500">Margin</p>
            <p className="text-sm sm:text-lg font-bold text-rose-600">-13,378</p>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 mt-1.5 sm:mt-2 truncate">INC 15 + 2 ties • 44.5% turnout</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500">
          <span className="truncate font-medium">Vote-Split Pool (24)</span>
          <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
        </div>
        <div className="mt-1.5 sm:mt-2">
          <p className="text-lg sm:text-2xl font-bold text-amber-600 leading-tight">
            2,155 <span className="text-[10px] sm:text-xs font-normal text-slate-500">Oth+NOTA</span>
          </p>
          <p className="text-xs sm:text-sm text-slate-700 mt-0.5 truncate">1,481 Ind + 674 NOTA</p>
        </div>
        <p className="text-[11px] text-slate-500 mt-1.5 sm:mt-2 truncate">78% of 2024 drop hit INC</p>
      </div>

      <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-sky-700 font-medium">
          <span className="truncate">2027 Win Target</span>
          <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-600 shrink-0" />
        </div>
        <div className="mt-1.5 sm:mt-2">
          <p className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">
            +5,206 <span className="text-[10px] sm:text-xs font-normal text-sky-700">Switch</span>
          </p>
          <p className="text-xs sm:text-sm text-slate-700 mt-0.5 truncate">Covers 10,410 (~10.7%)</p>
        </div>
        <p className="text-[11px] text-sky-700 mt-1.5 sm:mt-2 truncate">66 Swing &amp; Battlegrounds</p>
      </div>
    </section>
  );
}
