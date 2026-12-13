/**
 * Pure deterministic budget calculation and tier selection helpers.
 * Never invents prices: all rates originate from MongoDB documents or explicit estimates.
 */

export function determineBudgetTier({
  totalBudget,
  travellers = 1,
  daysCount = 1,
  estimatedDailyBudget,
}) {
  const safeTravellers = Math.max(1, Number(travellers) || 1);
  const safeDays = Math.max(1, Number(daysCount) || 1);
  const perPersonPerDay = Number(totalBudget) / (safeTravellers * safeDays);

  const budgetThreshold = estimatedDailyBudget?.budget ?? 1500;
  const midThreshold = estimatedDailyBudget?.mid ?? 2800;
  const luxuryThreshold = estimatedDailyBudget?.luxury ?? 5500;

  // Total trip budget includes transit + stay + daily living; living is ~45% of total
  if (perPersonPerDay <= budgetThreshold * 2.2) {
    return 'budget';
  }
  if (perPersonPerDay <= midThreshold * 2.2 && perPersonPerDay < luxuryThreshold * 1.6) {
    return 'mid';
  }
  return 'luxury';
}

export function roundToNearest50(amount) {
  return Math.max(0, Math.round(amount / 50) * 50);
}

export function computeDailyAllowances({ estimatedDailyBudget, tier = 'mid', travellers = 1 }) {
  const safeTravellers = Math.max(1, Number(travellers) || 1);
  const basePerPerson =
    estimatedDailyBudget?.[tier] ??
    (tier === 'budget' ? 1400 : tier === 'luxury' ? 5200 : 2600);

  // Split destination daily living allowance transparently between meals and local transit
  const foodBudget = roundToNearest50(basePerPerson * 0.58) * safeTravellers;
  const localTravelBudget = roundToNearest50(basePerPerson * 0.42) * safeTravellers;

  return {
    foodBudget,
    localTravelBudget,
  };
}

export function calculateTripBudget({
  totalBudget = 0,
  travellers = 1,
  nights = 1,
  selectedTransport = null,
  selectedStay = null,
  days = [],
}) {
  const safeTravellers = Math.max(1, Number(travellers) || 1);
  const safeNights = Math.max(0, Number(nights) || 0);
  const safeBudget = Math.max(0, Number(totalBudget) || 0);

  const transportUnitPrice = Number(selectedTransport?.samplePrice ?? selectedTransport?.unitPrice ?? 0);
  const transportTotal = transportUnitPrice * safeTravellers;

  let stayTotal = 0;
  let rooms = 0;
  if (selectedStay && safeNights > 0) {
    const maxGuests = Math.max(1, Number(selectedStay.maxGuestsPerRoom) || 2);
    rooms = Math.max(1, Math.ceil(safeTravellers / maxGuests));
    stayTotal = Number(selectedStay.pricePerNight || 0) * safeNights * rooms;
  }

  let activitiesTotal = 0;
  let foodTotal = 0;
  let localTravelTotal = 0;

  const normalizedDays = days.map((day) => {
    const dayActivities = (day.items || []).reduce((sum, item) => {
      const unitFee = Number(item.entryFee ?? item.estimatedCost ?? 0);
      return sum + unitFee * safeTravellers;
    }, 0);

    const dayFood = Math.max(0, Number(day.foodBudget || 0));
    const dayLocal = Math.max(0, Number(day.localTravelBudget || 0));
    const dayTotalCost = dayActivities + dayFood + dayLocal;

    activitiesTotal += dayActivities;
    foodTotal += dayFood;
    localTravelTotal += dayLocal;

    return {
      ...day,
      dayTotalCost,
    };
  });

  const grandTotal =
    transportTotal + stayTotal + activitiesTotal + foodTotal + localTravelTotal;
  const remainingBudget = safeBudget - grandTotal;
  const perPersonCost = Math.round(grandTotal / safeTravellers);

  return {
    days: normalizedDays,
    stayRooms: rooms,
    budgetBreakdown: {
      transportTotal,
      stayTotal,
      activitiesTotal,
      foodTotal,
      localTravelTotal,
      grandTotal,
      remainingBudget,
      perPersonCost,
      withinBudget: grandTotal <= safeBudget,
    },
  };
}
