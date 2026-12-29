import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Code2,
  HelpCircle,
  FileCode2,
  ListChecks,
  BookOpenCheck,
  RotateCcw,
} from 'lucide-react';
import HintPanel from './HintPanel.jsx';
import PythonEditor from '../editor/PythonEditor.jsx';
import { calculateEarnedPoints, getPenaltyPercent } from '../../utils/scoring.js';

const TYPE_META = {
  multiple_choice: {
    label: '5지 선다형',
    icon: ListChecks,
    badgeClass: 'bg-indigo-50 text-indigo-700',
  },
  code_blank: {
    label: '빈칸 채우기',
    icon: FileCode2,
    badgeClass: 'bg-sky-50 text-sky-700',
  },
  code_meaning: {
    label: '코드 의미 맞추기',
    icon: HelpCircle,
    badgeClass: 'bg-violet-50 text-violet-700',
  },
  coding_full: {
    label: '코딩 문제',
    icon: Code2,
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
};

const DIFFICULTY_META = {
  easy: { label: '하', className: 'bg-emerald-50 text-emerald-700' },
  medium: { label: '중', className: 'bg-amber-50 text-amber-700' },
  hard: { label: '상', className: 'bg-rose-50 text-rose-700' },
};

function renderHighlightedCode(codeTemplate = '') {
  // Highlights blank tokens like (A), (B), ____ in code_blank problems
  const parts = codeTemplate.split(/(\([A-Z]\)|_{3,})/g);
  return parts.map((part, idx) => {
    if (/^(\([A-Z]\)|_{3,})$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-amber-400/25 border border-amber-400/60 text-amber-200 font-bold"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function ProblemCard({
  problem,
  index,
  savedState,
  onUpdateState,
}) {
  const isCoding = problem.type === 'coding_full';
  const hasOptions = Array.isArray(problem.options) && problem.options.length > 0;

  const [selectedOption, setSelectedOption] = useState(savedState?.selectedOption ?? '');
  const [textAnswer, setTextAnswer] = useState(savedState?.selectedOption ?? '');
  const [codeValue, setCodeValue] = useState(savedState?.code ?? problem.starterCode ?? '');
  const [hintsUsed, setHintsUsed] = useState(savedState?.hintsUsed ?? 0);
  const [submitted, setSubmitted] = useState(savedState?.submitted ?? false);
  const [isCorrect, setIsCorrect] = useState(savedState?.isCorrect ?? false);

  useEffect(() => {
    setSelectedOption(savedState?.selectedOption ?? '');
    setTextAnswer(savedState?.selectedOption ?? '');
    setCodeValue(savedState?.code ?? problem.starterCode ?? '');
    setHintsUsed(savedState?.hintsUsed ?? 0);
    setSubmitted(savedState?.submitted ?? false);
    setIsCorrect(savedState?.isCorrect ?? false);
  }, [problem.id]);

  const typeInfo = TYPE_META[problem.type] || TYPE_META.multiple_choice;
  const TypeIcon = typeInfo.icon;
  const diffInfo = DIFFICULTY_META[problem.difficulty] || DIFFICULTY_META.medium;
  const basePoints = problem.points ?? 10;
  const earnedPoints = calculateEarnedPoints(basePoints, isCorrect, hintsUsed);
  const penalty = getPenaltyPercent(hintsUsed);

  const emitState = (next) => {
    onUpdateState?.(problem.id, {
      problemId: problem.id,
      type: problem.type,
      basePoints,
      hintsUsed: next.hintsUsed ?? hintsUsed,
      submitted: next.submitted ?? submitted,
      isCorrect: next.isCorrect ?? isCorrect,
      earnedPoints: calculateEarnedPoints(
        basePoints,
        next.isCorrect ?? isCorrect,
        next.hintsUsed ?? hintsUsed
      ),
      selectedOption: next.selectedOption ?? (hasOptions ? selectedOption : textAnswer),
      code: next.code ?? codeValue,
    });
  };

  const handleRevealHint = (nextHintsUsed) => {
    const lockedCount = Math.max(hintsUsed, nextHintsUsed);
    setHintsUsed(lockedCount);
    emitState({ hintsUsed: lockedCount });
  };

  const handleSubmitObjective = () => {
    const userAns = (hasOptions ? selectedOption : textAnswer).trim();
    if (!userAns) return;

    const correct = userAns === String(problem.answer ?? '').trim();
    setIsCorrect(correct);
    setSubmitted(true);
    emitState({
      submitted: true,
      isCorrect: correct,
      selectedOption: userAns,
    });
  };

  const handleGradeComplete = (gradeResult) => {
    const correct = Boolean(gradeResult?.allPassed);
    setIsCorrect(correct);
    setSubmitted(true);
    emitState({
      submitted: true,
      isCorrect: correct,
      code: codeValue,
    });
  };

  const handleRetry = () => {
    // Keep hintsUsed locked once revealed per PROJECT_SPEC.md policy
    setSubmitted(false);
    setIsCorrect(false);
    emitState({ submitted: false, isCorrect: false });
  };

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-bold">
            {index + 1}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${typeInfo.badgeClass}`}
          >
            <TypeIcon className="w-3.5 h-3.5" />
            {typeInfo.label}
          </span>
          <span className={`px-2 py-1 rounded-md text-xs font-semibold ${diffInfo.className}`}>
            난이도 {diffInfo.label}
          </span>
          {problem.standardId && (
            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-mono">
              {problem.standardId}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {submitted ? (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                isCorrect
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5" />
              )}
              {earnedPoints} / {basePoints}점
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              배점 {basePoints}점
              {penalty > 0 ? ` (현재 ${100 - penalty}%)` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Question text */}
      <div className="text-base font-medium text-slate-900 leading-relaxed whitespace-pre-line">
        {problem.question}
      </div>

      {/* Optional code template (for code_blank / code_meaning / multiple_choice) */}
      {!isCoding && problem.codeTemplate && (
        <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-sm font-mono overflow-x-auto leading-relaxed">
          <code>{renderHighlightedCode(problem.codeTemplate)}</code>
        </pre>
      )}

      {/* Answer input area */}
      {isCoding ? (
        <PythonEditor
          title="정답 코드 작성 (채점하기를 눌러 제출)"
          initialCode={problem.starterCode || ''}
          value={codeValue}
          onChange={setCodeValue}
          testCases={problem.testCases || []}
          functionName={problem.functionName || 'solve'}
          minHeight="240px"
          onGradeComplete={handleGradeComplete}
        />
      ) : hasOptions ? (
        <div className="space-y-2">
          {problem.options.map((opt, optIdx) => {
            const selected = selectedOption === opt;
            const isAnswerOpt = submitted && opt === problem.answer;
            const isWrongSelected = submitted && selected && !isCorrect;

            let optionStyle =
              'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 text-slate-800';
            if (isAnswerOpt) {
              optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
            } else if (isWrongSelected) {
              optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
            } else if (selected) {
              optionStyle = 'border-brand-600 bg-brand-50 text-brand-900 font-medium';
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={submitted}
                onClick={() => setSelectedOption(opt)}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-sm ${optionStyle} disabled:cursor-default`}
              >
                <span
                  className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                    isAnswerOpt
                      ? 'bg-emerald-600 text-white'
                      : isWrongSelected
                        ? 'bg-rose-500 text-white'
                        : selected
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {optIdx + 1}
                </span>
                <span className="font-mono break-all">{opt}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <input
            type="text"
            value={textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            disabled={submitted}
            placeholder="정답을 입력하세요"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-slate-100"
          />
        </div>
      )}

      {/* Hint panel (max 2 hints, hidden if none) */}
      <HintPanel
        hints={problem.hints}
        hintsUsed={hintsUsed}
        onRevealHint={handleRevealHint}
        disabled={false}
      />

      {/* Submit / Retry controls for objective questions */}
      {!isCoding && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmitObjective}
              disabled={!(hasOptions ? selectedOption : textAnswer.trim())}
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              정답 확인
            </button>
          ) : (
            !isCorrect && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>다시 풀기</span>
              </button>
            )
          )}
        </div>
      )}

      {/* Feedback & Explanation */}
      {submitted && (
        <div
          className={`rounded-xl border p-4 space-y-2 ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
              : 'border-rose-200 bg-rose-50/70 text-rose-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>정답입니다!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span>아쉽습니다. 다시 확인해 보세요.</span>
                </>
              )}
            </div>
            {isCorrect && (
              <span className="text-xs font-semibold text-emerald-800">
                획득 점수: {earnedPoints}점
                {penalty > 0 ? ` (힌트 ${hintsUsed}회 사용, -${penalty}%)` : ' (만점)'}
              </span>
            )}
          </div>

          {!isCoding && !isCorrect && problem.answer && (
            <p className="text-xs text-rose-800">
              정답: <code className="px-1.5 py-0.5 rounded bg-white/80 font-bold">{problem.answer}</code>
            </p>
          )}

          {problem.explanation && (
            <div className="pt-2 border-t border-black/10 text-sm leading-relaxed flex items-start gap-2">
              <BookOpenCheck className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
              <span>{problem.explanation}</span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
