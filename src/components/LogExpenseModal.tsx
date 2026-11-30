import { FormEvent, useState } from 'react';
import { CATEGORY_META } from '../data/defaults';
import type { CategoryKey, Expense, PaymentMethod } from '../types/campusPulse';
import { formatRupee } from '../utils/format';

interface LogExpenseModalProps {
  isOpen: boolean;
  initialCategory?: CategoryKey;
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Cash', 'Metro Card', 'Debit Card'];

export function LogExpenseModal({
  isOpen,
  initialCategory = 'food',
  onClose,
  onAddExpense,
}: LogExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [totalBill, setTotalBill] = useState('');
  const [category, setCategory] = useState<CategoryKey>(initialCategory);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [splitCount, setSplitCount] = useState<number>(1);
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const parsedBill = Math.max(0, Number(totalBill) || 0);
  const personalShare = splitCount > 1 ? Math.round(parsedBill / splitCount) : parsedBill;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Enter a merchant or expense description.');
      return;
    }
    if (parsedBill <= 0) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }

    onAddExpense({
      title: title.trim(),
      category,
      totalBill: parsedBill,
      splitCount,
      amount: personalShare,
      paymentMethod,
      date,
      note: note.trim() || undefined,
    });

    setTitle('');
    setTotalBill('');
    setNote('');
    setSplitCount(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-expense-title"
    >
      <div className="w-full max-w-lg bg-surface-container-lowest rounded-xl shadow-2xl p-space-lg space-y-space-md max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-label-md text-secondary uppercase tracking-wider">Quick Entry</p>
            <h2 id="log-expense-title" className="font-headline-md text-on-surface">
              Log Campus Expense
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-3.5 py-2.5 text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-space-md">
          {/* Amount & Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
            <div className="bg-surface-container-low p-3 rounded-xl space-y-1">
              <label className="font-label-md text-on-surface-variant" htmlFor="expense-bill">
                Total Bill Amount
              </label>
              <div className="flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 rounded-lg shadow-sm">
                <span className="font-currency-display text-xl text-on-surface-variant">₹</span>
                <input
                  id="expense-bill"
                  type="number"
                  min={1}
                  placeholder="240"
                  value={totalBill}
                  onChange={(e) => setTotalBill(e.target.value)}
                  className="w-full font-currency-display text-xl bg-transparent text-on-surface focus:outline-none tabular-nums"
                  autoFocus
                />
              </div>
            </div>

            <div className="bg-surface-container-low p-3 rounded-xl space-y-1">
              <span className="font-label-md text-on-surface-variant block">Roomie UPI Split</span>
              <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                {[1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSplitCount(count)}
                    className={`py-2 rounded-lg font-label-md transition-colors cursor-pointer whitespace-nowrap ${
                      splitCount === count
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {count === 1 ? 'Solo' : `1/${count}`}
                  </button>
                ))}
              </div>
              <p className="font-body-sm text-secondary font-medium tabular-nums pt-0.5">
                Your share: ₹{formatRupee(personalShare)}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="font-label-md text-on-surface" htmlFor="expense-title">
              Where did you spend?
            </label>
            <input
              id="expense-title"
              type="text"
              placeholder="e.g., Night Canteen Maggi, Hauz Khas Metro, SDA Print"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg px-3.5 py-2.5 outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <span className="font-label-md text-on-surface block">Category Bucket</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORY_META.map((cat) => {
                const active = category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategory(cat.key)}
                    className={`p-2.5 rounded-lg text-left flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-primary-fixed text-on-primary-fixed ring-2 ring-primary/30'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px] shrink-0">
                      {cat.icon}
                    </span>
                    <span className="font-label-md truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
            <div className="space-y-1">
              <label className="font-label-md text-on-surface" htmlFor="expense-method">
                Payment Mode
              </label>
              <select
                id="expense-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full bg-surface-container-low text-on-surface font-body-md rounded-lg px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-primary/20"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-label-md text-on-surface" htmlFor="expense-date">
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface-container-low text-on-surface font-body-md rounded-lg px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Optional Note */}
          <div className="space-y-1">
            <label className="font-label-md text-on-surface" htmlFor="expense-note">
              Note (Optional)
            </label>
            <input
              id="expense-note"
              type="text"
              placeholder="Roommate split detail or receipt note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg px-3.5 py-2 outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center justify-end gap-space-sm pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
              <span>Save ₹{formatRupee(personalShare)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
