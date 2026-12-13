import {
  Bus,
  CalendarCheck,
  CloudSun,
  CreditCard,
  Map,
  Mic,
  Wallet,
} from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Bus,
    title: 'Bus, Train & Flight Options',
    description:
      'Compare seeded transit routes side-by-side with clear "Sample prices" labels and travel durations.',
  },
  {
    icon: CalendarCheck,
    title: 'Budget-Based Itineraries',
    description:
      'Auto-generate realistic day-wise schedules tuned to your budget tier, group size, and days.',
  },
  {
    icon: Map,
    title: 'Leaflet Maps & OpenStreetMap',
    description:
      'Visualize every attraction, stay, and daily trail interactively without proprietary map lock-in.',
  },
  {
    icon: CloudSun,
    title: 'Live Destination Weather',
    description:
      'Check up-to-date forecasts for your destination coordinates before packing your bags.',
  },
  {
    icon: Wallet,
    title: 'Group Expense Split & Share',
    description:
      'Track shared trip bills, calculate minimum settlements, and share read-only trip links.',
  },
  {
    icon: Mic,
    title: 'Tamil, English & Hindi Voice AI',
    description:
      'Chat or speak in ta-IN, en-IN, or hi-IN with a server-side Gemini agent grounded in DB prices.',
  },
  {
    icon: CreditCard,
    title: 'Razorpay Test Checkout',
    description:
      'Simulate trip bookings end-to-end with verified test orders and booking references.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Search with your real budget',
    text: 'Pick origin, destination, dates, and group size to filter stays and sample transit options.',
  },
  {
    step: '02',
    title: 'Customize timeline & map',
    text: 'Reorder day-wise spots, inspect OpenStreetMap markers, and watch your budget recalculate live.',
  },
  {
    step: '03',
    title: 'Save, split & book safely',
    text: 'Share your plan with friends, split expenses fairly, upload S3 memories, and test checkout.',
  },
];

export function TravelHighlights() {
  return (
    <>
      <section id="how-it-works" className="border-y border-sand-200 bg-sand-100/60 py-14 dark:border-obsidian-800 dark:bg-obsidian-900/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-600 dark:text-terracotta-500">
              How TripMate Works
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
              From rough idea to shared itinerary in three calm steps
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-sand-200 bg-white p-6 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta-600/10 text-sm font-bold text-terracotta-700 dark:bg-terracotta-500/15 dark:text-terracotta-500">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink-900 dark:text-sand-100">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-sand-300">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-coastal-600 dark:text-coastal-400">
            Built for Indian Travellers
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
            Everything your trip needs in one place
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-sand-200 bg-white p-5 transition hover:border-terracotta-600/30 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand-100 text-terracotta-600 dark:bg-obsidian-800 dark:text-terracotta-500">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink-900 dark:text-sand-100">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-sand-300">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
