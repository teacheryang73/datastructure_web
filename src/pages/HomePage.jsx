import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, CheckCircle2, Lightbulb, ShieldCheck } from 'lucide-react';
import { CURRICULUM_CHAPTERS } from '../data/curriculum.js';

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-800 text-white p-6 sm:p-10 shadow-sm">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
            <Code2 className="w-3.5 h-3.5" />
            고등학교 정보 · 자료구조 실습 플랫폼
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            PyStruct와 함께하는 파이썬 자료구조 &amp; 알고리즘
          </h1>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            별도 설치나 로그인 없이 브라우저에서 파이썬 코드를 직접 실행하고,
            개념 이해부터 자동 채점 실습과 수행평가까지 한 번에 학습하세요.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">브라우저 자동 채점</p>
              <p className="text-xs text-indigo-100 mt-0.5">
                Pyodide 기반 테스트 케이스 즉시 채점
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">단계별 힌트 시스템</p>
              <p className="text-xs text-indigo-100 mt-0.5">
                최대 2단계 힌트 및 배점 자동 반영
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">간편 평가 기록 저장</p>
              <p className="text-xs text-indigo-100 mt-0.5">
                학번·이름·PIN 4자리로 평가 결과 제출
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">전체 학습 단원</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURRICULUM_CHAPTERS.map((ch) => (
            <Link
              key={ch.id}
              to={`/chapter/${ch.id}`}
              className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-brand-400 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-bold">
                    {ch.number}단원
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                  {ch.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {ch.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                개념 → 기본 점검 → 코딩 연습 → 종합문제
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
