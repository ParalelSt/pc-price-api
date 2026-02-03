import { CPUs } from "./cpu";
import { GPUs } from "./gpu";
import { CPU } from "../models/cpu";
import { GPU } from "../models/gpu";

export function findCPU(id: string): CPU | undefined {
  return CPUs.find((cpu) => cpu.id === id);
}

export function findGPU(id: string): GPU | undefined {
  return GPUs.find((gpu) => gpu.id === id);
}
