import React, { useState } from 'react';
import {
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Database,
  HardDrive,
} from 'lucide-react';
import {
  submitEvaluationResult,
  isFirebaseConfigured,
} from '../../services/dbService.js';

const STAGE_LABELS = {
  check: '2. 기본 이해 점검',
  practice: '3. 코딩 연습',
  summary: '4. 종합문제 & 프로젝트',
};

export default function StudentSubmitModal({
  open,
  onClose,
  chapter,
  stage,
  stats,
  details = [],
}) {
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  if (!open) return null;

  const handleClose = () => {
    setError('');
    setSuccessInfo(null);
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const idTrimmed = studentId.trim();
    const nameTrimmed = studentName.trim();
    const pinTrimmed = pin.trim();

    if (!idTrimmed) {
      setError('학번을 입력해 주세요. (예: 10101)');
      return;
    }
    if (!nameTrimmed) {
      setError('이름을 입력해 주세요.');
      return;
    }
    if (!/^\d{4}$/.test(pinTrimmed)) {
      setError('본인 확인용 PIN은 숫자 4자리로 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitEvaluationResult({
        studentId: idTrimmed,
        studentName: nameTrimmed,
        pin: pinTrimmed,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        stage,
        earnedPoints: stats.earnedPoints,
        totalPoints: stats.totalPoints,
        solvedCount: stats.solvedCount,
        totalCount: stats.totalCount,
        details,
      });
      setSuccessInfo(result);
    } catch (err) {
      setError(err?.message || '평가 결과 저장 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">평가 결과 제출</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {chapter.number}단원 {chapter.title} · {STAGE_LABELS[stage] || stage}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Storage mode notice */}
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
              isFirebaseConfigured
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            {isFirebaseConfigured ? (
              <>
                <Database className="w-4 h-4 shrink-0" />
                <span>Firebase Firestore DB에 안전하게 저장됩니다.</span>
              </>
            ) : (
              <>
                <HardDrive className="w-4 h-4 shrink-0" />
                <span>
                  Firebase 미설정 상태: 브라우저 로컬 저장소(데모 모드)에 저장됩니다.
                </span>
              </>
            )}
          </div>

          {/* Score summary */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <div>
              <p className="text-[11px] text-slate-500">제출 문항</p>
              <p className="text-base font-bold text-slate-900">
                {stats.solvedCount} / {stats.totalCount}문항
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">획득 점수</p>
              <p className="text-base font-bold text-brand-700">
                {stats.earnedPoints} / {stats.totalPoints}점
              </p>
            </div>
          </div>

          {successInfo ? (
            <div className="space-y-4 py-2 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-900">제출이 완료되었습니다!</p>
                <p className="text-xs text-slate-500 mt-1">
                  저장 방식:{' '}
                  {successInfo.mode === 'firestore'
                    ? 'Firebase Firestore'
                    : '로컬 임시 저장(데모)'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                확인
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  학번
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="예: 10101"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  이름
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="예: 홍길동"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  본인 확인용 PIN (숫자 4자리)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  PIN 번호는 SHA-256 해시로 암호화되어 저장됩니다.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{submitting ? '저장 중...' : '결과 제출하기'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
