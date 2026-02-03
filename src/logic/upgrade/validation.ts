import { z } from "zod";

export const UpgradeInputSchema = z.object({
  cpuId: z.string().min(1, "cpuId is required"),
  gpuId: z.string().min(1, "gpuId is required"),
  ramGb: z
    .number()
    .int("ramGb must be an integer")
    .min(4, "ramGb must be at least 4 GB")
    .max(128, "ramGb must not exceed 128 GB"),
  useCase: z
    .enum(["gaming", "editing", "streaming"])
    .refine(
      (val) => ["gaming", "editing", "streaming"].includes(val),
      "useCase must be 'gaming', 'editing', or 'streaming'",
    ),
  resolution: z
    .enum(["1080p", "1440p", "4k"])
    .refine(
      (val) => ["1080p", "1440p", "4k"].includes(val),
      "resolution must be '1080p', '1440p', or '4k'",
    ),
});

export type ValidatedUpgradeInput = z.infer<typeof UpgradeInputSchema>;

export function validateUpgradeInput(data: unknown) {
  return UpgradeInputSchema.safeParse(data);
}
