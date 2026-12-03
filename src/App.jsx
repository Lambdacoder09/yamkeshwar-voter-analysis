import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  ScatterChart, Scatter, ZAxis, ReferenceLine, Cell
} from 'recharts';
import {
  BarChart3, Target, MapPin, Search, Sliders, TrendingUp, AlertTriangle,
  CheckCircle2, Download, ChevronUp, ChevronDown, Info, Calendar, Users, Award, X
} from 'lucide-react';
import { MobileBottomNav, PwaHeaderBadges, usePwaStatus } from './components/MobileNavAndPwa';

const NAV_TABS = [
  { id: 'overview', label: 'Overview & Clusters', shortLabel: 'Overview', icon: BarChart3 },
  { id: 'simulator', label: '2027 Win Simulator', shortLabel: 'Simulator', icon: Sliders },
  { id: 'sir', label: 'SIR Risk & Seats', shortLabel: 'SIR Risk', icon: AlertTriangle },
  { id: 'booths', label: '175 Booth Explorer', shortLabel: 'Booths', icon: MapPin },
  { id: 'patterns', label: 'Patterns & 2027 Intel', shortLabel: 'Intel', icon: Target },
];

const TIER_COLORS = {
  'Core Fortress (Won Both)': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'INC Lead / Retained': 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  'High-Priority Swing (<=35 Margin)': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'High-Volume Battleground': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Convertible Moderate': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  'BJP Stronghold (Damage Control)': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function App() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    return NAV_TABS.some((t) => t.id === param) ? param : 'overview';
  });
  const pwa = usePwaStatus();
  const [search, setSearch] = useState('');
  const [clusterFilter, setClusterFilter] = useState('ALL');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [winnerFilter, setWinnerFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('sno_2022');
  const [sortDir, setSortDir] = useState('asc');
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [sirView, setSirView] = useState('ALL'); // ALL | INC_AT_RISK | NARROW_LOSS

  // 2027 Win Simulator state
  const [recoveryPct, setRecoveryPct] = useState(75); // % of 5,426 lost 2022->2024 INC voters recovered
  const [othersConsolidationPct, setOthersConsolidationPct] = useState(60); // % of 2,155 Others+NOTA
  const [battlegroundSwingPerBooth, setBattlegroundSwingPerBooth] = useState(45); // votes switched BJP->INC across 66 swing/battleground booths
  const [strongholdReductionPct, setStrongholdReductionPct] = useState(25); // % of Top-15 BJP margin (2,951) shaved via turnout/switch
  const [newTurnoutBoost, setNewTurnoutBoost] = useState(1800); // net new/youth/anti-incumbency votes for INC
  const [sirIncLoss, setSirIncLoss] = useState(2800); // Estimated INC-leaning voters among ~7,400+ Yamkeshwar SIR deletions
  const [form6RecoveryPct, setForm6RecoveryPct] = useState(70); // % of deleted INC voters restored via Form-6 camps/BLOs

  useEffect(() => {
    fetch('/data/yamkeshwar_combined.json')
      .then((r) => r.json())
      .then(setData)
      .catch((err) => console.error('Failed to load JSON:', err));
  }, []);

  const filteredBooths = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    let list = data.booths.filter((b) => {
      if (clusterFilter !== 'ALL' && b.cluster !== clusterFilter) return false;
      if (tierFilter !== 'ALL' && b.strategy_tier !== tierFilter) return false;
      if (winnerFilter === 'INC_22' && b.y2022.winner !== 'INC') return false;
      if (winnerFilter === 'INC_24' && b.y2024?.winner !== 'INC') return false;
      if (winnerFilter === 'CLOSE_22' && Math.abs(b.y2022.margin) > 35) return false;
      if (q) {
        const hay = `${b.sno_2022} ${b.sno_2024 ?? ''} ${b.name_en} ${b.name_hi} ${b.cluster}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const getVal = (item) => {
        switch (sortBy) {
          case 'sno_2022': return item.sno_2022;
          case 'total_22': return item.y2022.total;
          case 'margin_22': return item.y2022.margin;
          case 'inc_22': return item.y2022.inc;
          case 'total_24': return item.y2024?.total ?? -1;
          case 'margin_24': return item.y2024?.margin ?? 9999;
          case 'inc_drop': return (item.y2024?.inc ?? item.y2022.inc) - item.y2022.inc;
          case 'others_24': return (item.y2024?.others ?? 0) + (item.y2024?.nota ?? 0);
          default: return item.sno_2022;
        }
      };
      const va = getVal(a);
      const vb = getVal(b);
      return sortDir === 'asc' ? va - vb : vb - va;
    });
    return list;
  }, [data, search, clusterFilter, tierFilter, winnerFilter, sortBy, sortDir]);

  const simulation = useMemo(() => {
    if (!data) return null;
    // Baseline: 2022 Grand Total (BJP 28,390 vs INC 17,980 -> Deficit 10,410)
    // Note: 2024 EVM had BJP 25,654 vs INC 12,276 (INC lost 5,426 EVM votes vs 2022's 17,702)
    const baseInc = 17980;
    const baseBjp = 28390;

    // 1. Consolidate 2024 Others + NOTA (2,155 votes)
    const fromOthers = Math.round(2155 * (othersConsolidationPct / 100));
    // 2. Swing in 66 Swing/Battleground booths (48 High-Priority Swing + 18 High-Volume Battleground)
    const swingGain = 66 * battlegroundSwingPerBooth; // switched from BJP to INC
    // 3. Damage control in Top-15 BJP strongholds (2,951 margin in 2022): half of shaved margin is switched, half is reduced BJP turnout
    const strongholdShaved = Math.round(2951 * (strongholdReductionPct / 100));
    // 4. Turnout recovery (preventing 2024-style 5,426 drop) + new anti-incumbency mobilization
    // Baseline 2022 already includes 2022 turnout; recoveryPct < 100 penalizes if organization fails to match 2022 turnout!
    const turnoutRetentionDelta = Math.round((recoveryPct - 100) / 100 * 5426);
    // 5. SIR Voter Deletion Penalty & Form-6 Re-inclusion Recovery
    const netSirPenalty = Math.round(sirIncLoss * (1 - form6RecoveryPct / 100));

    const projectedInc = baseInc + fromOthers + swingGain + Math.round(strongholdShaved * 0.4) + newTurnoutBoost + turnoutRetentionDelta - netSirPenalty;
    const projectedBjp = baseBjp - swingGain - Math.round(strongholdShaved * 0.6);
    const projectedMargin = projectedInc - projectedBjp;

    return {
      projectedInc,
      projectedBjp,
      projectedMargin,
      fromOthers,
      swingGain,
      strongholdShaved,
      turnoutRetentionDelta,
      netSirPenalty,
      isWin: projectedMargin > 0,
    };
  }, [data, recoveryPct, othersConsolidationPct, battlegroundSwingPerBooth, strongholdReductionPct, newTurnoutBoost, sirIncLoss, form6RecoveryPct]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm tracking-wide">Loading verified JSON election datasets...</p>
        </div>
      </div>
    );
  }

  const { summary, clusters, booths } = data;

  const tierStats = Object.entries(
    booths.reduce((acc, b) => {
      acc[b.strategy_tier] = (acc[b.strategy_tier] || 0) + 1;
      return acc;
    }, {})
  ).map(([tier, count]) => ({ tier, count }));

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 md:pb-16">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-400">
                <span>02-Garhwal PC • Pauri Garhwal, Uttarakhand</span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="text-emerald-400 hidden sm:inline">Verified Form-20 JSON</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-white mt-0.5 leading-snug">
                36-Yamkeshwar Electoral Intelligence
                <span className="hidden sm:inline"> &amp; 2027 Congress Win Strategy</span>
              </h1>
            </div>
            <div className="md:hidden shrink-0">
              <PwaHeaderBadges {...pwa} />
            </div>
          </div>

          <div className="hidden md:flex flex-wrap items-center gap-2">
            {NAV_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
            <PwaHeaderBadges {...pwa} />
            <a
              href="/data/yamkeshwar_combined.json"
              download="yamkeshwar_combined.json"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-slate-800/60 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition"
            >
              <Download className="w-4 h-4" />
              JSON
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>2022 Assembly (Grand Total)</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">175 Booths</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div>
                <p className="text-2xl font-bold text-sky-400">17,980 <span className="text-xs font-normal text-slate-400">INC (37.1%)</span></p>
                <p className="text-sm text-orange-400 font-medium">28,390 <span className="text-xs text-slate-400">BJP (58.5%)</span></p>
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
                <p className="text-2xl font-bold text-sky-400">12,276 <span className="text-xs font-normal text-slate-400">INC (30.6%)</span></p>
                <p className="text-sm text-orange-400 font-medium">25,654 <span className="text-xs text-slate-400">BJP (64.0%)</span></p>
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
              <p className="text-2xl font-bold text-amber-400">2,155 <span className="text-xs font-normal text-slate-400">Others + NOTA</span></p>
              <p className="text-sm text-slate-300 mt-0.5">1,481 Independents + 674 NOTA</p>
            </div>
            <p className="text-xs text-slate-500 mt-2">EVM turnout fell 6,947 votes; 78% of drop hit INC (-5,426)</p>
          </div>

          <div className="bg-gradient-to-br from-sky-950/60 to-slate-900 border border-sky-500/30 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-sky-300">
              <span>2027 "Cover Overall" Target</span>
              <Target className="w-4 h-4 text-sky-400" />
            </div>
            <div className="mt-2">
              <p className="text-2xl font-bold text-white">+5,206 <span className="text-xs font-normal text-sky-300">Vote Switch</span></p>
              <p className="text-sm text-slate-300 mt-0.5">Covers 10,410 overall deficit (~10.7% swing)</p>
            </div>
            <p className="text-xs text-sky-300/80 mt-2">66 Swing &amp; Battleground booths hold the key</p>
          </div>
        </section>

        {/* TAB 1: OVERVIEW & CLUSTERS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Cluster Bar Chart */}
              <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">Cluster-Wise Vote Comparison (2022 vs 2024)</h2>
                    <p className="text-xs text-slate-400">Balli/Thalnadi (46.0% INC) and Dugadda/Dwarikhal (42.2% INC) are Congress&apos;s strongest belts</p>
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

              {/* Strategy Tier Distribution */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-semibold text-white">Booth Strategy Segmentation</h2>
                  <p className="text-xs text-slate-400 mb-4">175 booths classified by 2022–2024 competitiveness</p>
                  <div className="space-y-2.5">
                    {tierStats.map((t) => (
                      <button
                        key={t.tier}
                        onClick={() => { setTierFilter(t.tier); setActiveTab('booths'); }}
                        className="w-full text-left p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-600 transition flex items-center justify-between cursor-pointer"
                      >
                        <span className={`text-xs px-2 py-0.5 rounded border ${TIER_COLORS[t.tier] || 'text-slate-300'}`}>
                          {t.tier}
                        </span>
                        <span className="text-sm font-bold text-white">{t.count} <span className="text-xs font-normal text-slate-400">booths</span></span>
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-4">Click any tier to inspect its booths in the Explorer.</p>
              </div>
            </div>

            {/* Cluster Table */}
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
                    {[...clusters].sort((a, b) => b.inc_pct_2022 - a.inc_pct_2022).map((c) => (
                      <tr key={c.cluster} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium text-white">{c.cluster}</td>
                        <td className="px-4 py-3 text-right text-slate-300">{c.booths_2022}</td>
                        <td className="px-4 py-3 text-right text-orange-400">{c.bjp_2022.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-sky-400 font-semibold">{c.inc_2022.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right font-semibold text-sky-300">{c.inc_pct_2022}%</td>
                        <td className="px-4 py-3 text-right text-rose-400">+{c.margin_2022.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-slate-300">{c.inc_pct_2024}%</td>
                        <td className="px-4 py-3 text-right text-rose-400">+{c.margin_2024.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-emerald-400 font-medium">{c.inc_won_2022} / {c.inc_won_2024}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 2027 WIN SIMULATOR */}
        {activeTab === 'simulator' && simulation && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white">2027 "Cover Overall" Path-to-Victory Simulator</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Model how Congress can overcome the 10,410-vote 2022 deficit without needing to win all 175 booths. Baseline: 2022 Grand Total (BJP 28,390 vs INC 17,980).
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-200 font-medium">1. 2022→2024 INC Turnout Retention (%)</span>
                    <span className="text-sky-400 font-bold">{recoveryPct}% ({simulation.turnoutRetentionDelta >= 0 ? `+${simulation.turnoutRetentionDelta}` : simulation.turnoutRetentionDelta} vs 2022)</span>
                  </div>
                  <input type="range" min="40" max="115" value={recoveryPct} onChange={(e) => setRecoveryPct(Number(e.target.value))} className="w-full accent-sky-400" />
                  <p className="text-xs text-slate-500">In 2024, INC lost 5,426 votes due to turnout drop. At 100%, INC matches its 2022 base; &gt;100% recovers dormant supporters.</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-200 font-medium">2. Swing in 66 Battleground &amp; Close Booths (votes switched/booth)</span>
                    <span className="text-sky-400 font-bold">{battlegroundSwingPerBooth} votes/booth (+{simulation.swingGain} INC / -{simulation.swingGain} BJP)</span>
                  </div>
                  <input type="range" min="0" max="90" value={battlegroundSwingPerBooth} onChange={(e) => setBattlegroundSwingPerBooth(Number(e.target.value))} className="w-full accent-sky-400" />
                  <p className="text-xs text-slate-500">48 High-Priority Swing (≤35 margin) + 18 High-Volume Battleground booths. Each switched vote gives +2 net margin.</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-200 font-medium">3. Consolidate Non-BJP/Non-INC Pool (2,155 Others + NOTA)</span>
                    <span className="text-sky-400 font-bold">{othersConsolidationPct}% (+{simulation.fromOthers} votes)</span>
                  </div>
                  <input type="range" min="0" max="100" value={othersConsolidationPct} onChange={(e) => setOthersConsolidationPct(Number(e.target.value))} className="w-full accent-sky-400" />
                  <p className="text-xs text-slate-500">1,481 votes went to 11 independents (Ashutosh Singh 512) + 674 NOTA in 2024.</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-200 font-medium">4. Damage Control in Top-15 BJP Strongholds (2,951 margin)</span>
                    <span className="text-sky-400 font-bold">{strongholdReductionPct}% (-{simulation.strongholdShaved} margin)</span>
                  </div>
                  <input type="range" min="0" max="60" value={strongholdReductionPct} onChange={(e) => setStrongholdReductionPct(Number(e.target.value))} className="w-full accent-sky-400" />
                  <p className="text-xs text-slate-500">Ganga Bhogpur, Dhari, Pharsula, Mohanchatti, Mala, Laxmanjhula, Sirasu, Bhankot, Kathud Bada, etc.</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-200 font-medium">5. Net New Voter / Anti-Incumbency Mobilization</span>
                    <span className="text-sky-400 font-bold">+{newTurnoutBoost.toLocaleString()} votes</span>
                  </div>
                  <input type="range" min="0" max="5000" step="100" value={newTurnoutBoost} onChange={(e) => setNewTurnoutBoost(Number(e.target.value))} className="w-full accent-sky-400" />
                  <p className="text-xs text-slate-500">Youth, women, &amp; service/migrant voters mobilized around local issues &amp; BJP factionalism.</p>
                </div>

                <div className="pt-3 border-t border-slate-800 space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-rose-300 font-medium">6. SIR Voter Deletion Risk (INC-leaning voters deleted)</span>
                      <span className="text-rose-400 font-bold">-{sirIncLoss.toLocaleString()} voters</span>
                    </div>
                    <input type="range" min="0" max="6000" step="100" value={sirIncLoss} onChange={(e) => setSirIncLoss(Number(e.target.value))} className="w-full accent-rose-400" />
                    <p className="text-xs text-slate-500">Yamkeshwar saw ~7,400+ net voter reduction (~8.4%) during 2025–26 SIR. Model how many deleted voters were INC-leaning.</p>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-emerald-300 font-medium">7. Form-6 Re-Inclusion Drive (% restored before 2027)</span>
                      <span className="text-emerald-400 font-bold">{form6RecoveryPct}% (Net SIR loss: -{simulation.netSirPenalty.toLocaleString()})</span>
                    </div>
                    <input type="range" min="0" max="100" step="5" value={form6RecoveryPct} onChange={(e) => setForm6RecoveryPct(Number(e.target.value))} className="w-full accent-emerald-400" />
                    <p className="text-xs text-slate-500">Restoring wrongly deleted / migrant voters via Form-6 (voters.eci.gov.in / ECINet / BLOs) directly cuts the SIR penalty.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Projection Card */}
            <div className={`rounded-xl p-6 border flex flex-col justify-between ${
              simulation.isWin
                ? 'bg-gradient-to-b from-emerald-950/60 to-slate-900 border-emerald-500/40'
                : 'bg-gradient-to-b from-rose-950/50 to-slate-900 border-rose-500/40'
            }`}>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  {simulation.isWin ? (
                    <span className="flex items-center gap-1.5 text-emerald-400"><CheckCircle2 className="w-4 h-4" /> Projected INC Victory</span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-rose-400"><AlertTriangle className="w-4 h-4" /> Still Trailing</span>
                  )}
                </div>

                <div className="mt-6 space-y-4">
                  <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
                    <p className="text-xs text-slate-400">Projected INC Votes</p>
                    <p className="text-3xl font-extrabold text-sky-400">{simulation.projectedInc.toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
                    <p className="text-xs text-slate-400">Projected BJP Votes</p>
                    <p className="text-3xl font-extrabold text-orange-400">{simulation.projectedBjp.toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
                    <p className="text-xs text-slate-400">Projected Net Margin</p>
                    <p className={`text-3xl font-extrabold ${simulation.isWin ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {simulation.projectedMargin > 0 ? `+${simulation.projectedMargin.toLocaleString()}` : simulation.projectedMargin.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setRecoveryPct(100);
                  setOthersConsolidationPct(65);
                  setBattlegroundSwingPerBooth(60);
                  setStrongholdReductionPct(30);
                  setNewTurnoutBoost(2200);
                  setSirIncLoss(2800);
                  setForm6RecoveryPct(85);
                }}
                className="mt-6 w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
              >
                Load Winning Blueprint Preset (incl. SIR Defense)
              </button>
            </div>
          </div>
        )}

        {/* TAB: SIR RISK & SEATS */}
        {activeTab === 'sir' && (() => {
          const SIR_RATE = 0.084; // Verified ~8.4% net SIR roll reduction in Yamkeshwar (~7,400+ out of 90,014)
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

          return (
            <div className="space-y-6">
              {/* Top Context Banner */}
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
                      { id: 'ALL', label: `All Vulnerable Booths (${booths.filter((b) => b.y2024 && b.y2024.total > 0 && ((b.y2024.margin <= 0 && Math.abs(b.y2024.margin) <= Math.round(b.y2024.total * SIR_RATE) * 1.5) || (b.y2024.margin > 0 && b.y2024.margin <= Math.round(b.y2024.total * SIR_RATE)))).length})` },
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

              {/* Vulnerable Booths Table */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Showing <strong className="text-white">{sirBooths.length}</strong> SIR-vulnerable booths in 36-Yamkeshwar (sorted by smallest margin)</span>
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
                        <tr key={b.sno_2022} onClick={() => setSelectedBooth(b)} className="hover:bg-slate-800/50 cursor-pointer">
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
        })()}

        {/* TAB 3: 175 BOOTH EXPLORER */}
        {activeTab === 'booths' && (
          <div className="space-y-4">
            {/* Filters */}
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
                {clusters.map((c) => <option key={c.cluster} value={c.cluster}>{c.cluster}</option>)}
              </select>
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
              >
                <option value="ALL">All Strategy Tiers</option>
                {Object.keys(TIER_COLORS).map((t) => <option key={t} value={t}>{t}</option>)}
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

            {/* Table */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Showing <strong className="text-white">{filteredBooths.length}</strong> booths • Click any row for full 2022 vs 2024 candidate breakdown</span>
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
                      return (
                        <tr
                          key={b.sno_2022}
                          onClick={() => setSelectedBooth(b)}
                          className="hover:bg-slate-800/50 cursor-pointer transition"
                        >
                          <td className="px-3 py-2.5 font-mono text-xs text-slate-400">{b.sno_2022}</td>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-white">{b.name_en}</p>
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
        )}

        {/* TAB 4: PATTERNS & 2027 INTEL */}
        {activeTab === 'patterns' && (
          <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-sky-400 font-semibold">
                <Target className="w-5 h-5" />
                <h2>Data-Backed Patterns to Win Overall (Without Winning All Booths)</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">1. The 91-Booth Parity Zone:</strong> Across 91 booths where BJP&apos;s 2022 margin was ≤50 (or INC won), the combined net margin was only <strong>+671 votes</strong> across 20,780 polled votes. Congress only needs to focus its offensive swing here and in 18 High-Volume Battlegrounds.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">2. Turnout Drop = Congress Vulnerability:</strong> Total EVM turnout fell by <strong>6,947 votes</strong> from 2022 (47,032) to 2024 (40,085), and <strong>78% of that drop (5,426 votes)</strong> came directly out of Congress&apos;s tally—especially in Laxmanjhula (118), Kunau (111), Neelkanth (125), Maral (122), Chila (109), Kimsar (112), and Dharkot (113).
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">3. Urban/Semi-Urban Dugadda &amp; Laxmanjhula Leverage:</strong> Dugadda (Booths 22–25) is a proven Congress fortress (won all 4 booths in 2022). Laxmanjhula (Booths 118–121) has 2,529+ votes; cutting BJP&apos;s lead there + recovering 2022 turnout is worth ~1,000 net votes alone.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">4. 2,155 Anti-Establishment Votes (2024):</strong> 11 independents (1,481 votes, led by Ashutosh Singh with 512) + NOTA (674) peaked in Pokharkhal (131/132), Shaktikhal (133/134), Mohanchatti (164/165), Kharik (142/143), and Kunau (111). Preventing third-party splitting is essential.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">5. Booth Anomalies Flagged:</strong> Booth 107 (Banas Talla) had 0 votes in 2022 but 301 in 2024; Booth 110 (Ganga Bhogpur) had 900 votes in 2022 (+507 BJP) but dropped to 10 votes in 2024; Patna Booths 116+117 merged into Booth 116 in 2024.
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <Calendar className="w-5 h-5" />
                <h2>Upcoming Election &amp; Ground Context (2025–2027)</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">Next Election Timeline:</strong> The <strong>Uttarakhand Legislative Assembly Election</strong> for all 70 seats—including <strong>36-Yamkeshwar</strong>—is expected in <strong>early 2027 (around February 2027)</strong>, with ECI summary electoral roll revisions underway.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">Major Candidate Shift (2024):</strong> <strong>Shailendra Singh Rawat</strong>, who was Congress&apos;s 2022 candidate (17,980 votes), rejoined the BJP in early 2024. While Congress must rebuild with a fresh, locally rooted candidate, BJP faces internal ticket-contention friction between incumbent MLA <strong>Renu Bisht</strong> and Rawat.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">Key Local Issues in Yamkeshwar:</strong>
                  <ul className="list-disc pl-5 mt-1 space-y-1 text-xs text-slate-400">
                    <li><strong>Ankita Bhandari Case Aftermath:</strong> Occurred within Yamkeshwar; accountability and resort-demolition scrutiny remain sensitive political issues.</li>
                    <li><strong>Rural Infrastructure &amp; Palayan (Migration):</strong> &gt;90% rural electorate facing monsoon road damage, healthcare/education gaps, and human-wildlife (leopard/crop) conflict.</li>
                    <li><strong>2025 Local Body Cycle:</strong> Municipal elections (Jan 2025, incl. Dugadda/Kotdwar belt) and Panchayat elections (July 2025 across Yamkeshwar &amp; Dugadda blocks) established the active grassroots pradhan/ward network ahead of 2027.</li>
                  </ul>
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-rose-300">SIR (Special Intensive Revision) 2025–2026 Impact:</strong>
                  <ul className="list-disc pl-5 mt-1 space-y-1 text-xs text-slate-400">
                    <li><strong>Statewide Drop:</strong> Uttarakhand&apos;s electoral roll fell from <strong>84,29,459</strong> (Jan 2025) to <strong>71,58,949</strong> — with <strong>17,05,130 deletions</strong> vs <strong>4,01,276 additions</strong> (over 8.26 lakh under ASDD: Absent, Shifted, Dead, Duplicate).</li>
                    <li><strong>Yamkeshwar Impact:</strong> Primary SIR phases recorded a net reduction of <strong>over 7,400 voters (~8.4% net roll drop)</strong> across Yamkeshwar&apos;s polling parts.</li>
                    <li><strong>Political Dispute:</strong> Congress alleged bulk, unverified Form-7 deletion applications targeting opposition/migrant voters; BJP defended SIR as statutory cleanup of duplicate/shifted/dead entries.</li>
                    <li><strong>2027 Counter-Strategy:</strong> Audit Booth-Level SIR deletion lists in the <strong>91-Booth Parity Zone</strong> and <strong>Balli/Thalnadi &amp; Dugadda</strong> strongholds, and run booth-level <strong>Form-6 re-inclusion drives</strong> (via <code className="text-sky-300">voters.eci.gov.in</code>, ECINet, and BLOs) before Summary Revision deadlines.</li>
                  </ul>
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
                  <strong className="text-slate-200">Source Data Integrity Notes:</strong>
                  <p className="mt-1">{summary.y2022.data_note}</p>
                  <p className="mt-1">{summary.y2024.data_note}</p>
                </li>
              </ul>
            </div>
          </div>

          {/* 2027 Winning Playbook: White & Hardball Tactics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <h2>2027 White Tactics (Ground Organization &amp; Roll Defense)</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">1. BLA &amp; Form-6 Roll Protection:</strong> Audit ~7,400+ SIR deletions across all 175 booths—prioritizing SIR-vulnerable booths (Ganga Bhogpur #110, Kunau #111, Kinsur #146, Sigaddi #84, Ghaykhal #85, Majiyadi #47, Katud Dhar #49, Dugadda #22–25)—and file Form-6 re-inclusions for migrant/hill families before Summary Revision closes.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">2. Recover 5,426 Missing 2024 INC Voters:</strong> Deploy booth teams in the top turnout-drop hotspots (Laxmanjhula #118, Kunau #111, Neelkanth #125, Maral #122, Chila #109, Kimsar #112, Dharkot #113, Mandai #48, Ramdi #41).
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">3. Hyper-Local Hill Manifesto:</strong> Focus on monsoon road repairs, <em>palayan</em> (migration/jobs), rural healthcare, and human-wildlife (leopard/crop) conflict for the &gt;90% rural electorate.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">4. Service Voter &amp; Migrant Outreach:</strong> In 2022, postal ballots (2,104 service voters) went 796 BJP vs. 277 INC (-519). Build a dedicated ex-servicemen outreach cell and coordinate transport/leave for Yamkeshwar migrants in Dehradun, Rishikesh, Kotdwar, and Delhi-NCR.
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/80 border border-rose-500/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-semibold">
                <Award className="w-5 h-5" />
                <h2>2027 Hardball Tactics (Legal Political Warfare)</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">1. Exploit BJP Ticket War (Renu Bisht vs. Shailendra Rawat):</strong> Only one can get the 2027 BJP ticket. Quietly cultivate the sidelined faction&apos;s block <em>pradhans</em> and Kshetra Panchayat members (July 2025 cycle) to trigger rebel candidacies, cross-voting, or abstention in BJP pockets.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">2. Weaponize SIR Deletions via RTIs &amp; ECI Objections:</strong> Demand disclosure of bulk Form-7 objectors in Yamkeshwar and frame wrongful deletions on local WhatsApp networks as an attack on native Pahadi villagers&apos; voting rights.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">3. Surgical Anti-Incumbency Reels:</strong> Keep the Ankita Bhandari case aftermath and resort demolition accountability active in women&apos;s/youth WhatsApp groups alongside hyper-local video clips of damaged roads and stalled projects.
                </li>
                <li className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <strong className="text-white">4. Neutralize the 2,155-Vote Spoiler Pool &amp; Shave Top-15 BJP Leads:</strong> Co-opt potential independent/UKD spoilers early (Pokharkhal #131/132, Shaktikhal #133/134, Mohanchatti #164/165, Kharik #142/143) and run local grievance drives in Top-15 BJP strongholds to shave 25–30% off their 2,951-vote lead (~740–885 net votes saved).
                </li>
              </ul>
            </div>
          </div>
          </div>
        )}
      </main>

      {/* Booth Detail Modal */}
      {selectedBooth && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedBooth(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-mono text-sky-400">Booth #{selectedBooth.sno_2022} {selectedBooth.sno_2024 && selectedBooth.sno_2024 !== selectedBooth.sno_2022 ? `(2024 #${selectedBooth.sno_2024})` : ''}</span>
                <h3 className="text-lg font-bold text-white">{selectedBooth.name_en}</h3>
                <p className="text-sm text-slate-400">{selectedBooth.name_hi}</p>
              </div>
              <button onClick={() => setSelectedBooth(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300">{selectedBooth.cluster}</span>
              <span className={`text-xs px-2.5 py-1 rounded border ${TIER_COLORS[selectedBooth.strategy_tier]}`}>{selectedBooth.strategy_tier}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-xs text-slate-400 font-semibold uppercase">2022 Assembly</p>
                <p className="text-sm mt-2 flex justify-between"><span className="text-orange-400">BJP (Renu Bisht)</span><strong>{selectedBooth.y2022.bjp}</strong></p>
                <p className="text-sm mt-1 flex justify-between"><span className="text-sky-400">INC (Shailendra)</span><strong>{selectedBooth.y2022.inc}</strong></p>
                <p className="text-sm mt-1 flex justify-between"><span className="text-slate-400">Total Polled</span><strong>{selectedBooth.y2022.total}</strong></p>
                <p className="text-xs mt-2 pt-2 border-t border-slate-800 flex justify-between">
                  <span>INC Share</span><strong className="text-sky-300">{selectedBooth.y2022.inc_pct}%</strong>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-xs text-slate-400 font-semibold uppercase">2024 Lok Sabha</p>
                {selectedBooth.y2024 ? (
                  <>
                    <p className="text-sm mt-2 flex justify-between"><span className="text-orange-400">BJP (Anil Baluni)</span><strong>{selectedBooth.y2024.bjp}</strong></p>
                    <p className="text-sm mt-1 flex justify-between"><span className="text-sky-400">INC (Ganesh Godiyal)</span><strong>{selectedBooth.y2024.inc}</strong></p>
                    <p className="text-sm mt-1 flex justify-between"><span className="text-amber-300">Others + NOTA</span><strong>{selectedBooth.y2024.others + selectedBooth.y2024.nota}</strong></p>
                    <p className="text-xs mt-2 pt-2 border-t border-slate-800 flex justify-between">
                      <span>INC Share</span><strong className="text-sky-300">{selectedBooth.y2024.inc_pct}%</strong>
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-400 mt-3">{selectedBooth.mapping_note}</p>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500">Mapping: {selectedBooth.mapping_note}</p>
          </div>
        </div>
      )}

      <MobileBottomNav
        tabs={NAV_TABS}
        activeTab={activeTab}
        onSelect={(tabId) => {
          setActiveTab(tabId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
