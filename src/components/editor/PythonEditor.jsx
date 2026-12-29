import React, { useEffect, useState, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap } from '@codemirror/view';
import {
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  Terminal,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  runPythonCode,
  gradePythonCode,
  subscribePyodideStatus,
} from '../../services/pyodideService.js';

const STATUS_META = {
  idle: {
    label: '실행 시 자동 로드',
    className: 'bg-slate-100 text-slate-600',
  },
  loading: {
    label: 'Python 엔진 로딩 중...',
    className: 'bg-amber-50 text-amber-700',
  },
  ready: {
    label: 'Python 준비됨',
    className: 'bg-emerald-50 text-emerald-700',
  },
  error: {
    label: '엔진 로드 실패',
    className: 'bg-rose-50 text-rose-700',
  },
};

export default function PythonEditor({
  initialCode = '',
  value,
  onChange,
  testCases = [],
  functionName = 'solve',
  minHeight = '260px',
  readOnly = false,
  onGradeComplete,
  title = 'Python 코드 에디터',
}) {
  const isControlled = value !== undefined;
  const [internalCode, setInternalCode] = useState(initialCode);
  const code = isControlled ? value : internalCode;

  const [pyodideState, setPyodideState] = useState({ status: 'idle', error: null });
  const [isRunning, setIsRunning] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [gradeResult, setGradeResult] = useState(null);
  const [activeOutputTab, setActiveOutputTab] = useState('console'); // 'console' | 'tests'

  useEffect(() => {
    const unsubscribe = subscribePyodideStatus((status, error) => {
      setPyodideState({ status, error });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isControlled) {
      setInternalCode(initialCode);
    }
    setRunResult(null);
    setGradeResult(null);
  }, [initialCode, isControlled]);

  const handleCodeChange = useCallback(
    (nextValue) => {
      if (!isControlled) {
        setInternalCode(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange]
  );

  const handleReset = useCallback(() => {
    handleCodeChange(initialCode);
    setRunResult(null);
    setGradeResult(null);
  }, [handleCodeChange, initialCode]);

  const handleRun = useCallback(async () => {
    if (isRunning || isGrading) return;
    setIsRunning(true);
    setActiveOutputTab('console');
    try {
      const result = await runPythonCode(code);
      setRunResult(result);
    } catch (err) {
      setRunResult({
        success: false,
        stdout: '',
        stderr: '',
        error: err?.message || '코드 실행 중 오류가 발생했습니다.',
        executionTimeMs: 0,
      });
    } finally {
      setIsRunning(false);
    }
  }, [code, isRunning, isGrading]);

  const handleGrade = useCallback(async () => {
    if (!testCases.length || isRunning || isGrading) return;
    setIsGrading(true);
    setActiveOutputTab('tests');
    try {
      const result = await gradePythonCode(code, testCases, functionName);
      setGradeResult(result);
      onGradeComplete?.(result);
    } catch (err) {
      setGradeResult({
        allPassed: false,
        passedCount: 0,
        totalCount: testCases.length,
        results: [],
        fatalError: err?.message || '채점 중 오류가 발생했습니다.',
        totalTimeMs: 0,
      });
    } finally {
      setIsGrading(false);
    }
  }, [code, testCases, functionName, isRunning, isGrading, onGradeComplete]);

  const runShortcut = keymap.of([
    {
      key: 'Mod-Enter',
      run: () => {
        handleRun();
        return true;
      },
    },
  ]);

  const statusInfo = STATUS_META[pyodideState.status] || STATUS_META.idle;
  const busy = isRunning || isGrading;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-slate-800">{title}</span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}
          >
            {pyodideState.status === 'loading' && (
              <Loader2 className="w-3 h-3 animate-spin" />
            )}
            {statusInfo.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={handleReset}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/70 disabled:opacity-50 transition-colors"
              title="초기 코드로 되돌리기"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>초기화</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRun}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-white hover:bg-slate-900 disabled:opacity-50 transition-colors"
            title="실행 (Ctrl+Enter)"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isRunning ? '실행 중...' : '실행'}</span>
          </button>

          {testCases.length > 0 && (
            <button
              type="button"
              onClick={handleGrade}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
            >
              {isGrading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ClipboardCheck className="w-3.5 h-3.5" />
              )}
              <span>{isGrading ? '채점 중...' : '채점하기'}</span>
            </button>
          )}
        </div>
      </div>

      {/* CodeMirror Editor */}
      <CodeMirror
        value={code}
        minHeight={minHeight}
        theme={oneDark}
        extensions={[python(), runShortcut]}
        onChange={handleCodeChange}
        editable={!readOnly}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          autocompletion: true,
          indentOnInput: true,
          tabSize: 4,
        }}
      />

      {/* Output / Grading Panel */}
      {(runResult || gradeResult || pyodideState.status === 'error') && (
        <div className="border-t border-slate-200 bg-slate-900 text-slate-100">
          {/* Tabs */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveOutputTab('console')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  activeOutputTab === 'console'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>실행 결과</span>
              </button>

              {testCases.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveOutputTab('tests')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeOutputTab === 'tests'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>
                    테스트 케이스
                    {gradeResult
                      ? ` (${gradeResult.passedCount}/${gradeResult.totalCount})`
                      : ''}
                  </span>
                </button>
              )}
            </div>

            {activeOutputTab === 'console' && runResult && (
              <span className="text-[11px] text-slate-400">
                {runResult.executionTimeMs}ms
              </span>
            )}
            {activeOutputTab === 'tests' && gradeResult && (
              <span className="text-[11px] text-slate-400">
                {gradeResult.totalTimeMs}ms
              </span>
            )}
          </div>

          {/* Content */}
          <div className="p-4 text-xs font-mono max-h-80 overflow-y-auto">
            {pyodideState.status === 'error' && (
              <div className="flex items-start gap-2 text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{pyodideState.error}</span>
              </div>
            )}

            {activeOutputTab === 'console' && runResult && (
              <div className="space-y-2">
                {runResult.stdout && (
                  <pre className="whitespace-pre-wrap text-emerald-300">
                    {runResult.stdout}
                  </pre>
                )}
                {runResult.stderr && (
                  <pre className="whitespace-pre-wrap text-amber-300">
                    {runResult.stderr}
                  </pre>
                )}
                {runResult.error && (
                  <pre className="whitespace-pre-wrap text-rose-300">
                    {runResult.error}
                  </pre>
                )}
                {!runResult.stdout && !runResult.stderr && !runResult.error && (
                  <p className="text-slate-400">
                    (출력 결과 없음 - 실행이 정상적으로 완료되었습니다)
                  </p>
                )}
              </div>
            )}

            {activeOutputTab === 'tests' && gradeResult && (
              <div className="space-y-3 font-sans">
                {gradeResult.fatalError ? (
                  <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-xs">
                    {gradeResult.fatalError}
                  </div>
                ) : (
                  <>
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${
                        gradeResult.allPassed
                          ? 'bg-emerald-950/70 border border-emerald-700 text-emerald-300'
                          : 'bg-rose-950/70 border border-rose-700 text-rose-300'
                      }`}
                    >
                      {gradeResult.allPassed ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {gradeResult.allPassed
                          ? `모든 테스트 케이스 통과! (${gradeResult.passedCount}/${gradeResult.totalCount})`
                          : `일부 테스트 케이스 실패 (${gradeResult.passedCount}/${gradeResult.totalCount} 통과)`}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {gradeResult.results.map((tc) => (
                        <div
                          key={tc.index}
                          className={`rounded-lg border p-3 text-xs ${
                            tc.passed
                              ? 'border-emerald-800/70 bg-emerald-950/30'
                              : 'border-rose-800/70 bg-rose-950/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-slate-200">
                              테스트 #{tc.index}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                tc.passed ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {tc.passed ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  통과
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  실패
                                </>
                              )}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                            <div className="bg-slate-950/60 rounded p-2">
                              <div className="text-slate-400 font-sans mb-0.5">입력</div>
                              <div className="text-slate-200 break-all">{tc.input}</div>
                            </div>
                            <div className="bg-slate-950/60 rounded p-2">
                              <div className="text-slate-400 font-sans mb-0.5">기댓값</div>
                              <div className="text-emerald-300 break-all">
                                {tc.expectedOutput}
                              </div>
                            </div>
                            <div className="bg-slate-950/60 rounded p-2">
                              <div className="text-slate-400 font-sans mb-0.5">실제 출력</div>
                              <div
                                className={`break-all ${
                                  tc.passed ? 'text-emerald-300' : 'text-rose-300'
                                }`}
                              >
                                {tc.actualOutput || (tc.error ? '오류 발생' : '(없음)')}
                              </div>
                            </div>
                          </div>

                          {tc.error && (
                            <pre className="mt-2 p-2 rounded bg-slate-950/80 text-rose-300 font-mono text-[11px] whitespace-pre-wrap overflow-x-auto">
                              {tc.error}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
