import { Sparkles, ShieldCheck, Globe2 } from 'lucide-react';
import { HeroSearchForm } from '../components/home/HeroSearchForm';
import { FeaturedDestinationsSection } from '../components/home/FeaturedDestinationsSection';
import { TravelHighlights } from '../components/home/TravelHighlights';

const TRIP_STYLES = [
  {
    name: 'Misty Hills',
    sample: 'Munnar · Coorg · Ooty',
    tag: 'Tea trails & viewpoints',
    gradient: 'from-coastal-600/90 to-coastal-700',
  },
  {
    name: 'Golden Coast',
    sample: 'Goa · Pondicherry · Varkala',
    tag: 'Beaches & cafes',
    gradient: 'from-terracotta-600/90 to-terracotta-700',
  },
  {
    name: 'Royal Heritage',
    sample: 'Jaipur · Hampi · Madurai',
    tag: 'Forts & temple towns',
    gradient: 'from-saffron-600/90 to-terracotta-700',
  },
];

export function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero + Trip Search */}
      <section className="warm-hero-gradient border-b border-sand-200/80 pb-14 pt-10 sm:pb-20 sm:pt-14 dark:border-obsidian-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-terracotta-600/25 bg-terracotta-600/10 px-3.5 py-1 text-xs font-semibold text-terracotta-700 dark:border-terracotta-500/30 dark:bg-terracotta-500/15 dark:text-terracotta-500">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              All-in-One MERN Trip Planner · Tamil, English & Hindi AI
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight text-ink-900 sm:text-5xl dark:text-sand-100">
              Plan every mile, stay &amp; rupee without the spreadsheet chaos.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-ink-700 sm:text-lg dark:text-sand-200">
              Compare bus, train, and flight sample prices, generate budget-aware day-wise
              itineraries with OpenStreetMap routes, split group expenses, and talk to TripMate AI
              in your own language.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-medium text-ink-500 dark:text-sand-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-coastal-600 dark:text-coastal-400" aria-hidden="true" />
                Zero invented AI prices (DB-grounded)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
                Open-Meteo weather &amp; OpenStreetMap
              </span>
            </div>
          </div>

          <div className="mt-8">
            <HeroSearchForm />
          </div>

          {/* Warm Travel Style Inspiration Strip */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {TRIP_STYLES.map((style) => (
              <div
                key={style.name}
                className={`rounded-2xl bg-gradient-to-br ${style.gradient} p-5 text-white shadow-sm`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                  {style.tag}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">{style.name}</h2>
                <p className="mt-1 text-sm text-white/90">{style.sample}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live DB Destinations (demonstrates real loading / empty / error states) */}
      <FeaturedDestinationsSection />

      {/* How it works + Feature Overview */}
      <TravelHighlights />
    </div>
  );
}
