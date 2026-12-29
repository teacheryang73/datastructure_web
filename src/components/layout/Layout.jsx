import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Code2,
  BookOpen,
  LayoutDashboard,
  Menu,
  X,
  Home,
  ChevronRight,
  Terminal,
} from 'lucide-react';
import { CURRICULUM_CHAPTERS } from '../../data/curriculum.js';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="메뉴 토글"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">
                PyStruct
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
                파이썬 자료구조 &amp; 알고리즘
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex items-center gap-2">
          <Link
            to="/playground"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Terminal className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">파이썬 실습실</span>
          </Link>
          <Link
            to="/teacher"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-brand-600" />
            <span className="hidden sm:inline">교사용 대시보드</span>
          </Link>
        </nav>
      </header>

      <div className="flex flex-1">
        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-16 z-20 h-[calc(100vh-4rem)] w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 flex-1 overflow-y-auto">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium mb-4 transition-colors ${
                location.pathname === '/'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>학습 홈</span>
            </Link>

            <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              학습 대단원
            </p>
            <ul className="space-y-1">
              {CURRICULUM_CHAPTERS.map((ch) => {
                const active = location.pathname === `/chapter/${ch.id}`;
                return (
                  <li key={ch.id}>
                    <Link
                      to={`/chapter/${ch.id}`}
                      onClick={() => setSidebarOpen(false)}
                      className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        active
                          ? 'bg-brand-50 text-brand-700 font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 shrink-0 rounded-md text-xs font-bold flex items-center justify-center ${
                            active
                              ? 'bg-brand-600 text-white'
                              : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                          }`}
                        >
                          {ch.number}
                        </span>
                        <span className="truncate">{ch.title}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-brand-600' : 'text-slate-300'
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="p-4 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span>브라우저 내 Pyodide 실행 환경</span>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
