import { useState } from 'react';
import { Plus, Trash2, X, Loader2 } from 'lucide-react';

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

export function RestockRadar({ supplies = [], onAdd, onCycleStatus, onDelete }) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [status, setStatus] = useState('in_stock');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onAdd({ name: name.trim(), status });
      setName('');
      setStatus('in_stock');
      setIsAdding(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Restock Radar</h3>
        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD] transition-colors hover:text-white"
        >
          {isAdding ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 stroke-[2.5]" />}
          <span>{isAdding ? 'Cancel' : 'Add Item'}</span>
        </button>
      </div>

      {/* White Supplies Card */}
      <div className="rounded-2xl bg-white p-5 text-navy-900 shadow-sm">
        {/* Inline Add Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-4">
            <input
              type="text"
              required
              aria-label='Supply item name'
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dishwashing Soap"
               className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 placeholder-slate-400 focus-visible:border-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900/20"
            />
            <div className="flex items-center gap-2">
              <select
              aria-label='Supply stock status'
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 focus-visible:border-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900/20"
              >
                <option value="in_stock">In Stock</option>
                <option value="running_low">Running Low</option>
                <option value="need_to_buy">Need to Buy</option>
              </select>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Add'}
              </button>
            </div>
          </form>
        )}

        {/* Supplies Rows */}
        {supplies.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No shared supplies tracked yet. Click <span className="font-semibold text-navy-900">+ Add Item</span> to start.
          </p>
        ) : (
          <ul className="space-y-3">
            {supplies.map((item) => {
              const cfg = STATUS_STYLES[item.status] || STATUS_STYLES.in_stock;

              return (
                <li
                  key={item._id}
                  className="group flex items-center justify-between gap-3"
                >
                  <span className="truncate text-sm font-bold text-navy-900">
                    {item.name}
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onCycleStatus(item._id, cfg.next)}
                      aria-label={`${item.name}:${cfg.lanel}.Click to change status`}
                      title="Click to update status"
                        className={`min-w-[104px] rounded-full px-3 py-1 text-center text-xs font-semibold transition-[background-color,transform] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 ${cfg.classes}`}
                    >
                      {cfg.label}
                    </button>

                                       {/* Delete Button / Inline Confirmation */}
                    {confirmDeleteId === item._id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] font-semibold text-red-600">
                          Delete?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(item._id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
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
                        className="rounded-lg p-1 text-black opacity-0 transition-[opacity,background-color,color] hover:bg-red-50 hover:text-red-500 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}