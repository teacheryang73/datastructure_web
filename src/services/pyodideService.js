const PYODIDE_VERSION = '0.26.4';
const PYODIDE_CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const PYODIDE_SCRIPT_URL = `${PYODIDE_CDN_BASE}pyodide.js`;

let pyodideInstance = null;
let loadPromise = null;
let currentStatus = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
let lastError = null;
const statusListeners = new Set();

function notifyStatus() {
  statusListeners.forEach((listener) => {
    try {
      listener(currentStatus, lastError);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function getPyodideStatus() {
  return { status: currentStatus, error: lastError };
}

export function subscribePyodideStatus(listener) {
  statusListeners.add(listener);
  listener(currentStatus, lastError);
  return () => statusListeners.delete(listener);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Pyodide 스크립트를 불러오지 못했습니다.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('Pyodide 스크립트를 불러오지 못했습니다. 네트워크 연결을 확인하세요.'));
    document.head.appendChild(script);
  });
}

/**
 * Loads Pyodide once (singleton) and returns the initialized instance.
 */
export async function loadPyodideEngine() {
  if (pyodideInstance) return pyodideInstance;
  if (loadPromise) return loadPromise;

  currentStatus = 'loading';
  lastError = null;
  notifyStatus();

  loadPromise = (async () => {
    try {
      if (!window.loadPyodide) {
        await loadScript(PYODIDE_SCRIPT_URL);
      }

      const instance = await window.loadPyodide({
        indexURL: PYODIDE_CDN_BASE,
      });

      pyodideInstance = instance;
      currentStatus = 'ready';
      lastError = null;
      notifyStatus();
      return instance;
    } catch (err) {
      currentStatus = 'error';
      lastError = err?.message || 'Pyodide 초기화 중 오류가 발생했습니다.';
      loadPromise = null;
      notifyStatus();
      throw err;
    }
  })();

  return loadPromise;
}

/**
 * Executes arbitrary Python code and captures stdout/stderr.
 */
export async function runPythonCode(code) {
  const pyodide = await loadPyodideEngine();
  const startTime = performance.now();

  pyodide.globals.set('__user_code__', code);

  const runner = `
import io
import json
import sys
import traceback

__stdout_buf = io.StringIO()
__stderr_buf = io.StringIO()
__old_stdout = sys.stdout
__old_stderr = sys.stderr
__exec_ns = {"__name__": "__main__"}
__ok = True
__error_msg = ""

try:
    sys.stdout = __stdout_buf
    sys.stderr = __stderr_buf
    exec(compile(__user_code__, "<student_code>", "exec"), __exec_ns)
except Exception:
    __ok = False
    __error_msg = traceback.format_exc()
finally:
    sys.stdout = __old_stdout
    sys.stderr = __old_stderr

json.dumps({
    "success": __ok,
    "stdout": __stdout_buf.getvalue(),
    "stderr": __stderr_buf.getvalue(),
    "error": __error_msg,
}, ensure_ascii=False)
`;

  try {
    const rawResult = await pyodide.runPythonAsync(runner);
    const parsed = JSON.parse(rawResult);
    return {
      ...parsed,
      executionTimeMs: Math.round(performance.now() - startTime),
    };
  } finally {
    pyodide.globals.delete('__user_code__');
  }
}

/**
 * Automatically grades student Python code against an array of test cases:
 * testCases: [{ input: string, expectedOutput: string }]
 *
 * Strategy:
 * 1) If \`functionName\` (default: "solve") is defined in user code, calls it with parsed input.
 * 2) Otherwise runs the script as stdin/stdout using tc.input as simulated stdin.
 */
export async function gradePythonCode(code, testCases = [], functionName = 'solve') {
  const pyodide = await loadPyodideEngine();
  const startTime = performance.now();

  pyodide.globals.set('__user_code__', code);
  pyodide.globals.set('__test_cases_json__', JSON.stringify(testCases));
  pyodide.globals.set('__fn_name__', functionName);

  const grader = `
import ast
import inspect
import io
import json
import sys
import traceback

def __normalize(value):
    return str(value).strip().replace("\\r\\n", "\\n")

def __values_equal(actual_obj, actual_text, expected_text):
    norm_actual = __normalize(actual_text)
    norm_expected = __normalize(expected_text)
    if norm_actual == norm_expected:
        return True
    try:
        expected_obj = ast.literal_eval(norm_expected)
        if actual_obj == expected_obj:
            return True
    except Exception:
        pass
    return False

def __parse_input(raw_input):
    raw_input = str(raw_input).strip()
    try:
        return ast.literal_eval(raw_input)
    except Exception:
        return raw_input

def __format_output(val):
    if val is None:
        return "None"
    return repr(val) if isinstance(val, str) else str(val)

__test_cases = json.loads(__test_cases_json__)
__results = []

# First, check whether code compiles and defines the target function
__base_ns = {"__name__": "__main__"}
__compile_error = ""
__has_function = False

try:
    __old_out = sys.stdout
    __old_err = sys.stderr
    sys.stdout = io.StringIO()
    sys.stderr = io.StringIO()
    exec(compile(__user_code__, "<student_code>", "exec"), __base_ns)
    __has_function = callable(__base_ns.get(__fn_name__))
except Exception:
    __compile_error = traceback.format_exc()
finally:
    sys.stdout = __old_out
    sys.stderr = __old_err

if __compile_error:
    for __idx, __tc in enumerate(__test_cases):
        __results.append({
            "index": __idx + 1,
            "input": str(__tc.get("input", "")),
            "expectedOutput": str(__tc.get("expectedOutput", "")),
            "actualOutput": "",
            "stdout": "",
            "passed": False,
            "error": __compile_error,
        })
else:
    for __idx, __tc in enumerate(__test_cases):
        __raw_in = str(__tc.get("input", ""))
        __expected = str(__tc.get("expectedOutput", ""))
        __stdout_buf = io.StringIO()
        __old_out = sys.stdout
        __old_in = sys.stdin
        __actual_obj = None
        __actual_text = ""
        __passed = False
        __err = ""

        try:
            sys.stdout = __stdout_buf
            if __has_function:
                __ns = {"__name__": "__main__"}
                exec(compile(__user_code__, "<student_code>", "exec"), __ns)
                __fn = __ns[__fn_name__]
                __parsed_arg = __parse_input(__raw_in)

                __sig = inspect.signature(__fn)
                __positional_params = [
                    p for p in __sig.parameters.values()
                    if p.kind in (
                        inspect.Parameter.POSITIONAL_ONLY,
                        inspect.Parameter.POSITIONAL_OR_KEYWORD,
                    )
                ]
                __has_varargs = any(
                    p.kind == inspect.Parameter.VAR_POSITIONAL
                    for p in __sig.parameters.values()
                )

                if isinstance(__parsed_arg, tuple) and (len(__positional_params) > 1 or __has_varargs):
                    __actual_obj = __fn(*__parsed_arg)
                else:
                    __actual_obj = __fn(__parsed_arg)

                __actual_text = str(__actual_obj)
                if not __values_equal(__actual_obj, __actual_text, __expected):
                    __alt_text = __format_output(__actual_obj)
                    if __values_equal(__actual_obj, __alt_text, __expected):
                        __actual_text = __alt_text
                        __passed = True
                else:
                    __passed = True
            else:
                sys.stdin = io.StringIO(__raw_in)
                __ns = {"__name__": "__main__"}
                exec(compile(__user_code__, "<student_code>", "exec"), __ns)
                __actual_text = __stdout_buf.getvalue().strip()
                __passed = __values_equal(__actual_text, __actual_text, __expected)
        except Exception:
            __err = traceback.format_exc()
            __passed = False
        finally:
            sys.stdout = __old_out
            sys.stdin = __old_in

        __results.append({
            "index": __idx + 1,
            "input": __raw_in,
            "expectedOutput": __expected,
            "actualOutput": __actual_text,
            "stdout": __stdout_buf.getvalue(),
            "passed": __passed,
            "error": __err,
        })

__passed_count = sum(1 for r in __results if r["passed"])
json.dumps({
    "mode": "function" if __has_function else "stdio",
    "allPassed": len(__results) > 0 and __passed_count == len(__results),
    "passedCount": __passed_count,
    "totalCount": len(__results),
    "results": __results,
}, ensure_ascii=False)
`;

  try {
    const rawResult = await pyodide.runPythonAsync(grader);
    const parsed = JSON.parse(rawResult);
    return {
      ...parsed,
      totalTimeMs: Math.round(performance.now() - startTime),
    };
  } finally {
    pyodide.globals.delete('__user_code__');
    pyodide.globals.delete('__test_cases_json__');
    pyodide.globals.delete('__fn_name__');
  }
}
