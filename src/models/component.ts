export type ComponentTier = "low" | "mid" | "high" | "enthusiast";

export interface BaseComponent {
  id: string;
  name: string;
  score: number; // normalized performance score
  tdp: number; // watts
  tier: ComponentTier;
  released: number;
}
