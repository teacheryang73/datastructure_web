import React, { useState } from 'react';
import { BookOpen, Play, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import PythonEditor from '../editor/PythonEditor.jsx';

export default function ConceptViewer({ concepts = [] }) {
  const [expandedEditors, setExpandedEditors] = useState({});

  const toggleEditor = (id) => {
    setExpandedEditors((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!concepts.length) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-slate-500 text-sm">
        이 단원의 개념 콘텐츠가 아직 준비되지 않았습니다. (Step 5에서 순차적으로 채워집니다)
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {concepts.map((concept, idx) => {
        const isEditorOpen = Boolean(expandedEditors[concept.id]);

        return (
          <section
            key={concept.id || idx}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                개념 {idx + 1}
              </span>
              {concept.standardId && (
                <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-mono">
                  {concept.standardId}
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-900">{concept.title}</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {concept.summary}
            </p>

            {/* Key points */}
            {Array.isArray(concept.keyPoints) && concept.keyPoints.length > 0 && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  <span>핵심 정리</span>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                  {concept.keyPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Runnable Python example */}
            {concept.exampleCode && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    예제 코드 (직접 수정하고 실행해 보세요)
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleEditor(concept.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isEditorOpen ? '에디터 접기' : '직접 실행해 보기'}</span>
                    {isEditorOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isEditorOpen ? (
                  <PythonEditor
                    title={concept.exampleTitle || '예제 실행기'}
                    initialCode={concept.exampleCode}
                    minHeight="160px"
                  />
                ) : (
                  <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-sm font-mono overflow-x-auto leading-relaxed">
                    <code>{concept.exampleCode}</code>
                  </pre>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
