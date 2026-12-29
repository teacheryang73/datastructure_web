문제 데이터 스키마 가이드 (PROBLEM_GUIDE.md)

Antigravity에서 각 단원의 문제 JSON 파일을 생성할 때는 반드시 아래의 스키마를 준수해야 합니다.

JSON 데이터 구조 예시

{
  "id": "ch2-4-q01",
  "standardId": "ch2-4",
  "stage": "practice", 
  "type": "code_blank",
  "difficulty": "medium",
  "points": 10,
  "question": "리스트를 이용해 스택의 pop 연산을 구현하려고 합니다. 빈칸 (A)에 들어갈 알맞은 코드는?",
  "codeTemplate": "class Stack:\n    def __init__(self):\n        self.items = []\n    def pop(self):\n        if len(self.items) == 0:\n            return None\n        return self.items.(A)",
  "options": ["pop()", "pop(0)", "remove()", "delete()", "clear()"],
  "answer": "pop()",
  "hints": [
    "스택은 후입선출(LIFO) 구조이므로 가장 마지막에 들어온 원소를 꺼내야 합니다.",
    "파이썬 리스트에서 인자 없이 호출하면 마지막 요소를 반환하고 삭제하는 메서드를 떠올려 보세요."
  ],
  "explanation": "리스트의 `pop()` 메서드는 기본값으로 마지막 인덱스(-1)의 요소를 제거하고 반환하므로 스택의 pop 연산에 적합합니다."
}


코딩 문제(coding_full) 추가 필드

코딩 문제는 자동 채점을 위해 testCases 필드를 포함해야 합니다.

{
  "type": "coding_full",
  "starterCode": "def solve(arr):\n    # 10~20라인 내외로 문제를 해결하는 코드를 작성하세요.\n    pass\n",
  "testCases": [
    { "input": "[3, 1, 4, 1, 5]", "expectedOutput": "[1, 1, 3, 4, 5]" },
    { "input": "[10, 2, 8]", "expectedOutput": "[2, 8, 10]" }
  ],
  "hints": [
    "첫 번째 힌트 (알고리즘 접근법)",
    "두 번째 힌트 (사용할 파이썬 문법 또는 의사코드)"
  ]
}

필드 설명

stage: "check" (기본 이해 점검) | "practice" (코딩 연습, 소챕터당 10문제) | "summary" (단원 종합문제/프로젝트)

type: "multiple_choice" | "code_blank" | "code_meaning" | "coding_full"

hints: 배열 길이는 0(쉬운 문제), 1, 또는 최대 2.