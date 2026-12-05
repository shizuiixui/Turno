import { useState } from 'react';
import { Plus, X, Trash2, Loader2, StickyNote } from 'lucide-react';

const NOTE_COLORS = {
  yellow: { bg: 'bg-[#FFF099]', accent: 'text-[#EA580C]', dot: 'bg-[#FACC15]' },
  pink:   { bg: 'bg-[#FFD6E7]', accent: 'text-[#BE185D]', dot: 'bg-[#F472B6]' },
  blue:   { bg: 'bg-[#BAE6FD]', accent: 'text-[#0369A1]', dot: 'bg-[#38BDF8]' },
  green:  { bg: 'bg-[#D9F2D0]', accent: 'text-[#15803D]', dot: 'bg-[#4ADE80]' },
};

function timeAgo(dateStr) {
  if (!dateStr) return 'Just now';
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
}

export function FridgeBoardView({ notes = [], onAdd, onDelete }) {
  const [isPosting, setIsPosting] = useState(false);
  const [content, setContent] = useState('');
  const [color, setColor] = useState('yellow');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSubmitting(true);
    try {
      await onAdd({ content: content.trim(), color, isPinned: true });
      setContent('');
      setColor('yellow');
      setIsPosting(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Fridge Board</h2>
          <p className="mt-1 text-sm text-white/60">
            Pin shared reminders, bills, and apartment notices where everyone sees them.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPosting((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-pink px-4 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {isPosting ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />}
          <span>{isPosting ? 'Cancel' : 'Post Note'}</span>
        </button>
      </div>

      {/* Composer */}
      {isPosting && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/15 bg-navy-800 p-5"
        >
          <textarea
            rows={3}
            required
            aria-label="Fridge note content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a note for your roommates (e.g. Wi-Fi bill due Friday)…"
            className="w-full resize-none rounded-xl border border-white/10 bg-navy-900/70 p-3.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
          />

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            {/* Color Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white/60">Note color:</span>
              {Object.entries(NOTE_COLORS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={`Select ${key} note color`}
                  className={`h-6 w-6 rounded-full ${cfg.dot} transition-transform ${
                    color === key ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-navy-800' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-pink px-5 py-2 text-xs font-semibold text-white hover:bg-brand-pink/90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Pinning…
                </>
              ) : (
                'Pin to Fridge'
              )}
            </button>
          </div>
        </form>
      )}

      {/* Notes Grid */}
      {notes.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-800/40 p-10 text-center">
          <StickyNote className="mx-auto h-7 w-7 text-white/35" aria-hidden="true" />
          <p className="mt-3 text-sm text-white/60">
            Fridge door is clear. Click <span className="font-semibold text-white">+ Post Note</span> to pin one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const palette = NOTE_COLORS[note.color] || NOTE_COLORS.yellow;
            return (
              <article
                key={note._id}
                className={`group relative flex flex-col justify-between rounded-2xl ${palette.bg} px-5 pb-5 pt-4 text-navy-900 shadow-md`}
              >
                <div>
                  {/* Red Pushpin */}
                  <div className="mb-2 flex justify-center">
                    <span className="h-3 w-3 rounded-full bg-red-600 shadow-sm ring-2 ring-red-700/20" />
                  </div>

                  {/* Delete / Confirm */}
                  {confirmDeleteId === note._id ? (
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 shadow-sm">
                      <span className="text-[11px] font-semibold text-red-600">Delete?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(note._id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-red-700"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-300"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(note._id)}
                      aria-label="Remove pinned note"
                      title="Remove note"
                      className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-navy-900/55 transition-[background-color,color] hover:bg-black/10 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <p className={`text-xs font-bold uppercase tracking-wide ${palette.accent}`}>
                    Pinned Notice
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm font-bold leading-relaxed text-navy-900">
                    {note.content}
                  </p>
                </div>

                <p className={`mt-5 text-xs font-semibold ${palette.accent}`}>
                  Posted by {note.author} • {timeAgo(note.createdAt)}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}