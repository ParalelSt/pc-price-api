import { UpgradeResult } from "./types";
import { Resolution, UseCase } from "./types";

export function generateExplanation(
  limitingComponent: UpgradeResult["limitingComponent"],
  useCase: UseCase,
  resolution: Resolution,
  estimatedGainPercent: number,
): string {
  if (limitingComponent === "balanced") {
    return "Your CPU and GPU are well-balanced for this workload. No immediate upgrade needed.";
  }

  const resolutionText =
    resolution === "1080p"
      ? "1080p gaming"
      : resolution === "1440p"
        ? "1440p gaming"
        : "4K gaming";

  const useCaseText =
    useCase === "gaming"
      ? "gaming"
      : useCase === "editing"
        ? "video editing"
        : "streaming";

  if (limitingComponent === "gpu") {
    return `GPU performance is significantly lower than CPU for ${useCaseText} at ${resolutionText}. Upgrading your GPU could yield approximately ${estimatedGainPercent}% performance improvement.`;
  }

  // limitingComponent === "cpu"
  return `CPU performance is significantly lower than GPU for ${useCaseText} at ${resolutionText}. Upgrading your CPU could yield approximately ${estimatedGainPercent}% performance improvement.`;
}
