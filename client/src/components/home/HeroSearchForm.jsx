import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, Calendar, IndianRupee, MapPin, Search, Users } from 'lucide-react';

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

const POPULAR_ROUTES = [
  { from: 'Chennai', to: 'Munnar', budget: 14000, travellers: 2 },
  { from: 'Bengaluru', to: 'Coorg', budget: 12000, travellers: 2 },
  { from: 'Mumbai', to: 'Goa', budget: 22000, travellers: 3 },
  { from: 'Delhi', to: 'Jaipur', budget: 18000, travellers: 2 },
];

const BUDGET_PRESETS = [
  { label: 'Budget', amount: 8000 },
  { label: 'Balanced', amount: 20000 },
  { label: 'Comfort', amount: 45000 },
];

export function HeroSearchForm() {
  const navigate = useNavigate();
  const defaults = getDefaultDates();

  const [form, setForm] = useState({
    from: 'Chennai',
    to: 'Munnar',
    startDate: defaults.startDate,
    endDate: defaults.endDate,
    travellers: '2',
    budget: '15000',
  });
  const [errors, setErrors] = useState({});

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function swapCities() {
    setForm((prev) => ({ ...prev, from: prev.to, to: prev.from }));
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.from.trim()) nextErrors.from = 'Enter your starting city';
    if (!form.to.trim()) nextErrors.to = 'Enter a destination city';
    if (form.from.trim() && form.to.trim() && form.from.trim().toLowerCase() === form.to.trim().toLowerCase()) {
      nextErrors.to = 'Destination should differ from origin';
    }
    if (!form.startDate) nextErrors.startDate = 'Choose a start date';
    if (!form.endDate) nextErrors.endDate = 'Choose an end date';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'Return date must be on or after departure date';
    }

    const travellersNum = Number(form.travellers);
    if (!Number.isInteger(travellersNum) || travellersNum < 1 || travellersNum > 20) {
      nextErrors.travellers = 'Enter 1 to 20 travellers';
    }

    const budgetNum = Number(form.budget);
    if (Number.isNaN(budgetNum) || budgetNum < 1000) {
      nextErrors.budget = 'Budget must be at least ₹1,000';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const params = new URLSearchParams({
      from: form.from.trim(),
      to: form.to.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      travellers: String(Number(form.travellers)),
      budget: String(Number(form.budget)),
    });
    navigate(`/results?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Search trips by route, dates, travellers, and budget"
      className="rounded-3xl border border-sand-200 bg-white/95 p-5 shadow-warm backdrop-blur sm:p-7 dark:border-obsidian-800 dark:bg-obsidian-900/95 dark:shadow-warm-dark"
    >
      {/* Quick-fill popular routes */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-sand-300">
          Quick fill:
        </span>
        {POPULAR_ROUTES.map((route) => (
          <button
            key={`${route.from}-${route.to}`}
            type="button"
            onClick={() => {
              setForm((prev) => ({
                ...prev,
                from: route.from,
                to: route.to,
                budget: String(route.budget),
                travellers: String(route.travellers),
              }));
              setErrors({});
            }}
            className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs font-medium text-ink-700 transition hover:border-terracotta-600/40 hover:bg-terracotta-600/10 hover:text-terracotta-700 dark:border-obsidian-800 dark:bg-obsidian-850 dark:text-sand-200 dark:hover:border-terracotta-500/40 dark:hover:text-terracotta-500"
          >
            {route.from} → {route.to}
          </button>
        ))}
      </div>

      {/* Main inputs grid */}
      <div className="grid gap-4 md:grid-cols-12">
        {/* From */}
        <div className="md:col-span-3">
          <label
            htmlFor="search-from"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
          >
            From
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-500 dark:text-sand-300"
              aria-hidden="true"
            />
            <input
              id="search-from"
              name="from"
              type="text"
              value={form.from}
              onChange={(e) => updateField('from', e.target.value)}
              placeholder="e.g. Chennai"
              aria-invalid={Boolean(errors.from)}
              aria-describedby={errors.from ? 'error-from' : undefined}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 placeholder:text-ink-500/70 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:placeholder:text-sand-300/60 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.from ? (
            <p id="error-from" role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.from}
            </p>
          ) : null}
        </div>

        {/* Swap button */}
        <div className="flex items-end justify-center md:col-span-1">
          <button
            type="button"
            onClick={swapCities}
            aria-label="Swap origin and destination cities"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-sand-50 text-ink-700 transition hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-850 dark:text-sand-200 dark:hover:bg-obsidian-800"
          >
            <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* To */}
        <div className="md:col-span-3">
          <label
            htmlFor="search-to"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
          >
            To
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-terracotta-600 dark:text-terracotta-500"
              aria-hidden="true"
            />
            <input
              id="search-to"
              name="to"
              type="text"
              value={form.to}
              onChange={(e) => updateField('to', e.target.value)}
              placeholder="e.g. Munnar, Goa"
              aria-invalid={Boolean(errors.to)}
              aria-describedby={errors.to ? 'error-to' : undefined}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 placeholder:text-ink-500/70 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:placeholder:text-sand-300/60 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.to ? (
            <p id="error-to" role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.to}
            </p>
          ) : null}
        </div>

        {/* Start Date */}
        <div className="md:col-span-2">
          <label
            htmlFor="search-start"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
          >
            Depart
          </label>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink-500 dark:text-sand-300"
              aria-hidden="true"
            />
            <input
              id="search-start"
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
              aria-invalid={Boolean(errors.startDate)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-9 pr-2.5 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.startDate ? (
            <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.startDate}
            </p>
          ) : null}
        </div>

        {/* End Date */}
        <div className="md:col-span-3">
          <label
            htmlFor="search-end"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
          >
            Return
          </label>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink-500 dark:text-sand-300"
              aria-hidden="true"
            />
            <input
              id="search-end"
              name="endDate"
              type="date"
              value={form.endDate}
              min={form.startDate}
              onChange={(e) => updateField('endDate', e.target.value)}
              aria-invalid={Boolean(errors.endDate)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-9 pr-2.5 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.endDate ? (
            <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.endDate}
            </p>
          ) : null}
        </div>
      </div>

      {/* Bottom row: Travellers, Budget, CTA */}
      <div className="mt-4 grid gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-3">
          <label
            htmlFor="search-travellers"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
          >
            Travellers
          </label>
          <div className="relative">
            <Users
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-500 dark:text-sand-300"
              aria-hidden="true"
            />
            <input
              id="search-travellers"
              name="travellers"
              type="number"
              min="1"
              max="20"
              value={form.travellers}
              onChange={(e) => updateField('travellers', e.target.value)}
              aria-invalid={Boolean(errors.travellers)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.travellers ? (
            <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.travellers}
            </p>
          ) : null}
        </div>

        <div className="md:col-span-5">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="search-budget"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
            >
              Total Budget (INR)
            </label>
            <div className="flex gap-1.5">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => updateField('budget', String(preset.amount))}
                  className="rounded-md bg-sand-100 px-2 py-0.5 text-[11px] font-medium text-ink-700 hover:bg-sand-200 dark:bg-obsidian-800 dark:text-sand-200 dark:hover:bg-obsidian-850"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <IndianRupee
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-500 dark:text-sand-300"
              aria-hidden="true"
            />
            <input
              id="search-budget"
              name="budget"
              type="number"
              min="1000"
              step="500"
              value={form.budget}
              onChange={(e) => updateField('budget', e.target.value)}
              aria-invalid={Boolean(errors.budget)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:focus:border-terracotta-500"
            />
          </div>
          {errors.budget ? (
            <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
              {errors.budget}
            </p>
          ) : null}
        </div>

        <div className="md:col-span-4">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-700 focus-visible:ring-2 focus-visible:ring-terracotta-600 dark:bg-terracotta-500 dark:text-obsidian-950 dark:hover:bg-terracotta-600 dark:hover:text-white"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search Trips & Stays
          </button>
        </div>
      </div>
    </form>
  );
}
