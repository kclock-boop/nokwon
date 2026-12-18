const suggestedQuestions = [
  '수요기업 준비자료는?',
  '배관 작업지시는 어떻게 추적하나요?',
  '오늘 합의할 사항은?',
];

const meetingTopics = [
  {
    terms: /공급사|공급기업|후보사|업체선정|rfi|rfp|poc/u,
    paragraphs: ['5~6회차부터 생산·품질관리, 설비 데이터·예지보전, 배관 용접 자동화, AI 외관·치수 검사, 유공압·누설검사 자동화 분야의 공급사 후보를 조사하고 적격성을 검토합니다. 후보별 공개 자료와 100점 평가표에서 실제 제안·검증 자료를 비교합니다.'],
    links: [['국내 공급사 후보 및 선정 평가', '#suppliers'], ['5~6회차 수행계획', '#schedule']],
  },
  {
    terms: /준비|제공|자료/u,
    paragraphs: ['제품·공정·설비 목록과 대표 작업지시 1건의 공정 실적·검사 성적서를 준비합니다. 자료별 담당자, 열람 범위와 제공 기한은 1차 회의에서 정합니다.'],
    links: [['수요기업 준비사항', '#prep']],
  },
  {
    terms: /lot|로트|작업지시|추적|검사|품질/u,
    paragraphs: ['대표 배관 품목의 작업지시서와 절단·벤딩·용접 실적, 검사 성적서를 대조합니다. 동일한 작업지시번호 또는 LOT 번호로 기록을 연결할 수 있는지 확인합니다.'],
    links: [['현장순회 안건', '#diagnosis'], ['작업지시 추적 예시', '#cases']],
  },
  {
    terms: /설비|정비|벤딩|용접|자동화|정지/u,
    paragraphs: ['CNC 벤딩, 조립과 용접의 작업·대기 시간, 재작업 여부를 확인합니다. CNC 벤딩기와 로봇·자동용접기 중 우선 확인할 설비를 현장에서 정합니다.'],
    links: [['현장순회 안건', '#diagnosis']],
  },
  {
    terms: /회사|대표자|신미경|업종|설립|주소|홈페이지/u,
    paragraphs: ['㈜녹원은 신미경 대표가 이끄는 배관 조립·제관 기업입니다. 사업장은 경남 창원시 성산구 월림로 17-25 (신촌동)입니다.'],
    links: [['기업소개', '#company']],
  },
  {
    terms: /지원사업|협약|구축|2027/u,
    paragraphs: ['현재 쓰는 생산·품질·재고 시스템과 수기 기록 범위를 확인하고, 2027년 제조혁신·스마트화 과제의 우선순위를 협의합니다. 공고는 스마트공장 자료실에서 확인할 수 있습니다.'],
    links: [['스마트공장 자료실', '#library'], ['컨설팅 수행계획', '#schedule']],
  },
  {
    terms: /일지|증빙|결과/u,
    paragraphs: ['실제 수행 일시와 참석자, 현장 확인 내용, 합의 사항, 후속 조치를 수행일지에 기록합니다. 필요한 증빙과 서명 기준은 운영기관 안내를 확인합니다.'],
    links: [['수행일지와 증빙', '#records']],
  },
  {
    terms: /합의|방문|일정|킥오프|회의/u,
    paragraphs: ['1차 착수회의는 2026년 12월 18일 금요일 13:00~17:00에 창원 사업장에서 진행할 예정입니다. 대표 배관 품목과 우선 개선 공정, 자료 담당자 및 기한, 2차 방문 범위와 일정을 협의합니다.'],
    links: [['오늘 합의할 사항', '#decisions'], ['2차 현장진단 준비', '#next-visit']],
  },
];

function getChatReply(question, previousTopic) {
  const followup = /^(출처|자세히|정리|예시|다시)/u.test(question.trim());
  const topic = (followup && previousTopic) || meetingTopics.find(({ terms }) => terms.test(question.toLowerCase()));
  if (topic) return { ...topic, topic };
  return {
    topic: previousTopic,
    paragraphs: ['수요기업 준비자료, 배관 작업지시 추적, 우선 진단 설비, 오늘 합의할 사항을 질문해 주세요.'],
    links: [['회의 안건 전체', '#agenda']],
  };
}
