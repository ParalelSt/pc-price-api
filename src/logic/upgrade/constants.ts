import { UseCase, Resolution } from "./types";

export const USE_CASE_WEIGHTS: Record<UseCase, { cpu: number; gpu: number }> = {
  gaming: { cpu: 0.4, gpu: 0.6 },
  editing: { cpu: 0.6, gpu: 0.4 },
  streaming: { cpu: 0.5, gpu: 0.5 },
};

export const GPU_PRESSURE_MULTIPLIER = 1.15;

export const RESOLUTION_GPU_MULTIPLIER: Record<Resolution, number> = {
  "1080p": 1.0,
  "1440p": 1.2,
  "4k": 1.5,
};
