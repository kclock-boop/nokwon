const suggestedQuestions = [
  '수요기업 준비자료는?',
  '배관 작업지시는 어떻게 추적하나요?',
  '오늘 합의할 사항은?',
  '수행일지는 어떻게 작성하나요?',
  '기업 요청사항 AS-IS / TO-BE를 어떻게 작성하나요?',
];

const secondMeeting = document.querySelector('.meeting-picker')?.dataset.meeting === '02';
const secondMeetingTopics = [
  {
    terms: /2\s*(차|회차)|현행\s*공정도|현장진단|후속조치/u,
    paragraphs: ['2차 회의는 대표 배관 품목 1건의 실제 공정 흐름과 생산·검사·출고 이력을 대조하고, 현행 공정도와 현장 확인 목록을 작성하는 일정입니다. 12월 30일 수요일 08:00~12:00은 확인이 필요한 후보 일정입니다.'],
    links: [['2차 현장진단 안건', 'meeting-02.html#agenda'], ['1회차 후속조치', 'meeting-02.html#carry-over'], ['대표 품목 공정 흐름', 'meeting-02.html#process-flow']],
  },
  {
    terms: /준비|제공|자료/u,
    paragraphs: ['대표 품목 1건의 도면, 공정경로·작업지시/LOT, 자재 불출·공정 실적, 주요 설비 기록, 검사·시험 성적서와 출고 이력을 준비합니다.'],
    links: [['2차 수요기업 준비자료', 'meeting-02.html#prep']],
  },
  {
    terms: /lot|로트|작업지시|추적|검사|품질|공정/u,
    paragraphs: ['대표 작업지시번호를 기준으로 자재 LOT, 절단·벤딩·조립·용접 기록, 검사성적서와 출고번호를 비교합니다. 제품별 생략·외주 및 재작업과 누락된 기록을 실제 흐름에 표시합니다.'],
    links: [['공정 흐름 진단', 'meeting-02.html#process-flow'], ['작업지시·LOT·검사 이력 대조', 'meeting-02.html#lot-trace']],
  },
  {
    terms: /시간|측정|3\s*(차|회차)|기준값|합의|오늘|일정|회의/u,
    paragraphs: ['2회차에서는 현행 공정도 및 기록 대조 결과를 정리하고, 3회차에 측정할 대표 품목·수량, 작업·대기·이동·재작업 구분과 측정 조건을 협의합니다.'],
    links: [['기준시간 측정 준비', 'meeting-02.html#baseline'], ['3차 추진계획 협의', 'meeting-02.html#decisions']],
  },
];

const meetingTopics = [
  {
    terms: /sop|표준\s*절차서|용접\s*작업\s*표준|개선\s*실행\s*계획서/u,
    paragraphs: ['용접 자동분석 결과를 바탕으로 작업표준절차서(SOP)와 개선 실행계획서 초안을 작성합니다. 승인 WPS·검사기준·담당·일정·목표는 기업 검토 입력란에 기록하고, 개선과제 ID별 전후 실적과 연계하여 PDF·TXT·CSV로 보관할 수 있습니다.'],
    links: [['용접작업 표준절차서(SOP)', 'proposal-analysis.html?v=weld-examples-01#weld-sop'], ['개선 실행계획서', 'proposal-analysis.html?v=weld-examples-01#weld-action-plan'], ['SOP·실행계획서 가상 작성 예시', 'weld-document-examples.html?v=1']],
  },
  {
    terms: /자료\s*수집|3\s*대.*(?:진단|체크리스트)|용접.*(?:체크리스트|현장\s*진단)|역량.*(?:체크리스트|현장\s*진단)|사업.*체크리스트/u,
    paragraphs: ['기업 요청사항 메뉴의 3대 제안 현장진단·자료수집에서 용접불량개선 16개, 인력역량분석 14개, 스마트공장사업 연계 13개 체크리스트를 확인할 수 있습니다. 분야별 2종 자료수집 양식에 현장 기록을 입력하고 CSV로 저장하거나 PDF로 인쇄합니다.'],
    links: [['전체 현장진단·자료수집', 'field-diagnosis.html?v=weld-examples-01'], ['용접불량개선', 'field-diagnosis.html?v=weld-examples-01#welding'], ['인력역량분석', 'field-diagnosis.html?v=weld-examples-01#workforce'], ['스마트공장사업 연계', 'field-diagnosis.html?v=weld-examples-01#factory']],
  },
  {
    terms: /3\s*대\s*제안|3\s*가지\s*제안|용접\s*불량.*(?:분석|원인|개선\s*효과)|인력\s*역량|숙련도\s*분석|스마트공장\s*사업\s*연계|파레토|시계열/u,
    paragraphs: ['녹원의 3대 개선 제안은 용접불량개선, 인력역량분석, 스마트공장사업 연계입니다. 용접불량은 기공·크랙·누설 등의 반복 유형과 작업·환경 조건별 불량률, 우선 검증과제 및 개선 전후 효과를 자동으로 분석하고, 인력역량은 직무별 숙련도와 목표 격차를 확인하며, 사업 연계는 기존 시스템·설비·품질데이터 및 공식 수준확인 등의 준비도를 검토합니다.'],
    links: [['용접 자동 원인분석·개선효과', 'proposal-analysis.html?v=weld-examples-01#weld-auto-analysis'], ['3대 개선 제안 분석자료', 'proposal-analysis.html?v=weld-examples-01'], ['용접불량 분석 작성 예시', 'proposal-analysis.html?v=weld-examples-01#defect-example'], ['용접불량 원인 검증표', 'proposal-analysis.html?v=weld-examples-01#cause-verification'], ['작업자별 역량평가 예시', 'proposal-analysis.html?v=weld-examples-01#skill-example'], ['사업 연계 개선방안', 'proposal-analysis.html?v=weld-examples-01#factory-example']],
  },
  {
    terms: /사업계획서|구축\s*계획서|사업비/u,
    paragraphs: ['녹원 2027년 스마트공장 구축 사업계획서(안)는 기존 로봇·자동 TIG 활용, 조립 지그, 용접·검사 데이터 연계와 품질 및 생산성 개선을 중심으로 작성되었습니다. 정부일반형 기준의 9개월 일정과 사업비 편성 가정을 확인할 수 있으며 기준값·목표율과 견적 예산을 수정하고 PDF로 출력할 수 있습니다. 신청유형과 실제 사업비는 기업·주관기관 확인 후 확정합니다.'],
    links: [['2027년 스마트공장 구축 사업계획서(안)', 'business-plan-2027.html'], ['용접부문 기업 요청사항', 'meeting-02.html#request-welding'], ['2027년 모집공고', '#smart-factory-2027']],
  },
  {
    terms: /as[\s-]?is|to[\s-]?be|기업\s*요청|요구사항|사업계획서|개선\s*목표|용접.*(?:예시|요청)|표면처리/u,
    paragraphs: ['기업 요청사항 비교표는 녹원 제조공정·보유설비와 회의 메모를 기반으로 11개 분야의 AS-IS, TO-BE, 요청사항 및 KPI 작성 예시를 제공합니다. 용접부문은 기존 로봇·자동 TIG 활용, 지그 개선, 기공·누설 품질, 이력관리, 생산성·인력 및 공급사 PoC를 세부 검토합니다. 빈 입력 항목에 예시를 불러오고 실제 확인 결과에 맞게 수정할 수 있습니다.'],
    links: [['기업 요청사항 AS-IS / TO-BE 비교표', 'meeting-02.html#requirements'], ['용접부문 상세 작성 예시', 'meeting-02.html#request-welding'], ['2027년 사업계획서 요청 검토', 'meeting-02.html#request-business'], ['공급사 후보 및 선정 평가', '#suppliers']],
  },
  {
    terms: /일지|증빙/u,
    paragraphs: ['1~12회차 수행일지에서 예정 주제와 산출물을 확인하고 실제 방문일·시간, 참석자, 수행내용, 확인 결과와 합의사항, 증빙 및 차기 계획을 입력할 수 있습니다. 작성 내용은 현재 브라우저에 자동 저장되며 선택 회차를 인쇄하거나 전체 기록을 CSV로 저장할 수 있습니다. 증빙과 서명 기준은 운영기관 안내를 확인합니다.'],
    links: [['1~12회차 수행일지 작성', '#journals'], ['수행일지와 증빙', '#records'], ['5~6회차 공급사 선정 자료', '#suppliers']],
  },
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
    terms: /합의|방문|일정|킥오프|회의/u,
    paragraphs: ['1차 착수회의는 2026년 12월 18일 금요일 13:00~17:00에 창원 사업장에서 진행할 예정입니다. 대표 배관 품목과 우선 개선 공정, 자료 담당자 및 기한, 2차 방문 범위와 일정을 협의합니다.'],
    links: [['오늘 합의할 사항', '#decisions'], ['2차 현장진단 회의', 'meeting-02.html#agenda']],
  },
];

function getChatReply(question, previousTopic) {
  const followup = /^(출처|자세히|정리|예시|다시)/u.test(question.trim());
  const terms = question.toLowerCase();
  const topics = /sop|표준\s*절차서|용접\s*작업\s*표준|개선\s*실행\s*계획서|자료\s*수집|체크리스트|일지|증빙|공급사|공급기업|후보사|업체선정|rfi|rfp|poc|as[\s-]?is|to[\s-]?be|기업\s*요청|요구사항|사업계획서|구축\s*계획서|사업비|개선\s*목표|용접.*(?:예시|요청|분석)|표면처리|3\s*대\s*제안|3\s*가지\s*제안|인력\s*역량|숙련도\s*분석|스마트공장\s*사업\s*연계|파레토|시계열/u.test(terms)
    ? meetingTopics
    : secondMeeting ? [...secondMeetingTopics, ...meetingTopics] : /2\s*(차|회차)/u.test(terms) ? [secondMeetingTopics[0], ...meetingTopics] : meetingTopics;
  const topic = (followup && previousTopic) || topics.find(({ terms }) => terms.test(question.toLowerCase()));
  if (topic) return { ...topic, topic };
  return {
    topic: previousTopic,
    paragraphs: ['수요기업 준비자료, 배관 작업지시 추적, 우선 진단 설비, 오늘 합의할 사항을 질문해 주세요.'],
    links: [['회의 안건 전체', '#agenda']],
  };
}
