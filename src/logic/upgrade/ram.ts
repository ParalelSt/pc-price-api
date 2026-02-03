import { UseCase } from "./types.js";

export function recommendRam(
  currentRamGb: number,
  useCase: UseCase,
): number | null {
  const recommended =
    useCase === "gaming" ? 16 : useCase === "streaming" ? 32 : 32;

  if (currentRamGb >= recommended) {
    return null;
  }

  return recommended;
}
