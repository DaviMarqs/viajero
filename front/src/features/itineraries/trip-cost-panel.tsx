import { AlertTriangle } from "lucide-react";
import { useMoney } from "@/contexts/currencyContext";
import type { Itinerary } from "@/types/travel";
import { useTripEstimate } from "./use-trip-estimate";

const PEOPLE: Record<string, string> = { solo: "1 pessoa", couple: "2 pessoas", friends: "3 pessoas", family: "4 pessoas" };

function tripPreferences(itinerary: Itinerary) {
  const value = itinerary.generation_context?.trip_preferences;
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

/**
 * Custos da viagem: o que o roteiro prevê no destino (hospedagem, refeições, passeios e transporte
 * local) mais as passagens aéreas estimadas a partir do Brasil. Avisa quando o total passa do orçamento.
 */
export function TripCostPanel({ itinerary, days }: { itinerary: Itinerary; days: number }) {
  const { money } = useMoney();
  const prefs = tripPreferences(itinerary);
  const currency = itinerary.currency_code || "BRL";
  const destinationId = typeof itinerary.destination === "object" && itinerary.destination ? itinerary.destination.id : itinerary.destination;
  const ready = itinerary.generation_status === "ready";
  const estimate = useTripEstimate({
    destinationId: ready ? destinationId : null,
    days: days || Number(prefs.preferred_trip_length_days) || null,
    companionship: typeof prefs.companionship === "string" ? prefs.companionship : null,
    hotelLevel: typeof prefs.hotel_level === "string" ? prefs.hotel_level : null,
    currency,
  });
  const ground = Number(itinerary.budget_total);
  const hasGround = ready && itinerary.budget_total != null && itinerary.budget_total !== "" && Number.isFinite(ground);
  const total = hasGround && estimate ? ground + estimate.flights_total : null;
  const budgetMax = Number(prefs.budget_max);
  const overBudget = total != null && Number.isFinite(budgetMax) && budgetMax > 0 && total > budgetMax;
  const people = typeof prefs.companionship === "string" ? PEOPLE[prefs.companionship] : undefined;

  return (
    <div className="space-y-4">
      <dl className="space-y-3">
        <div className="space-y-1">
          <dt className="text-sm text-muted-foreground">No destino (hospedagem, refeições e passeios)</dt>
          <dd className="text-xl font-medium tabular-nums">{hasGround ? money(ground, currency) : "—"}</dd>
        </div>
        {estimate && hasGround && (
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">Passagens aéreas estimadas (ida e volta{people ? `, ${people}` : ""})</dt>
            <dd className="text-xl font-medium tabular-nums">{money(estimate.flights_total, currency)}</dd>
          </div>
        )}
        {total != null && (
          <div className="space-y-1 border-t border-line pt-3">
            <dt className="text-sm text-muted-foreground">Custo total estimado da viagem</dt>
            <dd className="text-2xl font-medium tabular-nums">{money(total, currency)}</dd>
          </div>
        )}
      </dl>
      {overBudget && (
        <p role="status" className="flex gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>O total estimado passa do seu orçamento máximo ({money(budgetMax, currency)}). Considere menos dias, hospedagem mais simples ou aumentar o orçamento.</span>
        </p>
      )}
      <p className="text-xs text-muted-foreground">Valores aproximados, com base em preços médios de mercado. Passagens partindo do Brasil em classe econômica; o preço real varia com a data e a antecedência.</p>
    </div>
  );
}
