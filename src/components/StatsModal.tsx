import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Clock, Trash2, Trophy, X } from 'lucide-react';
import { SpinRecord, Wheel } from '../types/wheel';
import { formatClockTime, formatRelativeTime } from '../utils/storage';

interface StatsModalProps {
  activeWheel: Wheel;
  history: SpinRecord[];
  onClearHistory: (scope: 'wheel' | 'all') => void;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  activeWheel,
  history,
  onClearHistory,
  onClose,
}) => {
  const [scope, setScope] = useState<'wheel' | 'all'>('wheel');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const scopedRecords = useMemo(() => {
    if (scope === 'all') return history;
    return history.filter((r) => r.wheelId === activeWheel.id);
  }, [history, scope, activeWheel.id]);

  // Aggregate win counts per slice
  const winCounts = useMemo(() => {
    const map = new Map<
      string,
      { label: string; emoji: string; color: string; count: number }
    >();

    // Seed current wheel's slices when scoped to current wheel so 0-win slices are visible too
    if (scope === 'wheel') {
      for (const s of activeWheel.slices) {
        map.set(s.label, {
          label: s.label,
          emoji: s.emoji,
          color: s.color,
          count: 0,
        });
      }
    }

    for (const rec of scopedRecords) {
      const key =
        scope === 'wheel' ? rec.sliceLabel : `${rec.wheelTitle} · ${rec.sliceLabel}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          label: key,
          emoji: rec.sliceEmoji,
          color: rec.sliceColor,
          count: 1,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [scopedRecords, scope, activeWheel]);

  const totalSpins = scopedRecords.length;
  const maxWinCount = winCounts.reduce((m, item) => Math.max(m, item.count), 1);
  const topWinner = winCounts.find((w) => w.count > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#2B3345] bg-[#161A23] shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#242B3A] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#222938] text-[#FACC15]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="stats-modal-title"
                className="font-display text-lg font-extrabold text-[#F8FAFC]"
              >
                Spin Stats
              </h2>
              <p className="truncate text-xs text-[#94A3B8]">
                {scope === 'wheel' ? activeWheel.title : 'All Wheels Combined'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#94A3B8] transition-colors hover:bg-[#222836] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            aria-label="Close spin stats"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scope Toggle */}
        <div className="border-b border-[#222836] bg-[#131720] px-5 py-3">
          <div className="inline-flex rounded-xl border border-[#262D3B] bg-[#0D0F14] p-1">
            <button
              type="button"
              onClick={() => {
                setScope('wheel');
                setConfirmClear(false);
              }}
              className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                scope === 'wheel'
                  ? 'bg-[#262E3F] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Current Wheel
            </button>
            <button
              type="button"
              onClick={() => {
                setScope('all');
                setConfirmClear(false);
              }}
              className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                scope === 'all'
                  ? 'bg-[#262E3F] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              All Wheels
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#252C3B] bg-[#11151E] p-4">
              <span className="text-xs font-medium text-[#94A3B8]">
                Recorded Spins
              </span>
              <div className="font-mono mt-1 text-2xl font-bold text-[#F8FAFC] tabular-nums">
                {totalSpins}
              </div>
            </div>

            <div className="rounded-2xl border border-[#252C3B] bg-[#11151E] p-4">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                <Trophy className="h-3.5 w-3.5 text-[#FACC15]" />
                Most Landed
              </span>
              <div className="mt-1 truncate text-base font-bold text-[#F8FAFC]">
                {topWinner ? (
                  <span>
                    {topWinner.emoji ? `${topWinner.emoji} ` : ''}
                    {topWinner.label}
                  </span>
                ) : (
                  <span className="text-[#64748B]">No spins yet</span>
                )}
              </div>
            </div>
          </div>

          {/* Slice Win Counts */}
          <section>
            <h3 className="font-display mb-3 text-sm font-bold text-[#E2E8F0]">
              Slice Win Counts
            </h3>
            {winCounts.length === 0 ? (
              <p className="rounded-2xl border border-[#252C3B] bg-[#11151E] px-4 py-6 text-center text-sm text-[#94A3B8]">
                Spin the wheel to start tracking slice win counts.
              </p>
            ) : (
              <div className="space-y-2.5">
                {winCounts.map((item) => {
                  const pct =
                    totalSpins > 0
                      ? Math.round((item.count / totalSpins) * 100)
                      : 0;
                  const barWidth =
                    item.count > 0 ? Math.max(6, (item.count / maxWinCount) * 100) : 0;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#222836] bg-[#11151E] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-semibold text-[#F8FAFC]">
                            {item.emoji ? `${item.emoji} ` : ''}
                            {item.label}
                          </span>
                        </div>

                        <div className="font-mono shrink-0 text-xs text-[#CBD5E1] tabular-nums">
                          <span className="font-semibold text-white">
                            {item.count}
                          </span>
                          <span className="ml-1.5 text-[#64748B]">({pct}%)</span>
                        </div>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2230]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Spin History */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display flex items-center gap-1.5 text-sm font-bold text-[#E2E8F0]">
                <Clock className="h-4 w-4 text-[#94A3B8]" />
                Spin History
              </h3>
              <span className="font-mono text-xs text-[#64748B] tabular-nums">
                Latest {Math.min(scopedRecords.length, 40)}
              </span>
            </div>

            {scopedRecords.length === 0 ? (
              <p className="rounded-2xl border border-[#252C3B] bg-[#11151E] px-4 py-6 text-center text-sm text-[#94A3B8]">
                No spins recorded yet. Give the wheel a spin!
              </p>
            ) : (
              <ul className="divide-y divide-[#202634] overflow-hidden rounded-2xl border border-[#252C3B] bg-[#11151E]">
                {scopedRecords.slice(0, 40).map((record) => (
                  <li
                    key={record.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-md border border-black/40"
                        style={{ backgroundColor: record.sliceColor }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#F8FAFC]">
                          {record.sliceEmoji ? `${record.sliceEmoji} ` : ''}
                          {record.sliceLabel}
                        </div>
                        {scope === 'all' && (
                          <div className="truncate text-xs text-[#94A3B8]">
                            {record.wheelTitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="font-mono shrink-0 text-right text-xs text-[#94A3B8] tabular-nums">
                      <div>{formatClockTime(record.timestamp)}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {formatRelativeTime(record.timestamp)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#242B3A] bg-[#131720] px-5 py-3.5">
          {scopedRecords.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory(scope);
                    setConfirmClear(false);
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-[#F43F5E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#E11D48] whitespace-nowrap shrink-0"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[40px] items-center px-2.5 py-2 text-xs font-semibold text-[#94A3B8] hover:text-white whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#FB7185] hover:bg-[#2A1720] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#2C3446] bg-[#181D29] px-5 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#222938] whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
