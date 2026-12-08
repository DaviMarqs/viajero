import { convert, estimateTripCost, flightFareBrl, loadRates, travelersFor } from './trip-cost';

const rates = { EUR: 1, BRL: 6, USD: 1.2, JPY: 160 };
const lisbon = { currency_code: 'EUR', daily_budget_low: '65', daily_budget_mid: '130', daily_budget_high: '260' };

describe('trip-cost', () => {
  it('mapeia companhia em pessoas e pais em passagem', () => {
    expect([travelersFor('solo'), travelersFor('couple'), travelersFor('friends'), travelersFor('family'), travelersFor(undefined)]).toEqual([1, 2, 3, 4, 1]);
    expect(flightFareBrl('Portugal')).toBe(6000);
    expect(flightFareBrl('Japão')).toBe(8500);
    expect(flightFareBrl('Argentina')).toBe(2600);
    expect(flightFareBrl('Brasil')).toBe(1300);
    expect(flightFareBrl('Atlantida')).toBe(6000);
  });

  it('converte pela base EUR', () => {
    expect(convert(10, 'EUR', 'BRL', rates)).toBe(60);
    expect(convert(60, 'BRL', 'USD', rates)).toBeCloseTo(12);
    expect(convert(5, 'XXX', 'BRL', rates)).toBe(5);
  });

  it('Europa de casal por uma semana nunca sai por poucos mil reais', () => {
    const estimate = estimateTripCost({ costProfile: lisbon, country: 'Portugal', days: 7, companionship: 'couple', hotelLevel: 'mid', currency: 'BRL', rates })!;
    expect(estimate.travelers).toBe(2);
    expect(estimate.daily_per_person).toBe(780);
    expect(estimate.ground_total).toBe(9282);
    expect(estimate.flights_total).toBe(12000);
    expect(estimate.total).toBe(21282);
  });

  it('sem perfil de custo ou dias nao estima', () => {
    expect(estimateTripCost({ costProfile: null, country: 'Portugal', days: 3, currency: 'BRL', rates })).toBeNull();
    expect(estimateTripCost({ costProfile: lisbon, country: 'Portugal', days: 0, currency: 'BRL', rates })).toBeNull();
  });

  it('usa cotacoes de reserva quando a API de cambio falha', async () => {
    const failing = (() => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
    const fallback = await loadRates(failing);
    expect(fallback.BRL).toBeGreaterThan(0);
    expect(fallback.EUR).toBe(1);
  });
});
