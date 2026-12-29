import React from 'react';
import { Terminal } from 'lucide-react';
import PythonEditor from '../components/editor/PythonEditor.jsx';

const SAMPLE_STARTER_CODE = `def solve(arr):
    # 리스트 arr을 오름차순으로 정렬하여 반환하는 함수를 작성하세요.
    # 예: sorted(arr) 또는 직접 정렬 알고리즘 구현
    return sorted(arr)

# 아래 print 문으로 자유롭게 테스트할 수 있습니다.
print(solve([3, 1, 4, 1, 5]))
`;

const SAMPLE_TEST_CASES = [
  { input: '[3, 1, 4, 1, 5]', expectedOutput: '[1, 1, 3, 4, 5]' },
  { input: '[10, 2, 8]', expectedOutput: '[2, 8, 10]' },
  { input: '[-5, 0, 5, -2]', expectedOutput: '[-5, -2, 0, 5]' },
];

export default function PlaygroundPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
          <Terminal className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Pyodide 파이썬 실습 샌드박스
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            브라우저 내에서 서버 없이 파이썬 코드를 실행하고 테스트 케이스로 자동 채점할 수 있습니다.
            처음 실행 시 Pyodide 런타임(약 10~15MB)을 한 번만 다운로드합니다.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-semibold">
            예제 문제
          </span>
          <h2 className="text-base font-bold text-slate-900">
            리스트 오름차순 정렬하기 (<code className="text-brand-600">solve(arr)</code>)
          </h2>
        </div>
        <p className="text-sm text-slate-600">
          정수 리스트 <code>arr</code>을 입력받아 오름차순으로 정렬된 새 리스트를 반환하는{' '}
          <code>solve(arr)</code> 함수를 작성하고 <strong>채점하기</strong>를 눌러보세요.
          단축키 <code>Ctrl+Enter</code>로 코드를 즉시 실행할 수 있습니다.
        </p>

        <PythonEditor
          title="실습 에디터 (Pyodide 자동 채점)"
          initialCode={SAMPLE_STARTER_CODE}
          testCases={SAMPLE_TEST_CASES}
          functionName="solve"
          minHeight="240px"
        />
      </div>
    </div>
  );
}
