function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const STAGE_LABEL_MAP = {
  check: '기본 이해 점검',
  practice: '코딩 연습',
  summary: '종합문제 & 프로젝트',
};

/**
 * Exports evaluation records as a UTF-8 BOM CSV file (Excel Korean-safe).
 */
export function exportEvaluationsToCsv(records = [], filenamePrefix = 'pystruct_evaluations') {
  const headers = [
    '제출일시',
    '학번',
    '이름',
    '단원ID',
    '단원명',
    '학습단계',
    '풀이문항',
    '전체문항',
    '획득점수',
    '배점',
    '득점률(%)',
    '저장방식',
  ];

  const rows = records.map((r) => {
    const formattedDate = r.submittedAt
      ? new Date(r.submittedAt).toLocaleString('ko-KR', { hour12: false })
      : '';
    return [
      formattedDate,
      r.studentId,
      r.studentName,
      r.chapterId,
      r.chapterTitle,
      STAGE_LABEL_MAP[r.stage] || r.stage,
      r.solvedCount,
      r.totalCount,
      r.earnedPoints,
      r.totalPoints,
      r.scoreRate,
      r.storageMode === 'firestore' ? 'Firestore' : 'Local',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Add UTF-8 BOM (\uFEFF) so Excel opens Korean text without encoding issues
  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}_${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
