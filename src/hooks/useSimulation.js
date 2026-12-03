import { useMemo } from 'react';

export function useSimulation(data, params) {
  return useMemo(() => {
    if (!data) return null;
    const {
      recoveryPct,
      othersConsolidationPct,
      battlegroundSwingPerBooth,
      strongholdReductionPct,
      newTurnoutBoost,
      sirIncLoss,
      form6RecoveryPct,
    } = params;

    const baseInc = 17980;
    const baseBjp = 28390;

    const fromOthers = Math.round(2155 * (othersConsolidationPct / 100));
    const swingGain = 66 * battlegroundSwingPerBooth;
    const strongholdShaved = Math.round(2951 * (strongholdReductionPct / 100));
    const turnoutRetentionDelta = Math.round(((recoveryPct - 100) / 100) * 5426);
    const netSirPenalty = Math.round(sirIncLoss * (1 - form6RecoveryPct / 100));

    const projectedInc =
      baseInc +
      fromOthers +
      swingGain +
      Math.round(strongholdShaved * 0.4) +
      newTurnoutBoost +
      turnoutRetentionDelta -
      netSirPenalty;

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
  }, [data, params]);
}
