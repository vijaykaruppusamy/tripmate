import { describe, expect, it } from 'vitest';
import {
  calculateExpenseSplit,
  calculateTripBudget,
  computeDailyAllowances,
  determineBudgetTier,
} from '../services/budgetService.js';

describe('Budget Calculation Service', () => {
  const sampleDaily = { budget: 1400, mid: 2600, luxury: 5200 };

  it('selects budget, mid, and luxury tiers accurately based on per-person daily budget', () => {
    expect(
      determineBudgetTier({
        totalBudget: 7000,
        travellers: 2,
        daysCount: 3,
        estimatedDailyBudget: sampleDaily,
      })
    ).toBe('budget');

    expect(
      determineBudgetTier({
        totalBudget: 24000,
        travellers: 2,
        daysCount: 3,
        estimatedDailyBudget: sampleDaily,
      })
    ).toBe('mid');

    expect(
      determineBudgetTier({
        totalBudget: 60000,
        travellers: 2,
        daysCount: 3,
        estimatedDailyBudget: sampleDaily,
      })
    ).toBe('luxury');
  });

  it('computes accurate transport, multi-room stay, activities, food, and remaining budget', () => {
    const allowances = computeDailyAllowances({
      estimatedDailyBudget: sampleDaily,
      tier: 'budget',
      travellers: 3,
    });

    const result = calculateTripBudget({
      totalBudget: 20000,
      travellers: 3,
      nights: 2,
      selectedTransport: { samplePrice: 1000 },
      selectedStay: { pricePerNight: 2000, maxGuestsPerRoom: 2 }, // 3 travellers -> 2 rooms!
      days: [
        {
          dayNumber: 1,
          foodBudget: allowances.foodBudget,
          localTravelBudget: allowances.localTravelBudget,
          items: [{ title: 'Park', entryFee: 200 }],
        },
        {
          dayNumber: 2,
          foodBudget: allowances.foodBudget,
          localTravelBudget: allowances.localTravelBudget,
          items: [{ title: 'Lake', entryFee: 0 }],
        },
      ],
    });

    // transport = 1000 * 3 = 3000
    // stay = 2000 * 2 nights * 2 rooms = 8000
    // activities = 200 * 3 = 600
    expect(result.stayRooms).toBe(2);
    expect(result.budgetBreakdown.transportTotal).toBe(3000);
    expect(result.budgetBreakdown.stayTotal).toBe(8000);
    expect(result.budgetBreakdown.activitiesTotal).toBe(600);
    expect(result.budgetBreakdown.foodTotal).toBe(allowances.foodBudget * 2);
    expect(result.budgetBreakdown.localTravelTotal).toBe(allowances.localTravelBudget * 2);

    const expectedGrand =
      3000 + 8000 + 600 + allowances.foodBudget * 2 + allowances.localTravelBudget * 2;
    expect(result.budgetBreakdown.grandTotal).toBe(expectedGrand);
    expect(result.budgetBreakdown.remainingBudget).toBe(20000 - expectedGrand);
    expect(result.budgetBreakdown.perPersonCost).toBe(Math.round(expectedGrand / 3));
  });

  it('flags over-budget plans with withinBudget: false and negative remainingBudget', () => {
    const result = calculateTripBudget({
      totalBudget: 5000,
      travellers: 2,
      nights: 2,
      selectedTransport: { samplePrice: 2500 },
      selectedStay: { pricePerNight: 3000, maxGuestsPerRoom: 2 },
      days: [{ dayNumber: 1, foodBudget: 1000, localTravelBudget: 500, items: [] }],
    });

    expect(result.budgetBreakdown.grandTotal).toBe(12500);
    expect(result.budgetBreakdown.remainingBudget).toBe(-7500);
    expect(result.budgetBreakdown.withinBudget).toBe(false);
  });

  it('calculates group expense split balances and minimum settlements', () => {
    const split = calculateExpenseSplit({
      participants: [{ name: 'Aarav' }, { name: 'Diya' }, { name: 'Karthik' }],
      expenses: [
        {
          title: 'Cab Ride',
          amount: 1500,
          paidBy: 'Aarav',
          splitAmong: ['Aarav', 'Diya', 'Karthik'],
        },
        {
          title: 'Dinner',
          amount: 900,
          paidBy: 'Diya',
          splitAmong: ['Aarav', 'Diya', 'Karthik'],
        },
      ],
    });

    // Total = 2400 -> 800 share each; Aarav paid 1500 (+700), Diya paid 900 (+100), Karthik paid 0 (-800)
    expect(split.totalSpent).toBe(2400);
    const aarav = split.balances.find((b) => b.name === 'Aarav');
    const karthik = split.balances.find((b) => b.name === 'Karthik');
    expect(aarav.netBalance).toBe(700);
    expect(karthik.netBalance).toBe(-800);
    expect(split.settlements).toEqual([
      { from: 'Karthik', to: 'Aarav', amount: 700 },
      { from: 'Karthik', to: 'Diya', amount: 100 },
    ]);
  });
});
