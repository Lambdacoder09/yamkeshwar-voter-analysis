import { BarChart3, Sliders, AlertTriangle, MapPin, Target } from 'lucide-react';

export const TIER_COLORS = {
  'Core Fortress (Won Both)': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'INC Lead / Retained': 'bg-teal-50 text-teal-700 border-teal-200',
  'High-Priority Swing (<=35 Margin)': 'bg-amber-50 text-amber-800 border-amber-200',
  'High-Volume Battleground': 'bg-sky-50 text-sky-700 border-sky-200',
  'Convertible Moderate': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'BJP Stronghold (Damage Control)': 'bg-rose-50 text-rose-700 border-rose-200',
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
