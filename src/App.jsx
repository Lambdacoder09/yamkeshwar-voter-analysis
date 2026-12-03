import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DEFAULT_SIM_PARAMS, NAV_TABS } from './constants/electoral';
import {
  deleteFieldNote,
  deleteScenario,
  fetchElectionData,
  fetchFieldNotes,
  fetchScenarios,
  saveFieldNote,
  saveScenario,
} from './lib/api';
import { useSimulation } from './hooks/useSimulation';
import { MobileBottomNav, PwaHeaderBadges, usePwaStatus } from './components/MobileNavAndPwa';
import KpiStrip from './components/KpiStrip';
import OverviewTab from './components/OverviewTab';
import SimulatorTab from './components/SimulatorTab';
import SirTab from './components/SirTab';
import BoothsTab from './components/BoothsTab';
import PatternsTab from './components/PatternsTab';
import BoothModal from './components/BoothModal';

export default function App() {
  const [data, setData] = useState(null);
  const [dataSource, setDataSource] = useState('loading');
  const [activeTab, setActiveTab] = useState(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    return NAV_TABS.some((t) => t.id === param) ? param : 'overview';
  });
  const pwa = usePwaStatus();

  // Booth explorer state
  const [search, setSearch] = useState('');
  const [clusterFilter, setClusterFilter] = useState('ALL');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [winnerFilter, setWinnerFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('sno_2022');
  const [sortDir, setSortDir] = useState('asc');
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [sirView, setSirView] = useState('ALL');

  // Simulator & SQLite-backed state
  const [simParams, setSimParams] = useState(DEFAULT_SIM_PARAMS);
  const [fieldNotes, setFieldNotes] = useState([]);
  const [scenarios, setScenarios] = useState([]);

  useEffect(() => {
    fetchElectionData()
      .then(({ data: d, source }) => {
        setData(d);
        setDataSource(source);
      })
      .catch((err) => console.error('Failed to load election data:', err));

    fetchFieldNotes().then(setFieldNotes);
    fetchScenarios().then(setScenarios);
  }, []);

  const fieldNotesMap = useMemo(() => {
    return Object.fromEntries(fieldNotes.map((n) => [n.sno_2022, n]));
  }, [fieldNotes]);

  const filteredBooths = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const list = data.booths.filter((b) => {
      if (clusterFilter !== 'ALL' && b.cluster !== clusterFilter) return false;
      if (tierFilter !== 'ALL' && b.strategy_tier !== tierFilter) return false;
      if (winnerFilter === 'INC_22' && b.y2022.winner !== 'INC') return false;
      if (winnerFilter === 'INC_24' && b.y2024?.winner !== 'INC') return false;
      if (winnerFilter === 'CLOSE_22' && Math.abs(b.y2022.margin) > 35) return false;
      if (winnerFilter === 'VOTE_CUTTER') {
        if (!b.y2024 || b.y2024.margin <= 0) return false;
        if (b.y2024.margin > b.y2024.others + b.y2024.nota) return false;
      }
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

  const simulation = useSimulation(data, simParams);

  const handleSaveNote = async (payload) => {
    const saved = await saveFieldNote(payload);
    setFieldNotes((prev) => {
      const rest = prev.filter((n) => n.sno_2022 !== saved.sno_2022);
      return [saved, ...rest];
    });
  };

  const handleDeleteNote = async (sno) => {
    await deleteFieldNote(sno);
    setFieldNotes((prev) => prev.filter((n) => n.sno_2022 !== sno));
  };

  const handleSaveScenario = async (payload) => {
    const saved = await saveScenario(payload);
    setScenarios((prev) => [saved, ...prev]);
  };

  const handleDeleteScenario = async (id) => {
    await deleteScenario(id);
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        <div className="flex flex-col items-center gap-3 px-4 text-center">
          <div className="w-8 h-8 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium tracking-wide">Loading verified Form-20 election datasets...</p>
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
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-16">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sky-700">
                <span className="truncate">02-Garhwal PC • Pauri Garhwal</span>
                <span className="text-slate-300 hidden sm:inline">•</span>
                <span className="text-emerald-700 hidden sm:inline">
                  {dataSource === 'bun-api' ? 'Bun + SQLite Live' : 'Verified Form-20 PWA'}
                </span>
              </div>
              <h1 className="text-base sm:text-2xl font-bold text-slate-900 mt-0.5 leading-tight truncate">
                36-Yamkeshwar Electoral Intelligence
                <span className="hidden sm:inline"> &amp; 2027 Congress Strategy</span>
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
                      ? 'bg-sky-600 text-white shadow-sm shadow-sky-600/20'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-400 transition"
            >
              <Download className="w-4 h-4" />
              JSON
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-6 space-y-4 sm:space-y-6">
        <KpiStrip />

        {activeTab === 'overview' && (
          <OverviewTab
            clusters={clusters}
            tierStats={tierStats}
            onSelectTier={(tier) => {
              setTierFilter(tier);
              setActiveTab('booths');
            }}
          />
        )}

        {activeTab === 'simulator' && simulation && (
          <SimulatorTab
            params={simParams}
            setParams={setSimParams}
            simulation={simulation}
            scenarios={scenarios}
            onSaveScenario={handleSaveScenario}
            onDeleteScenario={handleDeleteScenario}
          />
        )}

        {activeTab === 'sir' && (
          <SirTab
            booths={booths}
            sirView={sirView}
            setSirView={setSirView}
            onSelectBooth={setSelectedBooth}
            onInspectVoteCutters={() => {
              setWinnerFilter('VOTE_CUTTER');
              setClusterFilter('ALL');
              setTierFilter('ALL');
              setActiveTab('booths');
            }}
          />
        )}

        {activeTab === 'booths' && (
          <BoothsTab
            booths={booths}
            filteredBooths={filteredBooths}
            clusters={clusters}
            search={search}
            setSearch={setSearch}
            clusterFilter={clusterFilter}
            setClusterFilter={setClusterFilter}
            tierFilter={tierFilter}
            setTierFilter={setTierFilter}
            winnerFilter={winnerFilter}
            setWinnerFilter={setWinnerFilter}
            toggleSort={toggleSort}
            onSelectBooth={setSelectedBooth}
            fieldNotesMap={fieldNotesMap}
          />
        )}

        {activeTab === 'patterns' && <PatternsTab summary={summary} />}
      </main>

      <BoothModal
        booth={selectedBooth}
        existingNote={selectedBooth ? fieldNotesMap[selectedBooth.sno_2022] : null}
        onSaveNote={handleSaveNote}
        onDeleteNote={handleDeleteNote}
        onClose={() => setSelectedBooth(null)}
      />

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
