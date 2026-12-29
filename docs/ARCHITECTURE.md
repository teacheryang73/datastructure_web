기술 아키텍처 설계서 (ARCHITECTURE.md)

1. 기술 스택

Frontend: React 18 + Vite + Tailwind CSS

Icons: lucide-react

Code Editor: @monaco-editor/react 또는 @uiw/react-codemirror (Python 구문 강조 지원)

Python Runtime: Pyodide (WebAssembly 기반, GitHub Pages 정적 환경에서 브라우저 내 파이썬 코드 실행 및 채점)

Hosting: GitHub Pages (GitHub Actions 자동 배포)

Database (평가 기록 전용): Firebase Firestore (무료 플랜으로 수백 명의 학생 평가 기록 저장 가능, 보안 규칙으로 학생은 본인 기록 쓰기만 허용, 교사는 전체 읽기)

2. 권장 폴더 구조

/
├── .github/workflows/deploy.yml   # GitHub Pages 자동 배포 스크립트
├── docs/                          # 기획/설계 md 문서 보관
│   ├── PROJECT_SPEC.md
│   ├── CURRICULUM.md
│   ├── PROBLEM_GUIDE.md
│   └── ARCHITECTURE.md
├── public/
├── src/
│   ├── components/
│   │   ├── layout/                # 헤더, 사이드바(단원 네비게이션)
│   │   ├── learning/              # 개념 뷰어, 시각화 컴포넌트
│   │   ├── quiz/                  # 문제 렌더러(객관식, 빈칸, 코딩), 힌트 패널
│   │   └── editor/                # Pyodide 파이썬 에디터 & 자동 채점기
│   ├── data/                      # 단원별 개념 및 문제 JSON 데이터
│   │   ├── ch1/
│   │   ├── ch2/
│   │   ├── ch3/
│   │   ├── ch4/
│   │   └── ch5/
│   ├── services/
│   │   ├── pyodideService.js      # Pyodide 로더 및 실행/채점 유틸
│   │   └── dbService.js           # Firebase 평가 결과 저장/조회 유틸
│   ├── App.jsx
│   └── main.jsx
└── vite.config.js                 # base: '/레포지토리명/' 설정 필수

3. GitHub Pages 배포 주의사항

vite.config.js에 반드시 base: '/<저장소-이름>/'를 설정해야 정적 리소스(CSS/JS/JSON) 경로가 깨지지 않습니다.

SPA 라우팅 오류 방지를 위해 React Router 사용 시 HashRouter를 사용합니다.
