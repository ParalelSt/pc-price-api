export type UseCase = "gaming" | "editing" | "streaming";
export type Resolution = "1080p" | "1440p" | "4k";

export interface UpgradeDebug {
  cpuScore: number;
  gpuScore: number;
  cpuEffective: number;
  gpuEffective: number;
  resolutionMultiplier: number;
  gpuPressureApplied: boolean;
}

export interface UpgradeInput {
  cpuId: string;
  gpuId: string;
  ramGb: number;
  useCase: UseCase;
  resolution: Resolution;
}

export interface UpgradeResult {
  limitingComponent: "cpu" | "gpu" | "balanced";
  upgradePriority: Array<"cpu" | "gpu" | "ram">;
  estimatedGainPercent: number;
  confidence: "low" | "medium" | "high";
  recommendedPsuWattage: number;
  recommendedRamGb: number | null;
  explanation: string;

  debug: UpgradeDebug;
}
