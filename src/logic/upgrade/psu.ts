import { CPU } from "../../models/cpu.js";
import { GPU } from "../../models/gpu.js";

const SYSTEM_OVERHEAD_WATTS = 100; // motherboard, fans, drives
const HEADROOM_MULTIPLIER = 1.3; // 30% safety margin

export function recommendPSU(cpu: CPU, gpu: GPU): number {
  const estimatedDraw = cpu.tdp + gpu.tdp + SYSTEM_OVERHEAD_WATTS;

  const withHeadroom = Math.ceil(estimatedDraw * HEADROOM_MULTIPLIER);

  // Round to common PSU sizes
  const STANDARD_PSUS = [450, 550, 650, 750, 850, 1000];

  return STANDARD_PSUS.find((w) => w >= withHeadroom) ?? 1000;
}
