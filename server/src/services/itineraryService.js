import { calculateTripBudget, computeDailyAllowances, determineBudgetTier } from './budgetService.js';

const SLOT_START_TIMES = {
  morning: '09:30',
  afternoon: '13:30',
  evening: '17:00',
  any: '11:00',
};

const SLOT_ORDER = ['morning', 'afternoon', 'evening'];

const PACE_SPOTS_PER_DAY = {
  relaxed: 2,
  balanced: 3,
  packed: 4,
};

export function computeTripDateRange({ startDate, endDate, defaultDays = 3 }) {
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 7 * 86400000);

  let start = startDate ? new Date(startDate) : defaultStart;
  if (Number.isNaN(start.getTime())) start = defaultStart;

  let end = endDate
    ? new Date(endDate)
    : new Date(start.getTime() + (defaultDays - 1) * 86400000);
  if (Number.isNaN(end.getTime()) || end < start) {
    end = new Date(start.getTime() + (defaultDays - 1) * 86400000);
  }

  const diffDays = Math.round((end - start) / 86400000) + 1;
  const daysCount = Math.max(1, Math.min(diffDays, 10));
  const nights = Math.max(0, daysCount - 1);

  const dateStrings = Array.from({ length: daysCount }, (_, idx) => {
    const d = new Date(start.getTime() + idx * 86400000);
    return d.toISOString().slice(0, 10);
  });

  return {
    startDate: dateStrings[0],
    endDate: dateStrings[dateStrings.length - 1],
    daysCount,
    nights,
    dateStrings,
  };
}

export function pickBestStay({ stays = [], travellers = 1, nights = 1, stayBudgetCap = 0, preferredStayId }) {
  if (!stays.length) return null;

  if (preferredStayId) {
    const exact = stays.find((s) => String(s._id) === String(preferredStayId));
    if (exact) return exact;
  }

  if (nights <= 0) return stays[0];

  const scored = stays.map((stay) => {
    const rooms = Math.max(1, Math.ceil(travellers / (stay.maxGuestsPerRoom || 2)));
    const totalCost = stay.pricePerNight * nights * rooms;
    const fitsCap = stayBudgetCap > 0 ? totalCost <= stayBudgetCap : true;
    return { stay, totalCost, fitsCap };
  });

  const fitting = scored
    .filter((entry) => entry.fitsCap)
    .sort((a, b) => (b.stay.rating || 4) - (a.stay.rating || 4));

  if (fitting.length > 0) return fitting[0].stay;

  // Tight budget fallback: return lowest total cost stay
  return scored.sort((a, b) => a.totalCost - b.totalCost)[0].stay;
}

export function pickBestTransport({
  transports = [],
  travellers = 1,
  transportBudgetCap = 0,
  preferredTransportId,
}) {
  if (!transports.length) return null;

  if (preferredTransportId) {
    const exact = transports.find((t) => String(t._id) === String(preferredTransportId));
    if (exact) return exact;
  }

  const scored = transports.map((option) => {
    const totalCost = option.samplePrice * travellers;
    const fitsCap = transportBudgetCap > 0 ? totalCost <= transportBudgetCap : true;
    return { option, totalCost, fitsCap };
  });

  const fitting = scored
    .filter((entry) => entry.fitsCap)
    .sort((a, b) => a.option.durationMins - b.option.durationMins);

  if (fitting.length > 0) return fitting[0].option;

  return scored.sort((a, b) => a.totalCost - b.totalCost)[0].option;
}

function getDayTheme(dayIndex, daysCount, items) {
  if (dayIndex === 0) return 'Arrival & First Impressions';
  if (dayIndex === daysCount - 1 && daysCount > 1) return 'Markets, Views & Departure';
  const categories = new Set(items.map((item) => item.category));
  if (categories.has('nature')) return 'Nature Trails & Scenic Viewpoints';
  if (categories.has('culture')) return 'Heritage, Temples & Local Culture';
  return 'Local Exploration & Food';
}

/**
 * Generates a budget-grounded day-wise itinerary using only real DB spots, stays & transport options.
 */
export function buildDayWiseItinerary({
  destination,
  spots = [],
  stays = [],
  transports = [],
  fromCity = '',
  startDate,
  endDate,
  travellers = 2,
  totalBudget = 15000,
  pace = 'balanced',
  preferredTransportId,
  preferredStayId,
}) {
  const safeTravellers = Math.max(1, Number(travellers) || 1);
  const safeBudget = Math.max(1000, Number(totalBudget) || 15000);
  const dates = computeTripDateRange({ startDate, endDate });

  const tier = determineBudgetTier({
    totalBudget: safeBudget,
    travellers: safeTravellers,
    daysCount: dates.daysCount,
    estimatedDailyBudget: destination?.estimatedDailyBudget,
  });

  const allowances = computeDailyAllowances({
    estimatedDailyBudget: destination?.estimatedDailyBudget,
    tier,
    travellers: safeTravellers,
  });

  const selectedTransport = pickBestTransport({
    transports,
    travellers: safeTravellers,
    transportBudgetCap: safeBudget * 0.35,
    preferredTransportId,
  });

  const transportTotalEstimate = selectedTransport
    ? selectedTransport.samplePrice * safeTravellers
    : 0;
  const livingTotalEstimate =
    (allowances.foodBudget + allowances.localTravelBudget) * dates.daysCount;
  const availableStayHeadroom = Math.max(
    0,
    safeBudget - transportTotalEstimate - livingTotalEstimate
  );

  const selectedStay = pickBestStay({
    stays,
    travellers: safeTravellers,
    nights: dates.nights,
    stayBudgetCap: Math.min(safeBudget * 0.4, availableStayHeadroom || safeBudget * 0.35),
    preferredStayId,
  });

  // Sort spots prioritizing free/low-fee options for budget tier, top-rated for mid/luxury
  const sortedSpots = [...spots].sort((a, b) => {
    if (tier === 'budget') {
      const feeDiff = (a.entryFee || 0) - (b.entryFee || 0);
      if (feeDiff !== 0) return feeDiff;
    }
    return (b.rating || 4.4) - (a.rating || 4.4);
  });

  const maxPerDay = PACE_SPOTS_PER_DAY[pace] || 3;
  const remainingActivityBudget = Math.max(
    0,
    safeBudget -
      (selectedTransport ? selectedTransport.samplePrice * safeTravellers : 0) -
      (selectedStay && dates.nights > 0
        ? selectedStay.pricePerNight *
          dates.nights *
          Math.max(1, Math.ceil(safeTravellers / (selectedStay.maxGuestsPerRoom || 2)))
        : 0) -
      (allowances.foodBudget + allowances.localTravelBudget) * dates.daysCount
  );

  // Filter paid spots if tight on budget while always preserving free spots
  let runningActivitySpend = 0;
  const chosenSpots = [];
  for (const spot of sortedSpots) {
    const spotGroupCost = (spot.entryFee || 0) * safeTravellers;
    if (spotGroupCost === 0 || runningActivitySpend + spotGroupCost <= remainingActivityBudget || chosenSpots.length < dates.daysCount) {
      chosenSpots.push(spot);
      runningActivitySpend += spotGroupCost;
    }
  }

  // Distribute chosen spots across days respecting bestTimeOfDay
  const usedIds = new Set();
  const days = dates.dateStrings.map((dateStr, dayIdx) => {
    const dayItems = [];

    for (const slot of SLOT_ORDER) {
      if (dayItems.length >= maxPerDay) break;
      const matchIdx = chosenSpots.findIndex(
        (spot) =>
          !usedIds.has(String(spot._id || spot.name)) &&
          (spot.bestTimeOfDay === slot || spot.bestTimeOfDay === 'any')
      );
      const fallbackIdx =
        matchIdx !== -1
          ? matchIdx
          : chosenSpots.findIndex((spot) => !usedIds.has(String(spot._id || spot.name)));

      if (fallbackIdx === -1) break;
      const spot = chosenSpots[fallbackIdx];
      usedIds.add(String(spot._id || spot.name));

      dayItems.push({
        spotId: spot._id ? String(spot._id) : undefined,
        title: spot.name,
        category: spot.category,
        timeSlot: slot,
        startTime: SLOT_START_TIMES[slot] || '10:00',
        durationMins: spot.avgDurationMins || 90,
        entryFee: spot.entryFee || 0,
        estimatedCost: spot.entryFee || 0,
        coordinates: spot.coordinates,
        notes: spot.description || '',
      });
    }

    // If packed pace wants a 4th spot and unassigned spots remain
    while (dayItems.length < maxPerDay) {
      const extra = chosenSpots.find((spot) => !usedIds.has(String(spot._id || spot.name)));
      if (!extra) break;
      usedIds.add(String(extra._id || extra.name));
      dayItems.push({
        spotId: extra._id ? String(extra._id) : undefined,
        title: extra.name,
        category: extra.category,
        timeSlot: 'afternoon',
        startTime: '15:30',
        durationMins: extra.avgDurationMins || 60,
        entryFee: extra.entryFee || 0,
        estimatedCost: extra.entryFee || 0,
        coordinates: extra.coordinates,
        notes: extra.description || '',
      });
    }

    return {
      dayNumber: dayIdx + 1,
      date: dateStr,
      theme: getDayTheme(dayIdx, dates.daysCount, dayItems),
      items: dayItems,
      foodBudget: allowances.foodBudget,
      localTravelBudget: allowances.localTravelBudget,
    };
  });

  const calculated = calculateTripBudget({
    totalBudget: safeBudget,
    travellers: safeTravellers,
    nights: dates.nights,
    selectedTransport,
    selectedStay,
    days,
  });

  return {
    title: `${dates.daysCount}-Day ${destination.name} Trip`,
    fromCity: fromCity || 'Origin',
    destination,
    startDate: dates.startDate,
    endDate: dates.endDate,
    daysCount: dates.daysCount,
    nights: dates.nights,
    travellers: safeTravellers,
    totalBudget: safeBudget,
    budgetTier: tier,
    pace,
    selectedTransport,
    selectedStay,
    stayRooms: calculated.stayRooms,
    days: calculated.days,
    budgetBreakdown: calculated.budgetBreakdown,
    availableSpots: spots,
    availableStays: stays,
    availableTransports: transports,
  };
}
