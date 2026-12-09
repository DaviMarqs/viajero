/**
 * Estimativa de custo de uma viagem a partir do perfil de custo do destino.
 *
 * O roteiro gerado pela IA só cobre o que acontece no destino (hospedagem, refeições, passeios e
 * transporte local). Para o total não ficar irreal (ex.: Europa por R$ 5 mil com passagens), a
 * estimativa soma também passagens aéreas de ida e volta a partir do Brasil, por pessoa.
 */

export type HotelLevel = 'budget' | 'mid' | 'luxury';

export interface CostProfileLike {
  currency_code: string;
  daily_budget_low: string | number;
  daily_budget_mid: string | number;
  daily_budget_high: string | number;
}

export interface TripCostEstimate {
  currency_code: string;
  travelers: number;
  days: number;
  hotel_level: HotelLevel;
  /** Custo diário por pessoa no destino, na moeda da viagem. */
  daily_per_person: number;
  /** Hospedagem, refeições, passeios e transporte local para todo o grupo. */
  ground_total: number;
  /** Passagens aéreas de ida e volta a partir do Brasil, para todo o grupo. */
  flights_total: number;
  total: number;
}

/** Quantas pessoas cada tipo de companhia representa na estimativa. */
export function travelersFor(companionship: string | null | undefined): number {
  switch (companionship) {
    case 'couple': return 2;
    case 'friends': return 3;
    case 'family': return 4;
    default: return 1;
  }
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

const REGIONS: Array<{ fare_brl: number; countries: string[] }> = [
  { fare_brl: 1300, countries: ['brazil', 'brasil'] },
  {
    fare_brl: 2600,
    countries: ['argentina', 'uruguay', 'uruguai', 'paraguay', 'paraguai', 'chile', 'bolivia', 'peru', 'colombia', 'ecuador', 'equador', 'venezuela'],
  },
  {
    fare_brl: 5200,
    countries: [
      'united states', 'usa', 'estados unidos', 'eua', 'canada', 'mexico', 'cuba', 'panama', 'costa rica',
      'dominican republic', 'republica dominicana', 'aruba', 'bahamas', 'jamaica', 'puerto rico', 'porto rico',
    ],
  },
  {
    fare_brl: 6000,
    countries: [
      'portugal', 'spain', 'espanha', 'france', 'franca', 'italy', 'italia', 'germany', 'alemanha', 'united kingdom', 'reino unido',
      'england', 'inglaterra', 'netherlands', 'holanda', 'paises baixos', 'belgium', 'belgica', 'switzerland', 'suica', 'austria',
      'greece', 'grecia', 'ireland', 'irlanda', 'czech republic', 'czechia', 'republica tcheca', 'tchequia', 'hungary', 'hungria',
      'poland', 'polonia', 'croatia', 'croacia', 'denmark', 'dinamarca', 'sweden', 'suecia', 'norway', 'noruega', 'finland', 'finlandia',
      'iceland', 'islandia', 'scotland', 'escocia', 'turkey', 'turquia', 'russia',
    ],
  },
  { fare_brl: 7500, countries: ['egypt', 'egito', 'morocco', 'marrocos', 'south africa', 'africa do sul', 'kenya', 'quenia', 'tanzania', 'cape verde', 'cabo verde', 'angola', 'mozambique', 'mocambique'] },
  { fare_brl: 7500, countries: ['united arab emirates', 'emirados arabes unidos', 'dubai', 'israel', 'qatar', 'catar', 'jordan', 'jordania', 'saudi arabia', 'arabia saudita'] },
  {
    fare_brl: 8500,
    countries: [
      'japan', 'japao', 'china', 'south korea', 'korea', 'coreia do sul', 'coreia', 'thailand', 'tailandia', 'vietnam', 'vietna', 'india',
      'indonesia', 'singapore', 'singapura', 'malaysia', 'malasia', 'philippines', 'filipinas', 'hong kong', 'taiwan', 'maldives', 'maldivas',
    ],
  },
  { fare_brl: 9500, countries: ['australia', 'new zealand', 'nova zelandia', 'fiji', 'french polynesia', 'polinesia francesa'] },
];

/** Passagem aérea econômica de ida e volta a partir do Brasil, por pessoa, em BRL (média aproximada de mercado). */
export function flightFareBrl(country: string | null | undefined): number {
  const key = normalize(country ?? '');
  const region = REGIONS.find((item) => item.countries.includes(key));
  return region ? region.fare_brl : 6000;
}

/** Cotações aproximadas (unidades da moeda por 1 EUR), usadas quando a API de câmbio não responde. */
const FALLBACK_RATES: Record<string, number> = {
  EUR: 1, BRL: 6.2, USD: 1.08, GBP: 0.85, ARS: 1100, JPY: 165, CLP: 1000, MXN: 19.5, CAD: 1.5, AUD: 1.65, CHF: 0.95,
};

let cachedRates: { at: number; rates: Record<string, number> } | null = null;
const RATES_TTL_MS = 6 * 60 * 60 * 1000;

/** Cotações com base EUR (Frankfurter, a mesma fonte do front), com cache e fallback aproximado. */
export async function loadRates(fetchImpl: typeof fetch = fetch): Promise<Record<string, number>> {
  if (cachedRates && Date.now() - cachedRates.at < RATES_TTL_MS) return cachedRates.rates;
  try {
    const response = await fetchImpl('https://api.frankfurter.dev/v2/rates?base=EUR', { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error('formato');
    const rates: Record<string, number> = { ...FALLBACK_RATES, EUR: 1 };
    for (const item of data as Array<{ quote?: unknown; rate?: unknown }>) {
      if (typeof item?.quote === 'string' && typeof item.rate === 'number' && item.rate > 0) rates[item.quote] = item.rate;
    }
    cachedRates = { at: Date.now(), rates };
    return rates;
  } catch {
    return FALLBACK_RATES;
  }
}

export function convert(value: number, from: string, to: string, rates: Record<string, number>): number {
  if (from === to) return value;
  const source = rates[from];
  const target = rates[to];
  if (!source || !target) return value;
  return (value / source) * target;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function hotelLevelOf(value: string | null | undefined): HotelLevel {
  return value === 'mid' || value === 'luxury' ? value : 'budget';
}

export function estimateTripCost(input: {
  costProfile: CostProfileLike | null | undefined;
  country: string | null | undefined;
  days: number;
  companionship?: string | null;
  hotelLevel?: string | null;
  currency: string;
  rates: Record<string, number>;
}): TripCostEstimate | null {
  const profile = input.costProfile;
  if (!profile || !(input.days > 0)) return null;
  const level = hotelLevelOf(input.hotelLevel);
  const daily = Number(level === 'luxury' ? profile.daily_budget_high : level === 'mid' ? profile.daily_budget_mid : profile.daily_budget_low);
  if (!Number.isFinite(daily) || daily <= 0) return null;
  const travelers = travelersFor(input.companionship);
  const currency = input.currency || 'BRL';
  const dailyPerPerson = convert(daily, profile.currency_code || 'BRL', currency, input.rates);
  // Hospedagem é dividida no grupo: cada pessoa a mais custa ~70% de quem viaja sozinho.
  const groupFactor = 1 + (travelers - 1) * 0.7;
  const groundTotal = dailyPerPerson * input.days * groupFactor;
  const flightsTotal = convert(flightFareBrl(input.country), 'BRL', currency, input.rates) * travelers;
  return {
    currency_code: currency,
    travelers,
    days: input.days,
    hotel_level: level,
    daily_per_person: round(dailyPerPerson),
    ground_total: round(groundTotal),
    flights_total: round(flightsTotal),
    total: round(groundTotal + flightsTotal),
  };
}
