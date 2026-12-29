import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  Download,
  RefreshCw,
  Search,
  Lock,
  Trash2,
  Database,
  HardDrive,
  Users,
  FileCheck2,
  Percent,
  Loader2,
} from 'lucide-react';
import {
  fetchEvaluationResults,
  deleteEvaluationRecord,
  isFirebaseConfigured,
} from '../services/dbService.js';
import { exportEvaluationsToCsv } from '../utils/csvExport.js';
import { CURRICULUM_CHAPTERS } from '../data/curriculum.js';

const TEACHER_PIN = import.meta.env.VITE_TEACHER_PIN || '0000';

const STAGE_LABELS = {
  check: '기본 이해 점검',
  practice: '코딩 연습',
  summary: '종합문제 & 프로젝트',
};

export default function TeacherPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [chapterFilter, setChapterFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchEvaluationResults();
      setRecords(data);
    } catch (err) {
      setLoadError(err?.message || '평가 기록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadRecords();
    }
  }, [unlocked, loadRecords]);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(TEACHER_PIN)) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('교사용 PIN이 일치하지 않습니다.');
    }
  };

  const handleDelete = async (record) => {
    const ok = window.confirm(
      `${record.studentId} ${record.studentName} 학생의 제출 기록을 삭제할까요?`
    );
    if (!ok) return;
    try {
      await deleteEvaluationRecord(record.id, record.storageMode);
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
    } catch (err) {
      alert(err?.message || '삭제 중 오류가 발생했습니다.');
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (chapterFilter !== 'all' && r.chapterId !== chapterFilter) return false;
      if (stageFilter !== 'all' && r.stage !== stageFilter) return false;
      if (q) {
        const hay = `${r.studentId || ''} ${r.studentName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, chapterFilter, stageFilter, searchQuery]);

  const summary = useMemo(() => {
    const totalSubmissions = filteredRecords.length;
    const uniqueStudents = new Set(filteredRecords.map((r) => r.studentId)).size;
    const avgRate =
      totalSubmissions > 0
        ? Math.round(
            (filteredRecords.reduce((sum, r) => sum + Number(r.scoreRate || 0), 0) /
              totalSubmissions) *
              10
          ) / 10
        : 0;
    return { totalSubmissions, uniqueStudents, avgRate };
  }, [filteredRecords]);

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto mt-10 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">교사용 대시보드 인증</h1>
            <p className="text-xs text-slate-500">
              교사용 PIN을 입력하면 학생 제출 결과를 확인할 수 있습니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="교사용 PIN 입력"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
            autoFocus
          />
          {!import.meta.env.VITE_TEACHER_PIN && (
            <p className="text-[11px] text-slate-400">
              데모 기본 PIN: <code className="font-bold text-slate-600">0000</code>{' '}
              (배포 시 <code>VITE_TEACHER_PIN</code> 환경변수로 변경하세요)
            </p>
          )}
          {pinError && <p className="text-xs text-rose-600 font-medium">{pinError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
          >
            대시보드 열기
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">교사용 평가 결과 대시보드</h1>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
              {isFirebaseConfigured ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <Database className="w-3.5 h-3.5" />
                  Firebase Firestore 연동됨
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                  <HardDrive className="w-3.5 h-3.5" />
                  로컬 데모 저장소 모드 (Firebase 미설정)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadRecords}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>새로고침</span>
          </button>
          <button
            type="button"
            onClick={() => exportEvaluationsToCsv(filteredRecords)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV 내보내기</span>
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">총 제출 건수</p>
            <p className="text-xl font-bold text-slate-900">{summary.totalSubmissions}건</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">참여 학생 수</p>
            <p className="text-xl font-bold text-slate-900">{summary.uniqueStudents}명</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">평균 득점률</p>
            <p className="text-xl font-bold text-slate-900">{summary.avgRate}%</p>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-3 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="학번 또는 이름 검색..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={chapterFilter}
          onChange={(e) => setChapterFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="all">전체 단원</option>
          {CURRICULUM_CHAPTERS.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.number}단원: {ch.title}
            </option>
          ))}
        </select>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="all">전체 단계</option>
          <option value="check">기본 이해 점검</option>
          <option value="practice">코딩 연습</option>
          <option value="summary">종합문제 &amp; 프로젝트</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-slate-500 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>평가 기록 불러오는 중...</span>
          </div>
        ) : loadError ? (
          <div className="p-8 text-center text-rose-600 text-sm">{loadError}</div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            조건에 맞는 제출 기록이 없습니다.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">제출 일시</th>
                  <th className="px-4 py-3 whitespace-nowrap">학번</th>
                  <th className="px-4 py-3 whitespace-nowrap">이름</th>
                  <th className="px-4 py-3 whitespace-nowrap">단원</th>
                  <th className="px-4 py-3 whitespace-nowrap">학습 단계</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">풀이 문항</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">점수 (득점률)</th>
                  <th className="px-4 py-3 whitespace-nowrap text-center">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {r.submittedAt
                        ? new Date(r.submittedAt).toLocaleString('ko-KR', {
                            hour12: false,
                          })
                        : '-'}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-800 whitespace-nowrap">
                      {r.studentId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      {r.studentName}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {r.chapterTitle || r.chapterId}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                        {STAGE_LABELS[r.stage] || r.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 whitespace-nowrap">
                      {r.solvedCount}/{r.totalCount}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <span className="font-bold text-brand-700">
                        {r.earnedPoints}/{r.totalPoints}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-500">
                        ({r.scoreRate}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="기록 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
