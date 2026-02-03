import { CPU } from "../models/cpu";

export const CPUs: CPU[] = [
  {
    id: "r5-3600",
    name: "Ryzen 5 3600",
    score: 520,
    tdp: 65,
    tier: "mid",
    released: 2019,
    cores: 6,
    threads: 12,
    socket: "AM4",
  },
  {
    id: "r5-5600",
    name: "Ryzen 5 5600",
    score: 680,
    tdp: 65,
    tier: "mid",
    released: 2022,
    cores: 6,
    threads: 12,
    socket: "AM4",
  },
];
