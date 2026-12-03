import React, { useState } from 'react';
import { AlertTriangle, BookmarkPlus, CheckCircle2, Trash2 } from 'lucide-react';
import { WINNING_PRESET_PARAMS } from '../constants/electoral';

export default function SimulatorTab({
  params,
  setParams,
  simulation,
  scenarios,
  onSaveScenario,
  onDeleteScenario,
}) {
  const [scenarioName, setScenarioName] = useState('');
  const [saving, setSaving] = useState(false);

  const updateParam = (key, value) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!scenarioName.trim()) return;
    setSaving(true);
    try {
      await onSaveScenario({
        name: scenarioName.trim(),
        params_json: params,
        projected_inc: simulation.projectedInc,
        projected_bjp: simulation.projectedBjp,
        projected_margin: simulation.projectedMargin,
      });
      setScenarioName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5 shadow-xs">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              2027 &quot;Cover Overall&quot; Path-to-Victory Simulator
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Model how Congress can overcome the 10,410-vote 2022 deficit without needing to win all 175 booths. Baseline: 2022 Grand Total (BJP 28,390 vs INC 17,980).
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                <span className="text-slate-800 font-medium">1. 2022→2024 INC Turnout Retention (%)</span>
                <span className="text-sky-700 font-bold">
                  {params.recoveryPct}% ({simulation.turnoutRetentionDelta >= 0 ? `+${simulation.turnoutRetentionDelta}` : simulation.turnoutRetentionDelta} vs 2022)
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="115"
                value={params.recoveryPct}
                onChange={(e) => updateParam('recoveryPct', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <p className="text-xs text-slate-500 mt-1">In 2024, INC lost 5,426 votes due to turnout drop. At 100%, INC matches its 2022 base; &gt;100% recovers dormant supporters.</p>
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                <span className="text-slate-800 font-medium">2. Swing in 66 Battleground &amp; Close Booths</span>
                <span className="text-sky-700 font-bold">
                  {params.battlegroundSwingPerBooth} votes/booth (+{simulation.swingGain} INC / -{simulation.swingGain} BJP)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="90"
                value={params.battlegroundSwingPerBooth}
                onChange={(e) => updateParam('battlegroundSwingPerBooth', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <p className="text-xs text-slate-500 mt-1">48 High-Priority Swing (≤35 margin) + 18 High-Volume Battleground booths. Each switched vote gives +2 net margin.</p>
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                <span className="text-slate-800 font-medium">3. Consolidate Non-BJP/Non-INC Pool (2,155)</span>
                <span className="text-sky-700 font-bold">
                  {params.othersConsolidationPct}% (+{simulation.fromOthers} votes)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.othersConsolidationPct}
                onChange={(e) => updateParam('othersConsolidationPct', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <p className="text-xs text-slate-500 mt-1">1,481 votes went to 11 independents (Ashutosh Singh 512) + 674 NOTA in 2024.</p>
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                <span className="text-slate-800 font-medium">4. Damage Control in Top-15 BJP Strongholds</span>
                <span className="text-sky-700 font-bold">
                  {params.strongholdReductionPct}% (-{simulation.strongholdShaved} margin)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={params.strongholdReductionPct}
                onChange={(e) => updateParam('strongholdReductionPct', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <p className="text-xs text-slate-500 mt-1">Ganga Bhogpur, Dhari, Pharsula, Mohanchatti, Mala, Laxmanjhula, Sirasu, Bhankot, Kathud Bada, etc.</p>
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                <span className="text-slate-800 font-medium">5. Net New Voter / Anti-Incumbency Mobilization</span>
                <span className="text-sky-700 font-bold">+{params.newTurnoutBoost.toLocaleString()} votes</span>
              </div>
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={params.newTurnoutBoost}
                onChange={(e) => updateParam('newTurnoutBoost', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <p className="text-xs text-slate-500 mt-1">Youth, women, &amp; service/migrant voters mobilized around local issues &amp; BJP factionalism.</p>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                  <span className="text-rose-700 font-medium">6. SIR Voter Deletion Risk (INC-leaning deleted)</span>
                  <span className="text-rose-600 font-bold">-{params.sirIncLoss.toLocaleString()} voters</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6000"
                  step="100"
                  value={params.sirIncLoss}
                  onChange={(e) => updateParam('sirIncLoss', Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
                <p className="text-xs text-slate-500 mt-1">Yamkeshwar saw ~7,400+ net voter reduction (~8.4%) during 2025–26 SIR. Model how many deleted voters were INC-leaning.</p>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-xs sm:text-sm mb-1.5">
                  <span className="text-emerald-700 font-medium">7. Form-6 Re-Inclusion Drive (% restored)</span>
                  <span className="text-emerald-700 font-bold">
                    {params.form6RecoveryPct}% (Net SIR loss: -{simulation.netSirPenalty.toLocaleString()})
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={params.form6RecoveryPct}
                  onChange={(e) => updateParam('form6RecoveryPct', Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <p className="text-xs text-slate-500 mt-1">Restoring wrongly deleted / migrant voters via Form-6 (voters.eci.gov.in / ECINet / BLOs) directly cuts the SIR penalty.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 order-first lg:order-none">
          <div
            className={`rounded-xl p-4 sm:p-6 border shadow-xs flex flex-col justify-between ${
              simulation.isWin
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-rose-50/70 border-rose-200'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                {simulation.isWin ? (
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" /> Projected INC Victory
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-rose-700">
                    <AlertTriangle className="w-4 h-4" /> Still Trailing
                  </span>
                )}
              </div>

              <div className="mt-4 sm:mt-6 grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3">
                <div className="p-2.5 sm:p-4 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] sm:text-xs text-slate-500">Projected INC</p>
                  <p className="text-lg sm:text-3xl font-extrabold text-sky-600">{simulation.projectedInc.toLocaleString()}</p>
                </div>
                <div className="p-2.5 sm:p-4 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] sm:text-xs text-slate-500">Projected BJP</p>
                  <p className="text-lg sm:text-3xl font-extrabold text-orange-600">{simulation.projectedBjp.toLocaleString()}</p>
                </div>
                <div className="p-2.5 sm:p-4 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] sm:text-xs text-slate-500">Net Margin</p>
                  <p className={`text-lg sm:text-3xl font-extrabold ${simulation.isWin ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {simulation.projectedMargin > 0
                      ? `+${simulation.projectedMargin.toLocaleString()}`
                      : simulation.projectedMargin.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setParams(WINNING_PRESET_PARAMS)}
              className="mt-4 sm:mt-6 w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm transition cursor-pointer shadow-xs"
            >
              Load Winning Blueprint Preset (incl. SIR Defense)
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <BookmarkPlus className="w-4 h-4 text-sky-600" />
              Save &amp; Compare Scenarios
            </h3>
            <form onSubmit={handleSave} className="flex gap-2">
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="Scenario name..."
                className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={saving || !scenarioName.trim()}
                className="px-3.5 py-2 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 disabled:opacity-50 text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </form>
            {scenarios.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                {scenarios.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <button
                      onClick={() => setParams(JSON.parse(s.params_json))}
                      className="text-left flex-1 cursor-pointer hover:text-sky-700 min-w-0"
                    >
                      <p className="font-medium text-slate-900 truncate">{s.name}</p>
                      <p className={s.projected_margin > 0 ? 'text-emerald-600 font-medium' : 'text-rose-600 font-medium'}>
                        Margin: {s.projected_margin > 0 ? `+${s.projected_margin}` : s.projected_margin}
                      </p>
                    </button>
                    <button
                      onClick={() => onDeleteScenario(s.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete scenario"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
