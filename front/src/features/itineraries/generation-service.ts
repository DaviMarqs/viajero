import { apiRequest, type ApiSuccessResponse } from "@/lib/api";
import type { TripPreferenceUpsertInput } from "@/lib/profiles";
import type { Destination, Itinerary } from "@/types/travel";
import { advanceGenerationStage, type GenerationStage } from "./generation-stage";

type Progress = { stage: GenerationStage | "creating"; itineraryId?: Itinerary["id"] };

function waitForNextPoll(signal: AbortSignal, delay: number) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const onAbort = () => { window.clearTimeout(timer); reject(signal.reason); };
    const timer = window.setTimeout(() => { signal.removeEventListener("abort", onAbort); resolve(); }, delay);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function requestItineraryGeneration(id: Itinerary["id"], signal: AbortSignal, onStage: (stage: GenerationStage) => void) {
  const path = `/api/itineraries/${id}/`;
  const progress = new AbortController();
  const progressSignal = AbortSignal.any([signal, progress.signal]);
  const read = (requestSignal: AbortSignal) => apiRequest<ApiSuccessResponse<Itinerary>>(path, { signal: requestSignal, cache: "no-store" });
  let current: GenerationStage = "requesting";
  onStage(current);
  const report = (itinerary?: Itinerary) => {
    if (itinerary?.generation_status !== "generating") return;
    const next = advanceGenerationStage(current, itinerary.generation_context?.progress_stage);
    if (next !== current) onStage(current = next);
  };

  const watch = async () => {
    while (!progressSignal.aborted) {
      await waitForNextPoll(progressSignal, 1000);
      try {
        const { data } = await read(progressSignal);
        if (!progressSignal.aborted) report(data);
      } catch {
        // Progress reads are optional while the generation request is pending.
      }
    }
  };
  const watching = watch().catch(() => undefined);
  let itinerary: Itinerary | undefined;
  try {
    ({ data: itinerary } = await apiRequest<ApiSuccessResponse<Itinerary>>(`${path}generate/`, { method: "POST", signal }));
  } finally {
    progress.abort();
    await watching;
  }

  // Older servers can acknowledge the request before returning a finished itinerary.
  for (let attempt = 0; attempt < 30 && itinerary?.generation_status !== "ready" && itinerary?.generation_status !== "failed"; attempt += 1) {
    report(itinerary);
    if (attempt > 0) await waitForNextPoll(signal, 3000);
    ({ data: itinerary } = await read(signal));
    if (!itinerary) throw new Error("Não foi possível carregar o roteiro.");
  }
  signal.throwIfAborted();
  if (itinerary?.generation_status === "ready") {
    onStage("ready");
    return itinerary;
  }
  if (itinerary?.generation_status === "failed") throw new Error("A geração falhou. Abra o roteiro para conferir o estado salvo.");
  throw new Error("A geração está demorando mais que o esperado. Abra o roteiro para continuar acompanhando.");
}

export async function generateItinerary(destination: Destination, preferences: TripPreferenceUpsertInput, signal: AbortSignal, onProgress: (progress: Progress) => void) {
  onProgress({ stage: "creating" });
  const { data } = await apiRequest<ApiSuccessResponse<Itinerary>>("/api/itineraries/", {
    method: "POST", body: JSON.stringify({ destination: destination.id, title: destination.name, trip_preferences: preferences,
      duration_days: preferences.preferred_trip_length_days, currency_code: preferences.currency_code,
      start_date: preferences.metadata.start_date, end_date: preferences.metadata.end_date }), signal,
  });
  if (!data?.id) throw new Error("Não foi possível identificar o roteiro criado. Confira seus roteiros antes de tentar novamente.");
  return requestItineraryGeneration(data.id, signal, stage => onProgress({ stage, itineraryId: data.id }));
}
