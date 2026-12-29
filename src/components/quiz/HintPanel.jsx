import React from 'react';
import { Lightbulb, Lock, AlertCircle } from 'lucide-react';
import { getPenaltyPercent } from '../../utils/scoring.js';

export default function HintPanel({ hints = [], hintsUsed = 0, onRevealHint, disabled = false }) {
  const safeHints = Array.isArray(hints) ? hints.slice(0, 2) : [];

  // Easy problems may have 0 hints
  if (safeHints.length === 0) {
    return null;
  }

  const nextHintIndex = hintsUsed;
  const hasMoreHints = nextHintIndex < safeHints.length;
  const nextPenalty = getPenaltyPercent(nextHintIndex + 1);
  const currentPenalty = getPenaltyPercent(hintsUsed);

  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-600" />
          <span className="text-sm font-semibold text-amber-900">
            단계별 힌트 ({hintsUsed}/{safeHints.length})
          </span>
        </div>

        {currentPenalty > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900 text-xs font-medium">
            <AlertCircle className="w-3 h-3" />
            배점 -{currentPenalty}% 적용됨
          </span>
        )}
      </div>

      {/* Revealed hints */}
      {hintsUsed > 0 && (
        <div className="space-y-2">
          {safeHints.slice(0, hintsUsed).map((hint, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-white border border-amber-200 px-3.5 py-2.5 text-sm text-slate-700 leading-relaxed"
            >
              <span className="inline-block mr-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-bold">
                힌트 {idx + 1}
              </span>
              {hint}
            </div>
          ))}
        </div>
      )}

      {/* Button to reveal next hint */}
      {hasMoreHints && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-xs text-amber-800">
            힌트 {nextHintIndex + 1} 열람 시 이 문제의 정답 배점이{' '}
            <strong>{100 - nextPenalty}%</strong>(-{nextPenalty}%)로 기록됩니다.
          </p>
          <button
            type="button"
            onClick={() => onRevealHint?.(nextHintIndex + 1)}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 disabled:opacity-50 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>힌트 {nextHintIndex + 1} 보기 (-{nextPenalty}%)</span>
          </button>
        </div>
      )}
    </div>
  );
}
