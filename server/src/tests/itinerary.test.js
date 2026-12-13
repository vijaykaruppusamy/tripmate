import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { buildDayWiseItinerary, computeTripDateRange } from '../services/itineraryService.js';

describe('Itinerary Generation Service & API', () => {
  const mockDestination = {
    _id: 'dest-munnar',
    name: 'Munnar',
    slug: 'munnar',
    state: 'Kerala',
    coordinates: { lat: 10.0889, lng: 77.0595 },
    estimatedDailyBudget: { budget: 1400, mid: 2600, luxury: 5200 },
  };

  const mockSpots = [
    {
      _id: 's1',
      name: 'Eravikulam Park',
      category: 'nature',
      entryFee: 200,
      avgDurationMins: 150,
      bestTimeOfDay: 'morning',
      coordinates: { lat: 10.1972, lng: 77.0591 },
      rating: 4.8,
    },
    {
      _id: 's2',
      name: 'Echo Point',
      category: 'nature',
      entryFee: 0,
      avgDurationMins: 60,
      bestTimeOfDay: 'afternoon',
      coordinates: { lat: 10.1239, lng: 77.1455 },
      rating: 4.4,
    },
    {
      _id: 's3',
      name: 'Spice Market',
      category: 'food',
      entryFee: 0,
      avgDurationMins: 60,
      bestTimeOfDay: 'evening',
      coordinates: { lat: 10.0869, lng: 77.0616 },
      rating: 4.5,
    },
    {
      _id: 's4',
      name: 'Tea Museum',
      category: 'culture',
      entryFee: 150,
      avgDurationMins: 75,
      bestTimeOfDay: 'morning',
      coordinates: { lat: 10.0976, lng: 77.0518 },
      rating: 4.4,
    },
    {
      _id: 's5',
      name: 'Top Station',
      category: 'sightseeing',
      entryFee: 0,
      avgDurationMins: 90,
      bestTimeOfDay: 'morning',
      coordinates: { lat: 10.1243, lng: 77.2464 },
      rating: 4.7,
    },
  ];

  const mockStays = [
    {
      _id: 'st1',
      name: 'Backpacker Hostel',
      type: 'hostel',
      pricePerNight: 850,
      maxGuestsPerRoom: 2,
      rating: 4.5,
      coordinates: { lat: 10.0681, lng: 77.0439 },
    },
    {
      _id: 'st2',
      name: 'Luxury Tea Resort',
      type: 'resort',
      pricePerNight: 6400,
      maxGuestsPerRoom: 2,
      rating: 4.9,
      coordinates: { lat: 10.0851, lng: 77.0668 },
    },
  ];

  const mockTransports = [
    {
      _id: 'tr1',
      mode: 'bus',
      fromCity: 'Chennai',
      toCity: 'Munnar',
      operator: 'KPN Travels',
      durationMins: 675,
      samplePrice: 1150,
      isSamplePrice: true,
    },
    {
      _id: 'tr2',
      mode: 'flight',
      fromCity: 'Chennai',
      toCity: 'Munnar',
      operator: 'IndiGo',
      durationMins: 285,
      samplePrice: 4450,
      isSamplePrice: true,
    },
  ];

  it('computes accurate day count and nights from start/end dates', () => {
    const range = computeTripDateRange({ startDate: '2026-12-20', endDate: '2026-12-22' });
    expect(range.daysCount).toBe(3);
    expect(range.nights).toBe(2);
    expect(range.dateStrings).toEqual(['2026-12-20', '2026-12-21', '2026-12-22']);
  });

  it('builds a non-duplicating day-wise itinerary using only DB prices', () => {
    const itinerary = buildDayWiseItinerary({
      destination: mockDestination,
      spots: mockSpots,
      stays: mockStays,
      transports: mockTransports,
      fromCity: 'Chennai',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
      travellers: 2,
      totalBudget: 12000,
      pace: 'balanced',
    });

    expect(itinerary.days).toHaveLength(3);
    expect(itinerary.nights).toBe(2);
    expect(itinerary.selectedStay._id).toBe('st1'); // respects tight budget over luxury resort
    expect(itinerary.selectedTransport._id).toBe('tr1');

    // Verify no duplicate spots across days
    const scheduledNames = itinerary.days.flatMap((d) => d.items.map((i) => i.title));
    expect(new Set(scheduledNames).size).toBe(scheduledNames.length);
  });

  it('POST /api/itineraries/recalculate validates input and recomputes totals cleanly', async () => {
    const res = await request(app)
      .post('/api/itineraries/recalculate')
      .send({
        totalBudget: 15000,
        travellers: 2,
        nights: 2,
        selectedTransport: { samplePrice: 1150 },
        selectedStay: { pricePerNight: 2100, maxGuestsPerRoom: 2 },
        days: [
          {
            dayNumber: 1,
            foodBudget: 1500,
            localTravelBudget: 1000,
            items: [{ title: 'Tea Museum', entryFee: 150 }],
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.budgetBreakdown.transportTotal).toBe(2300);
    expect(res.body.data.budgetBreakdown.stayTotal).toBe(4200);
    expect(res.body.data.budgetBreakdown.activitiesTotal).toBe(300);
    expect(res.body.data.budgetBreakdown.grandTotal).toBe(9300);
    expect(res.body.data.budgetBreakdown.remainingBudget).toBe(5700);
  });

  it('POST /api/itineraries/generate rejects empty destination cleanly', async () => {
    const res = await request(app).post('/api/itineraries/generate').send({ destination: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
