import { useState } from 'react';
import { Plus, X, Trash2, Loader2 } from 'lucide-react';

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

export function FridgeBoard({ notes = [], onAdd, onDelete }) {
  const [isPosting, setIsPosting] = useState(false);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSubmitting(true);
    try {
      await onAdd({ content: content.trim(), isPinned: true });
      setContent('');
      setIsPosting(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Fridge Board</h3>
        <button
          type="button"
          onClick={() => setIsPosting((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD] transition-colors hover:text-white"
        >
          {isPosting ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 stroke-[2.5]" />}
          <span>{isPosting ? 'Cancel' : 'Post Note'}</span>
        </button>
      </div>

      {/* Inline Post Note Form */}
      {isPosting && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 rounded-2xl border border-white/15 bg-navy-800 p-4"
        >
          <textarea
            rows={3}
            required
            aria-label='Fridge note content'
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a note for your roommates (e.g. Landlord visiting Tuesday at 10 AM)..."
            className="w-full resize-none rounded-xl border border-white/10 bg-navy-900/70 p-3 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-pink px-4 py-2 text-xs font-semibold text-white hover:bg-brand-pink/90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Pinning...
                </>
              ) : (
                'Pin to Fridge'
              )}
            </button>
          </div>
        </form>
      )}

      {/* Pinned Notice Cards */}
      {notes.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-800/40 p-6 text-center text-xs text-white/50">
          Fridge door is clear. Click <span className="font-semibold text-white">+ Post Note</span> to leave a reminder.
        </div>
      ) : (
        <div className="space-y-3.5">
          {notes.map((note) => (
            <article
              key={note._id}
              className="group relative rounded-2xl bg-[#FFF099] px-5 pb-5 pt-4 text-navy-900 shadow-md"
            >
              {/* Centered Red Pushpin */}
              <div className="mb-2 flex justify-center">
                <span className="h-3 w-3 rounded-full bg-red-600 shadow-sm ring-2 ring-red-700/20" />
              </div>

              {/* Hover Delete Button */}
              <button
                type="button"
                onClick={() => onDelete(note._id)}
                aria-label='Remove pinned note'
                title="Remove note"
                className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-amber-900/40 opacity-0 transition-[opacity,background-color,color] hover:bg-amber-900/10 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              <p className="text-xs font-bold uppercase tracking-wide text-[#EA580C]">
                Pinned Notice
              </p>

              <p className="mt-2 text-sm font-bold leading-relaxed text-navy-900">
                {note.content}
              </p>

              <p className="mt-4 text-xs font-semibold text-[#EA580C]">
                Posted by {note.author} • {timeAgo(note.createdAt)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}