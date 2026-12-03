import { BarChart3, Sliders, AlertTriangle, MapPin, Target } from 'lucide-react';

export const TIER_COLORS = {
  'Core Fortress (Won Both)': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'INC Lead / Retained': 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  'High-Priority Swing (<=35 Margin)': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'High-Volume Battleground': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Convertible Moderate': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  'BJP Stronghold (Damage Control)': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export const NAV_TABS = [
  { id: 'overview', label: 'Overview & Clusters', shortLabel: 'Overview', icon: BarChart3 },
  { id: 'simulator', label: '2027 Win Simulator', shortLabel: 'Simulator', icon: Sliders },
  { id: 'sir', label: 'SIR Risk & Seats', shortLabel: 'SIR Risk', icon: AlertTriangle },
  { id: 'booths', label: '175 Booth Explorer', shortLabel: 'Booths', icon: MapPin },
  { id: 'patterns', label: 'Patterns & 2027 Intel', shortLabel: 'Intel', icon: Target },
];

export const DEFAULT_SIM_PARAMS = {
  recoveryPct: 75,
  othersConsolidationPct: 60,
  battlegroundSwingPerBooth: 45,
  strongholdReductionPct: 25,
  newTurnoutBoost: 1800,
  sirIncLoss: 2800,
  form6RecoveryPct: 70,
};

export const WINNING_PRESET_PARAMS = {
  recoveryPct: 100,
  othersConsolidationPct: 65,
  battlegroundSwingPerBooth: 60,
  strongholdReductionPct: 30,
  newTurnoutBoost: 2200,
  sirIncLoss: 2800,
  form6RecoveryPct: 85,
};
