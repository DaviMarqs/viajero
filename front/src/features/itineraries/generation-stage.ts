export const generationStages = ["requesting", "preparing", "generating", "saving", "ready"] as const;
export type GenerationStage = (typeof generationStages)[number];

export function advanceGenerationStage(current: GenerationStage, reported: unknown): GenerationStage {
  if (reported !== "preparing" && reported !== "generating" && reported !== "saving") return current;
  return generationStages.indexOf(reported) > generationStages.indexOf(current) ? reported : current;
}
