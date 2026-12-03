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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">2027 &quot;Cover Overall&quot; Path-to-Victory Simulator</h2>
            <p className="text-xs text-slate-400 mt-1">
              Model how Congress can overcome the 10,410-vote 2022 deficit without needing to win all 175 booths. Baseline: 2022 Grand Total (BJP 28,390 vs INC 17,980).
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-200 font-medium">1. 2022→2024 INC Turnout Retention (%)</span>
                <span className="text-sky-400 font-bold">
                  {params.recoveryPct}% ({simulation.turnoutRetentionDelta >= 0 ? `+${simulation.turnoutRetentionDelta}` : simulation.turnoutRetentionDelta} vs 2022)
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="115"
                value={params.recoveryPct}
                onChange={(e) => updateParam('recoveryPct', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
              <p className="text-xs text-slate-500">In 2024, INC lost 5,426 votes due to turnout drop. At 100%, INC matches its 2022 base; &gt;100% recovers dormant supporters.</p>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-200 font-medium">2. Swing in 66 Battleground &amp; Close Booths (votes switched/booth)</span>
                <span className="text-sky-400 font-bold">
                  {params.battlegroundSwingPerBooth} votes/booth (+{simulation.swingGain} INC / -{simulation.swingGain} BJP)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="90"
                value={params.battlegroundSwingPerBooth}
                onChange={(e) => updateParam('battlegroundSwingPerBooth', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
              <p className="text-xs text-slate-500">48 High-Priority Swing (≤35 margin) + 18 High-Volume Battleground booths. Each switched vote gives +2 net margin.</p>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-200 font-medium">3. Consolidate Non-BJP/Non-INC Pool (2,155 Others + NOTA)</span>
                <span className="text-sky-400 font-bold">
                  {params.othersConsolidationPct}% (+{simulation.fromOthers} votes)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.othersConsolidationPct}
                onChange={(e) => updateParam('othersConsolidationPct', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
              <p className="text-xs text-slate-500">1,481 votes went to 11 independents (Ashutosh Singh 512) + 674 NOTA in 2024.</p>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-200 font-medium">4. Damage Control in Top-15 BJP Strongholds (2,951 margin)</span>
                <span className="text-sky-400 font-bold">
                  {params.strongholdReductionPct}% (-{simulation.strongholdShaved} margin)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={params.strongholdReductionPct}
                onChange={(e) => updateParam('strongholdReductionPct', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
              <p className="text-xs text-slate-500">Ganga Bhogpur, Dhari, Pharsula, Mohanchatti, Mala, Laxmanjhula, Sirasu, Bhankot, Kathud Bada, etc.</p>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-200 font-medium">5. Net New Voter / Anti-Incumbency Mobilization</span>
                <span className="text-sky-400 font-bold">+{params.newTurnoutBoost.toLocaleString()} votes</span>
              </div>
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={params.newTurnoutBoost}
                onChange={(e) => updateParam('newTurnoutBoost', Number(e.target.value))}
                className="w-full accent-sky-400"
              />
              <p className="text-xs text-slate-500">Youth, women, &amp; service/migrant voters mobilized around local issues &amp; BJP factionalism.</p>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-rose-300 font-medium">6. SIR Voter Deletion Risk (INC-leaning voters deleted)</span>
                  <span className="text-rose-400 font-bold">-{params.sirIncLoss.toLocaleString()} voters</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6000"
                  step="100"
                  value={params.sirIncLoss}
                  onChange={(e) => updateParam('sirIncLoss', Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
                <p className="text-xs text-slate-500">Yamkeshwar saw ~7,400+ net voter reduction (~8.4%) during 2025–26 SIR. Model how many deleted voters were INC-leaning.</p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-emerald-300 font-medium">7. Form-6 Re-Inclusion Drive (% restored before 2027)</span>
                  <span className="text-emerald-400 font-bold">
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
                  className="w-full accent-emerald-400"
                />
                <p className="text-xs text-slate-500">Restoring wrongly deleted / migrant voters via Form-6 (voters.eci.gov.in / ECINet / BLOs) directly cuts the SIR penalty.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div
            className={`rounded-xl p-6 border flex flex-col justify-between ${
              simulation.isWin
                ? 'bg-gradient-to-b from-emerald-950/60 to-slate-900 border-emerald-500/40'
                : 'bg-gradient-to-b from-rose-950/50 to-slate-900 border-rose-500/40'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                {simulation.isWin ? (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Projected INC Victory
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-rose-400">
                    <AlertTriangle className="w-4 h-4" /> Still Trailing
                  </span>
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
                    {simulation.projectedMargin > 0
                      ? `+${simulation.projectedMargin.toLocaleString()}`
                      : simulation.projectedMargin.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setParams(WINNING_PRESET_PARAMS)}
              className="mt-6 w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              Load Winning Blueprint Preset (incl. SIR Defense)
            </button>
          </div>

          {/* Save Scenario to Bun SQLite */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <BookmarkPlus className="w-4 h-4 text-sky-400" />
              Save &amp; Compare Scenarios
            </h3>
            <form onSubmit={handleSave} className="flex gap-2">
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="Scenario name..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                disabled={saving || !scenarioName.trim()}
                className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30 disabled:opacity-50 text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </form>
            {scenarios.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                {scenarios.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                  >
                    <button
                      onClick={() => setParams(JSON.parse(s.params_json))}
                      className="text-left flex-1 cursor-pointer hover:text-sky-300"
                    >
                      <p className="font-medium text-white truncate">{s.name}</p>
                      <p className={s.projected_margin > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        Margin: {s.projected_margin > 0 ? `+${s.projected_margin}` : s.projected_margin}
                      </p>
                    </button>
                    <button
                      onClick={() => onDeleteScenario(s.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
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
