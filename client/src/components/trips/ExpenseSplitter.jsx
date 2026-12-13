import { useState } from 'react';
import { ArrowRight, IndianRupee, Loader2, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { tripApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

export function ExpenseSplitter({ trip, onTripUpdated }) {
  const { token } = useAuth();
  const participants = trip.participants || [];
  const expenses = trip.expenses || [];
  const split = trip.expenseSplit || { totalSpent: 0, balances: [], settlements: [] };

  const [newMember, setNewMember] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [paidBy, setPaidBy] = useState(participants[0]?.name || '');
  const [splitAmong, setSplitAmong] = useState(participants.map((p) => p.name));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleAddParticipant(e) {
    e.preventDefault();
    const trimmed = newMember.trim();
    if (!trimmed) return;
    if (participants.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Participant name already exists.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const nextParticipants = [...participants, { name: trimmed, email: '' }];
      const res = await tripApi.update(token, trip._id, { participants: nextParticipants });
      setNewMember('');
      setSplitAmong((prev) => [...prev, trimmed]);
      if (!paidBy) setPaidBy(trimmed);
      onTripUpdated(res.trip);
    } catch (err) {
      setError(err.message || 'Could not add participant.');
    } finally {
      setBusy(false);
    }
  }

  function toggleSplitMember(name) {
    setSplitAmong((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid expense description and amount.');
      return;
    }
    if (!paidBy || splitAmong.length === 0) {
      setError('Select who paid and at least one person to split with.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const res = await tripApi.addExpense(token, trip._id, {
        title: title.trim(),
        amount: numericAmount,
        category,
        paidBy,
        splitAmong,
      });
      setTitle('');
      setAmount('');
      onTripUpdated(res.trip);
    } catch (err) {
      setError(err.message || 'Failed to add expense.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteExpense(expenseId) {
    setBusy(true);
    setError('');
    try {
      const res = await tripApi.deleteExpense(token, trip._id, expenseId);
      onTripUpdated(res.trip);
    } catch (err) {
      setError(err.message || 'Failed to delete expense.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-terracotta-600/30 bg-terracotta-600/10 px-4 py-2.5 text-xs font-medium text-terracotta-700 dark:text-terracotta-500"
        >
          {error}
        </div>
      ) : null}

      {/* Participants Strip */}
      <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-coastal-600 dark:text-coastal-400" aria-hidden="true" />
            <h3 className="font-semibold text-ink-900 dark:text-sand-100">
              Trip Group Members ({participants.length})
            </h3>
          </div>

          <form onSubmit={handleAddParticipant} className="flex items-center gap-2">
            <input
              type="text"
              value={newMember}
              onChange={(e) => setNewMember(e.target.value)}
              placeholder="Add friend name"
              aria-label="New participant name"
              className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-xl bg-sand-100 px-3 py-1.5 text-xs font-semibold text-ink-900 hover:bg-sand-200 dark:bg-obsidian-800 dark:text-sand-100"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {participants.map((p) => (
            <span
              key={p.name}
              className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs font-medium text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
            >
              {p.name}
            </span>
          ))}
        </div>
      </div>

      {/* Add Shared Expense Form */}
      <form
        onSubmit={handleAddExpense}
        className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <h3 className="font-semibold text-ink-900 dark:text-sand-100">Log a Shared Expense</h3>

        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Dinner at Saravana Bhavan"
            aria-label="Expense description"
            className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs sm:col-span-2 dark:border-obsidian-800 dark:bg-obsidian-950"
          />
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              aria-label="Expense amount in INR"
              className="w-full rounded-xl border border-sand-200 bg-sand-50 py-2 pl-7 pr-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Expense category"
            className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
          >
            <option value="food">Food</option>
            <option value="transport">Transport</option>
            <option value="stay">Stay</option>
            <option value="activity">Activity</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="font-semibold text-ink-700 dark:text-sand-200">
              Paid by:
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="ml-2 rounded-lg border border-sand-200 bg-sand-50 px-2.5 py-1 dark:border-obsidian-800 dark:bg-obsidian-950"
              >
                {participants.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-ink-700 dark:text-sand-200">Split among:</span>
              {participants.map((p) => (
                <label key={p.name} className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={splitAmong.includes(p.name)}
                    onChange={() => toggleSplitMember(p.name)}
                    className="accent-terracotta-600"
                  />
                  <span>{p.name}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60 dark:bg-terracotta-500 dark:text-obsidian-950"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add Expense
          </button>
        </div>
      </form>

      {/* Settlement Summary + Ledger */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink-900 dark:text-sand-100">
              Settlement Plan
            </h3>
            <span className="text-xs font-bold text-coastal-600 dark:text-coastal-400">
              Total Spent: ₹{Number(split.totalSpent || 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {split.balances?.map((b) => (
              <div
                key={b.name}
                className="flex items-center justify-between rounded-xl bg-sand-50 px-3 py-2 text-xs dark:bg-obsidian-950"
              >
                <span className="font-semibold">{b.name}</span>
                <span className="text-ink-500 dark:text-sand-300">
                  Paid ₹{b.paid.toLocaleString('en-IN')} · Share ₹{b.share.toLocaleString('en-IN')}
                </span>
                <span
                  className={`font-bold ${
                    b.netBalance > 0
                      ? 'text-coastal-600 dark:text-coastal-400'
                      : b.netBalance < 0
                        ? 'text-terracotta-700 dark:text-terracotta-500'
                        : 'text-ink-500'
                  }`}
                >
                  {b.netBalance >= 0 ? `+₹${b.netBalance}` : `-₹${Math.abs(b.netBalance)}`}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-sand-100 pt-3 dark:border-obsidian-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300">
              Who Pays Whom
            </p>
            {split.settlements?.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {split.settlements.map((s, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-coastal-600/25 bg-coastal-600/5 px-3 py-2 text-xs font-semibold dark:border-coastal-400/25 dark:bg-coastal-400/10"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {s.from} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> {s.to}
                    </span>
                    <span className="text-coastal-600 dark:text-coastal-400">
                      ₹{s.amount.toLocaleString('en-IN')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-ink-500 dark:text-sand-300">
                All balances are settled!
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
          <h3 className="font-semibold text-ink-900 dark:text-sand-100">
            Expense History ({expenses.length})
          </h3>
          {expenses.length === 0 ? (
            <p className="mt-4 text-xs text-ink-500 dark:text-sand-300">
              No shared bills logged yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {expenses.map((exp) => (
                <li
                  key={exp._id}
                  className="flex items-center justify-between rounded-xl border border-sand-100 bg-sand-50/70 px-3 py-2.5 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                >
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-sand-100">{exp.title}</p>
                    <p className="text-[11px] text-ink-500 dark:text-sand-300">
                      Paid by <strong>{exp.paidBy}</strong> · Split among{' '}
                      {exp.splitAmong?.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink-900 dark:text-sand-100">
                      ₹{Number(exp.amount).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteExpense(exp._id)}
                      aria-label={`Delete expense ${exp.title}`}
                      className="rounded-lg p-1 text-terracotta-700 hover:bg-terracotta-600/10 dark:text-terracotta-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
