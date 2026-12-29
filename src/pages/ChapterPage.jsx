import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Code2,
  Trophy,
  Award,
  Send,
} from 'lucide-react';
import { CURRICULUM_CHAPTERS } from '../data/curriculum.js';
import { getChapterData } from '../data/chapterContent.js';
import ConceptViewer from '../components/learning/ConceptViewer.jsx';
import ProblemCard from '../components/quiz/ProblemCard.jsx';
import StudentSubmitModal from '../components/auth/StudentSubmitModal.jsx';

const STAGES = [
  { id: 'concept', label: '1. 개념 이해', icon: BookOpen },
  { id: 'check', label: '2. 기본 이해 점검', icon: CheckSquare },
  { id: 'practice', label: '3. 코딩 연습', icon: Code2 },
  { id: 'summary', label: '4. 종합문제 & 프로젝트', icon: Trophy },
];

export default function ChapterPage() {
  const { chapterId } = useParams();
  const chapter = CURRICULUM_CHAPTERS.find((c) => c.id === chapterId);
  const content = useMemo(() => getChapterData(chapterId), [chapterId]);

  const [activeStage, setActiveStage] = useState('concept');
  const [selectedStandard, setSelectedStandard] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  // Map of { [problemId]: { submitted, isCorrect, hintsUsed, earnedPoints, basePoints, selectedOption, code } }
  const [answers, setAnswers] = useState({});

  const PAGE_SIZE = 10;

  // Reset tab/filter when switching chapters
  useEffect(() => {
    setActiveStage('concept');
    setSelectedStandard('all');
    setCurrentPage(1);
  }, [chapterId]);

  useEffect(() => {
    setSelectedStandard('all');
    setCurrentPage(1);
  }, [activeStage]);

  const handleUpdateProblemState = (problemId, state) => {
    setAnswers((prev) => ({
      ...prev,
      [problemId]: state,
    }));
  };

  const availableStandards = useMemo(() => {
    if (activeStage === 'concept') return [];
    const ids = Array.from(
      new Set(
        content.problems
          .filter((p) => p.stage === activeStage && p.standardId)
          .map((p) => p.standardId)
      )
    );
    return ids.sort();
  }, [content.problems, activeStage]);

  const stageProblems = useMemo(() => {
    if (activeStage === 'concept') return [];
    return content.problems.filter((p) => {
      if (p.stage !== activeStage) return false;
      if (selectedStandard !== 'all' && p.standardId !== selectedStandard) return false;
      return true;
    });
  }, [content.problems, activeStage, selectedStandard]);

  const totalPages = Math.max(1, Math.ceil(stageProblems.length / PAGE_SIZE));
  const pagedProblems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return stageProblems.slice(start, start + PAGE_SIZE);
  }, [stageProblems, currentPage]);

  const stageStats = useMemo(() => {
    if (activeStage === 'concept') return null;
    const totalCount = stageProblems.length;
    const totalPoints = stageProblems.reduce((sum, p) => sum + (p.points ?? 10), 0);
    let solvedCount = 0;
    let earnedPoints = 0;
    stageProblems.forEach((p) => {
      const a = answers[p.id];
      if (a?.submitted) {
        solvedCount += 1;
        earnedPoints += a.earnedPoints ?? 0;
      }
    });
    return {
      totalCount,
      solvedCount,
      totalPoints,
      earnedPoints: Math.round(earnedPoints * 10) / 10,
    };
  }, [activeStage, stageProblems, answers]);

  if (!chapter) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
        <p className="text-slate-600">존재하지 않는 단원입니다.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Chapter header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <span className="inline-block px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-bold mb-2">
          {chapter.number}단원
        </span>
        <h1 className="text-2xl font-bold text-slate-900">{chapter.title}</h1>
        <p className="text-slate-600 mt-1 text-sm sm:text-base">{chapter.description}</p>
      </div>

      {/* 4-Stage Learning Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const isActive = activeStage === stage.id;
            const count =
              stage.id === 'concept'
                ? content.concepts.length
                : content.problems.filter((p) => p.stage === stage.id).length;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.id)}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{stage.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage progress summary bar (for quiz/practice/summary) */}
      {stageStats && stageStats.totalCount > 0 && (
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-indigo-900 font-medium">
              <Award className="w-4 h-4 text-brand-600" />
              <span>
                진행 현황: <strong>{stageStats.solvedCount}</strong> / {stageStats.totalCount} 문제 제출
              </span>
            </div>
            <div className="text-sm font-bold text-brand-700">
              획득 점수: {stageStats.earnedPoints} / {stageStats.totalPoints}점
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubmitModalOpen(true)}
            disabled={stageStats.solvedCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>평가 결과 제출</span>
          </button>
        </div>
      )}

      {/* Stage content */}
      {activeStage === 'concept' ? (
        <ConceptViewer concepts={content.concepts} />
      ) : stageProblems.length > 0 ? (
        <div className="space-y-5">
          {/* Sub-chapter (standardId) filter chips */}
          {availableStandards.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedStandard('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedStandard === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                전체 ({content.problems.filter((p) => p.stage === activeStage).length})
              </button>
              {availableStandards.map((std) => {
                const cnt = content.problems.filter(
                  (p) => p.stage === activeStage && p.standardId === std
                ).length;
                return (
                  <button
                    key={std}
                    type="button"
                    onClick={() => {
                      setSelectedStandard(std);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      selectedStandard === std
                        ? 'bg-brand-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {std} ({cnt})
                  </button>
                );
              })}
            </div>
          )}

          {pagedProblems.map((problem, idx) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              index={(currentPage - 1) * PAGE_SIZE + idx}
              savedState={answers[problem.id]}
              onUpdateState={handleUpdateProblemState}
            />
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                이전
              </button>
              <span className="text-xs font-semibold text-slate-600 px-2">
                {currentPage} / {totalPages} 페이지 (총 {stageProblems.length}문항)
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                다음
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-2">
          <p className="text-slate-700 font-semibold">
            아직 등록된 문제가 없습니다.
          </p>
          <p className="text-sm text-slate-500">
            Step 5에서 <code>CURRICULUM.md</code> 성취기준에 맞춰 단원별 문제가 추가됩니다.
            현재 <strong>2단원(선형 구조)</strong>에서 4가지 문제 유형과 힌트 페널티를 미리 체험할 수 있습니다.
          </p>
        </div>
      )}

      {/* Student evaluation submit modal */}
      {stageStats && (
        <StudentSubmitModal
          open={submitModalOpen}
          onClose={() => setSubmitModalOpen(false)}
          chapter={chapter}
          stage={activeStage}
          stats={stageStats}
          details={stageProblems.map((p) => {
            const a = answers[p.id];
            return {
              problemId: p.id,
              type: p.type,
              basePoints: p.points ?? 10,
              hintsUsed: a?.hintsUsed ?? 0,
              isCorrect: a?.isCorrect ?? false,
              earnedPoints: a?.earnedPoints ?? 0,
            };
          })}
        />
      )}
    </div>
  );
}
