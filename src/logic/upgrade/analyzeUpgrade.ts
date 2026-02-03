import { findCPU, findGPU } from "../../data/index";
import { UpgradeInput, UpgradeResult } from "./types";
import { USE_CASE_WEIGHTS, RESOLUTION_GPU_MULTIPLIER } from "./constants";
import { recommendPSU } from "./psu";
import { recommendRam } from "./ram";
import { generateExplanation } from "./explanation";

export function analyzeUpgrade(input: UpgradeInput): UpgradeResult {
  const BOTTLENECK_THRESHOLD = 1.05; // 5%

  const cpu = findCPU(input.cpuId);
  const gpu = findGPU(input.gpuId);

  if (!cpu || !gpu) {
    throw new Error("Invalid CPU or GPU ID");
  }

  const weights = USE_CASE_WEIGHTS[input.useCase];
  const resolutionMultiplier = RESOLUTION_GPU_MULTIPLIER[input.resolution];

  const baseCpuEffective = cpu.score * weights.cpu;
  let baseGpuEffective = gpu.score * weights.gpu * resolutionMultiplier;

  let gpuPressureApplied = false;

  if (input.useCase === "gaming") {
    baseGpuEffective *= 1.15;
    gpuPressureApplied = true;
  }

  const effectiveCpuScore = baseCpuEffective;
  const effectiveGpuScore = baseGpuEffective;

  let limitingComponent: UpgradeResult["limitingComponent"] = "balanced";

  if (effectiveCpuScore < effectiveGpuScore / BOTTLENECK_THRESHOLD) {
    limitingComponent = "cpu";
  } else if (effectiveGpuScore < effectiveCpuScore / BOTTLENECK_THRESHOLD) {
    limitingComponent = "gpu";
  }

  const recommendedPsuWattage = recommendPSU(cpu, gpu);
  const recommendedRamGb = recommendRam(input.ramGb, input.useCase);

  const upgradePriority: UpgradeResult["upgradePriority"] = [];

  if (limitingComponent === "gpu") upgradePriority.push("gpu");
  if (limitingComponent === "cpu") upgradePriority.push("cpu");

  if (input.ramGb < 16) upgradePriority.push("ram");

  let estimatedGainPercent = 0;

  if (limitingComponent === "gpu") {
    estimatedGainPercent = Math.min(
      Math.round(
        ((effectiveGpuScore - effectiveCpuScore) / effectiveGpuScore) * 100,
      ) + 15,
      60,
    );
  } else if (limitingComponent === "cpu") {
    estimatedGainPercent = Math.min(
      Math.round(
        ((effectiveCpuScore - effectiveGpuScore) / effectiveCpuScore) * 100,
      ) + 10,
      50,
    );
  }

  const confidence: UpgradeResult["confidence"] =
    upgradePriority.length === 1 ? "high" : "medium";

  const explanation = generateExplanation(
    limitingComponent,
    input.useCase,
    input.resolution,
    estimatedGainPercent,
  );

  return {
    limitingComponent,
    upgradePriority,
    estimatedGainPercent,
    confidence,
    explanation,
    recommendedPsuWattage,
    recommendedRamGb,
    debug: {
      cpuScore: cpu.score,
      gpuScore: gpu.score,
      cpuEffective: effectiveCpuScore,
      gpuEffective: effectiveGpuScore,
      resolutionMultiplier,
      gpuPressureApplied,
    },
  };
}
