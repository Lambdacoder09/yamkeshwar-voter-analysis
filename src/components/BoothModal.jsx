import React, { useEffect, useState } from 'react';
import { Save, Trash2, X } from 'lucide-react';
import { TIER_COLORS } from '../constants/electoral';

export default function BoothModal({ booth, existingNote, onSaveNote, onDeleteNote, onClose }) {
  const [status, setStatus] = useState(existingNote?.status || 'Verified');
  const [sirDeleted, setSirDeleted] = useState(existingNote?.sir_deleted ?? 0);
  const [form6Submitted, setForm6Submitted] = useState(existingNote?.form6_submitted ?? 0);
  const [coordinator, setCoordinator] = useState(existingNote?.coordinator || '');
  const [note, setNote] = useState(existingNote?.note || '');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setStatus(existingNote?.status || 'Verified');
    setSirDeleted(existingNote?.sir_deleted ?? 0);
    setForm6Submitted(existingNote?.form6_submitted ?? 0);
    setCoordinator(existingNote?.coordinator || '');
    setNote(existingNote?.note || '');
  }, [booth?.sno_2022, existingNote]);

  if (!booth) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveNote({
        sno_2022: booth.sno_2022,
        status,
        sir_deleted: Number(sirDeleted) || 0,
        form6_submitted: Number(form6Submitted) || 0,
        coordinator,
        note,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-mono text-sky-400">
              Booth #{booth.sno_2022}{' '}
              {booth.sno_2024 && booth.sno_2024 !== booth.sno_2022 ? `(2024 #${booth.sno_2024})` : ''}
            </span>
            <h3 className="text-lg font-bold text-white">{booth.name_en}</h3>
            <p className="text-sm text-slate-400">{booth.name_hi}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300">{booth.cluster}</span>
          <span className={`text-xs px-2.5 py-1 rounded border ${TIER_COLORS[booth.strategy_tier]}`}>
            {booth.strategy_tier}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold uppercase">2022 Assembly</p>
            <p className="text-sm mt-2 flex justify-between">
              <span className="text-orange-400">BJP (Renu Bisht)</span>
              <strong>{booth.y2022.bjp}</strong>
            </p>
            <p className="text-sm mt-1 flex justify-between">
              <span className="text-sky-400">INC (Shailendra)</span>
              <strong>{booth.y2022.inc}</strong>
            </p>
            <p className="text-sm mt-1 flex justify-between">
              <span className="text-slate-400">Total Polled</span>
              <strong>{booth.y2022.total}</strong>
            </p>
            <p className="text-xs mt-2 pt-2 border-t border-slate-800 flex justify-between">
              <span>INC Share</span>
              <strong className="text-sky-300">{booth.y2022.inc_pct}%</strong>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold uppercase">2024 Lok Sabha</p>
            {booth.y2024 ? (
              <>
                <p className="text-sm mt-2 flex justify-between">
                  <span className="text-orange-400">BJP (Anil Baluni)</span>
                  <strong>{booth.y2024.bjp}</strong>
                </p>
                <p className="text-sm mt-1 flex justify-between">
                  <span className="text-sky-400">INC (Ganesh Godiyal)</span>
                  <strong>{booth.y2024.inc}</strong>
                </p>
                <p className="text-sm mt-1 flex justify-between">
                  <span className="text-amber-300">Others + NOTA</span>
                  <strong>{booth.y2024.others + booth.y2024.nota}</strong>
                </p>
                <p className="text-xs mt-2 pt-2 border-t border-slate-800 flex justify-between">
                  <span>INC Share</span>
                  <strong className="text-sky-300">{booth.y2024.inc_pct}%</strong>
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-400 mt-3">{booth.mapping_note}</p>
            )}
          </div>
        </div>

        {/* Field Worker Verification & SIR Form-6 Tracker */}
        <form onSubmit={handleSave} className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Field Worker &amp; SIR Verification Log
            </h4>
            {savedToast && <span className="text-xs text-emerald-400 font-medium">Saved!</span>}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
              >
                <option value="Verified">Verified</option>
                <option value="At Risk">At Risk</option>
                <option value="Action Needed">Action Needed</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">SIR Deleted</label>
              <input
                type="number"
                min="0"
                value={sirDeleted}
                onChange={(e) => setSirDeleted(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Form-6 Filed</label>
              <input
                type="number"
                min="0"
                value={form6Submitted}
                onChange={(e) => setForm6Submitted(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <input
              type="text"
              value={coordinator}
              onChange={(e) => setCoordinator(e.target.value)}
              placeholder="BLA / Booth Coordinator Name & Phone..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
            />
          </div>

          <div>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ground notes, local issues, migrant voter list..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            {existingNote ? (
              <button
                type="button"
                onClick={() => onDeleteNote(booth.sno_2022)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear Note
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">Mapping: {booth.mapping_note}</span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Field Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
