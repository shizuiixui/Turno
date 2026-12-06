import { startTransition, useState, ViewTransition } from 'react';
import { Plus, X, Trash2, Loader2, ChevronDown, PackageCheck } from 'lucide-react';

const STATUS_STYLES = {
  in_stock: {
    label: 'In Stock',
    next: 'running_low',
    classes: 'bg-[#D9F2D0] text-[#1E5631] hover:bg-[#c5ebb8]',
  },
  running_low: {
    label: 'Running Low',
    next: 'need_to_buy',
    classes: 'bg-[#FEF08A] text-[#713F12] hover:bg-[#fde047]',
  },
  need_to_buy: {
    label: 'Need to Buy',
    next: 'in_stock',
    classes: 'bg-[#FCA5A5] text-[#7F1D1D] hover:bg-[#f87171]/60',
  },
};

const CATEGORIES = ['General', 'Kitchen', 'Bathroom', 'Cleaning', 'Pantry'];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'need_to_buy', label: 'Need to Buy' },
  { id: 'running_low', label: 'Running Low' },
  { id: 'in_stock', label: 'In Stock' },
];

export function RestockRadarView({ supplies = [], onAdd, onCycleStatus, onDelete }) {
  const [filter, setFilter] = useState('all');
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('General');
  const [status, setStatus] = useState('in_stock');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const counts = {
    all: supplies.length,
    need_to_buy: supplies.filter((s) => s.status === 'need_to_buy').length,
    running_low: supplies.filter((s) => s.status === 'running_low').length,
    in_stock: supplies.filter((s) => s.status === 'in_stock').length,
  };

  const filtered = filter === 'all'
    ? supplies
    : supplies.filter((s) => s.status === filter);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onAdd({ name: name.trim(), category, status });
      setName('');
      setCategory('General');
      setStatus('in_stock');
      setIsAdding(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Restock Radar</h2>
          <p className="mt-1 text-sm text-white/60">
            Track shared essentials and tap any status pill to cycle stock levels.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-pink px-4 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {isAdding ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />}
          <span>{isAdding ? 'Cancel' : 'Add Supply'}</span>
        </button>
      </div>

      {/* Add Supply Card */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-white/15 bg-navy-800 p-5 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            aria-label="Supply item name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Paper Towels, Dish Soap…"
            className="rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30 sm:col-span-5"
          />

          <div className="relative sm:col-span-3">
            <select
              aria-label="Supply category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/10 bg-navy-900/70 py-2.5 pl-3.5 pr-9 text-sm text-white focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-navy-900 text-white">
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" aria-hidden="true" />
          </div>

          <div className="relative sm:col-span-2">
            <select
              aria-label="Supply status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/10 bg-navy-900/70 py-2.5 pl-3.5 pr-9 text-sm text-white focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
            >
              <option value="in_stock" className="bg-navy-900 text-white">In Stock</option>
              <option value="running_low" className="bg-navy-900 text-white">Running Low</option>
              <option value="need_to_buy" className="bg-navy-900 text-white">Need to Buy</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" aria-hidden="true" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-white/90 disabled:opacity-50 sm:col-span-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Save'}
          </button>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => startTransition(() => setFilter(f.id))}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink ${
              filter === f.id
                ? 'bg-white text-navy-900'
                : 'bg-white/10 text-white/70 hover:bg-white/15 hover:text-white'
            }`}
          >
            {f.label} ({counts[f.id]})
          </button>
        ))}
      </div>

      {/* Supplies List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-800/40 p-10 text-center">
          <PackageCheck className="mx-auto h-7 w-7 text-white/35" aria-hidden="true" />
          <p className="mt-3 text-sm text-white/60">No supplies in this view yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((item) => {
            const cfg = STATUS_STYLES[item.status] || STATUS_STYLES.in_stock;
            return (
              <ViewTransition key={item._id}>
                <div
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 text-navy-900 shadow-sm"
                >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-bold text-navy-900">{item.name}</h3>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {item.category || 'General'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.lastRestockedBy
                      ? `Last restocked by ${item.lastRestockedBy}`
                      : 'Not restocked yet'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCycleStatus(item._id, cfg.next)}
                    aria-label={`${item.name}: ${cfg.label}. Click to change status`}
                    className={`min-w-[104px] rounded-full px-3 py-1 text-center text-xs font-semibold transition-[background-color,transform] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 ${cfg.classes}`}
                  >
                    {cfg.label}
                  </button>

                  {confirmDeleteId === item._id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-semibold text-red-600">Delete?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item._id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item._id)}
                      aria-label={`Remove ${item.name}`}
                      title="Remove item"
                      className="rounded-lg p-1.5 text-slate-500 transition-[background-color,color] hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              </ViewTransition>
            );
          })}
        </div>
      )}
    </section>
  );
}