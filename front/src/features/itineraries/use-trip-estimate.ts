import { useEffect, useState } from "react";
import { apiRequest, type ApiSuccessResponse } from "@/lib/api";

/** Estimativa de custo da viagem calculada pelo backend a partir do perfil de custo do destino. */
export interface TripEstimate {
  currency_code: string;
  travelers: number;
  days: number;
  hotel_level: "budget" | "mid" | "luxury";
  daily_per_person: number;
  /** Hospedagem, refeições, passeios e transporte local para o grupo. */
  ground_total: number;
  /** Passagens aéreas de ida e volta a partir do Brasil para o grupo. */
  flights_total: number;
  total: number;
}

export interface TripEstimateQuery {
  destinationId?: number | string | null;
  days?: number | null;
  companionship?: string | null;
  hotelLevel?: string | null;
  currency?: string | null;
}

export function useTripEstimate({ destinationId, days, companionship, hotelLevel, currency }: TripEstimateQuery) {
  const [result, setResult] = useState<{ key: string; estimate: TripEstimate | null } | null>(null);
  const key = [destinationId, days, companionship, hotelLevel, currency].join("|");
  const ready = destinationId != null && destinationId !== "" && !!days && days > 0 && days <= 60;
  useEffect(() => {
    if (!ready) return;
    let active = true;
    const timer = window.setTimeout(() => {
      apiRequest<ApiSuccessResponse<TripEstimate | null>>(`/api/destinations/${destinationId}/trip-estimate`, undefined, {
        days, companionship: companionship || undefined, hotel_level: hotelLevel || undefined, currency: currency || "BRL",
      })
        .then(response => { if (active) setResult({ key, estimate: response.data ?? null }); })
        .catch(() => { if (active) setResult({ key, estimate: null }); });
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [ready, key, destinationId, days, companionship, hotelLevel, currency]);
  // Só devolve a estimativa dos parâmetros atuais: troca de dias ou companhia não mostra valor antigo.
  return ready && result?.key === key ? result.estimate : null;
}
