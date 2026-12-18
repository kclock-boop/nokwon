// Illustrative consultation records. These are invented examples, not Nokwon measurements or employee evaluations.
const proposalExamples = {
  defects: [
    { date: '2026-12-21', product: 'EX-S01', lot: 'EX-L01', material: '강재', method: '수동 TIG', position: '소형 배관·예시 자세 A', equipment: 'EX-M01', operator: 'EX-W01', shift: '주간', wps: '예시-WPS-S', temperature: '20', humidity: '45', wind: '0.1', consumable: 'EX-C01', storage: '기준 준수', inspected: '100', rejects: '2', porosity: '1', crack: '0', leak: '1', other: '0' },
    { date: '2026-12-21', product: 'EX-S01', lot: 'EX-L02', material: '강재', method: '수동 TIG', position: '소형 배관·예시 자세 A', equipment: 'EX-M01', operator: 'EX-W01', shift: '주간', wps: '예시-WPS-S', temperature: '20', humidity: '72', wind: '0.8', consumable: 'EX-C01', storage: '추가 확인', inspected: '100', rejects: '8', porosity: '6', crack: '0', leak: '3', other: '0' },
    { date: '2026-12-22', product: 'EX-S01', lot: 'EX-L03', material: '강재', method: '수동 TIG', position: '소형 배관·예시 자세 A', equipment: 'EX-M01', operator: 'EX-W02', shift: '주간', wps: '예시-WPS-S', temperature: '21', humidity: '48', wind: '0.2', consumable: 'EX-C01', storage: '기준 준수', inspected: '100', rejects: '3', porosity: '2', crack: '1', leak: '1', other: '0' },
    { date: '2026-12-22', product: 'EX-S01', lot: 'EX-L04', material: '강재', method: '수동 TIG', position: '소형 배관·예시 자세 A', equipment: 'EX-M01', operator: 'EX-W02', shift: '주간', wps: '예시-WPS-S', temperature: '21', humidity: '74', wind: '0.9', consumable: 'EX-C01', storage: '개선 필요', inspected: '100', rejects: '9', porosity: '6', crack: '1', leak: '4', other: '0' },
    { date: '2026-12-23', product: 'EX-S02', lot: 'EX-L05', material: '강재', method: '로봇 TIG', position: '반복 배관·예시 자세 B', equipment: 'EX-R01', operator: 'EX-W03', shift: '주간', wps: '예시-WPS-R', temperature: '20', humidity: '50', wind: '0.1', consumable: 'EX-C02', storage: '기준 준수', inspected: '100', rejects: '2', porosity: '1', crack: '0', leak: '1', other: '0' },
    { date: '2026-12-23', product: 'EX-S02', lot: 'EX-L06', material: '강재', method: '로봇 TIG', position: '반복 배관·예시 자세 B', equipment: 'EX-R01', operator: 'EX-W03', shift: '주간', wps: '예시-WPS-R', temperature: '20', humidity: '70', wind: '0.2', consumable: 'EX-C02', storage: '기준 준수', inspected: '100', rejects: '3', porosity: '2', crack: '0', leak: '1', other: '0' },
    { date: '2026-12-24', product: 'EX-A03 시제품', lot: 'EX-L07', material: '알루미늄', method: '수동 TIG', position: '시제품·예시 자세 C', equipment: 'EX-M02', operator: 'EX-W04', shift: '주간', wps: '예시-WPS-A', temperature: '20', humidity: '50', wind: '0.1', consumable: 'EX-C03', storage: '기준 준수', inspected: '50', rejects: '4', porosity: '2', crack: '2', leak: '1', other: '0' },
    { date: '2026-12-24', product: 'EX-A03 시제품', lot: 'EX-L08', material: '알루미늄', method: '수동 TIG', position: '시제품·예시 자세 C', equipment: 'EX-M02', operator: 'EX-W04', shift: '주간', wps: '예시-WPS-A', temperature: '20', humidity: '70', wind: '0.2', consumable: 'EX-C03', storage: '추가 확인', inspected: '50', rejects: '5', porosity: '3', crack: '2', leak: '1', other: '0' },
  ].map(row => ({ ...row, memo: '[가상 예시] 실제 녹원 실적이 아닌 입력·계산 시연용 데이터' })),

  causes: [
    ['shield', '기공 · 보호가스 및 작업환경', '수동 TIG 동일 품목에서 높은 습도·풍속이 함께 기록된 조건의 불량이 증가했다는 가설. 가스 공급상태와 주변 기류, 누설·차폐 방해 여부를 함께 확인.', '작업일·시간, 실제 용접 위치의 온습도·풍속, 보호가스 공급 및 점검기록, 작업자·품번·설비·WPS·검사조건이 같은 집단의 불량률.', '현장 품질·설비 담당자와 가스 공급·차폐 상태 점검 및 규정에 맞는 작업환경 확인 절차를 표준화. 승인조건 내 동일 품목 재검증 후 효과 비교.'],
    ['consumables', '기공 · 모재 표면과 용접재료 보관', '소모재 보관 상태, 표면 오염·수분과 결함 발생의 동시 변화를 확인. 강재와 알루미늄은 분리해 원인·보관·준비 기준을 확인.', '모재 및 용접재료 LOT·재질·보관/불출 기록, 표면 준비 체크기록, 동일 재질·품번·검사 조건의 기공 건수.', '재질별 승인 표면 준비·소모재 보관/불출·식별 절차를 담당자가 확인하고 기록. 의심 LOT는 품질 담당자 판단 아래 추적·확인.'],
    ['crack', '크랙 · 소재·접합형상·용접 이력', '강재의 수소 관련 균열과 응고 균열 등은 발생 시점·위치·재질 조건이 다를 수 있으므로 크랙을 한 원인으로 단정할 수 없음.', '모재 성적서, 두께·접합형상, 크랙 위치·발견시각, 승인 WPS·실제 작업기록, 치구 고정·변형 및 필요시 자격 있는 검사 결과.', '크랙 품목을 구분하여 품질 담당자 및 자격을 갖춘 용접 전문가에게 원인 검토를 의뢰. 승인된 절차 변경·검증 계획 수립 후 동등 조건으로 재확인.'],
    ['fitup', '조립·가접 · 지그·포지션 편차', '굴곡 배관·플랜지의 정렬, 접합부 접근성 및 품목 전환에 따라 작업 편차·시간이 달라질 가능성 확인.', '대표 품번 도면·접합부 위치, 승인 맞춤 기준, 지그·가접 확인 기록, 작업 구분·용접 포인트·셋업시간과 결함 위치.', '대표 반복 품목의 승인 조립 기준과 지그 교체·인계 체크리스트를 먼저 정리. 기존 포지셔너 또는 반자동 보완은 실물 PoC·품질 승인으로 검증.'],
    ['procedure', '용접방법 · 작업자·설비 및 절차 준수', '생산량 증가 시 작업부담 및 수동·자동 적용 범위가 달라져 불량이나 대기가 늘어날 수 있다는 가설. 작업자 자체 원인으로 단정하지 않음.', '작업자 코드·승인범위, 교대, 품번·난이도, 수동/자동 방식, 설비·WPS 개정·실제 수집 가능한 조건·가동정보·재작업 기록.', '승인 작업범위 내 작업 분담, 지그·프로그램 변경 이력 및 표준 교육을 검토. 동일 품목·설비·검사 조건에서 작업·양품 및 불량률 개선 여부 비교.'],
    ['leak', '누설·재시험 · 검사결과 역추적', '누설은 검사 불합격 결과로, 기공·크랙·미접합 등과 함께 나타날 수 있으나 원인 자체와 동일하게 집계하지 않음.', '제품별 승인 시험 사양·검사방법, 누설 위치, 기공·크랙 위치, 용접 접합부 식별정보, 최초 검사·재작업·재시험 결과.', '시험성적서와 용접 접합부·작업지시 이력 연계. 품질 책임자의 승인 검사 기준 및 재작업·재시험 절차를 유지하고 최초 검사 기준으로 효과 비교.'],
    ['data', '데이터 수집 · 분모·유형 분류 오류', '생산수량·검사수량·용접 불합격 제품수·결함 발생 건수의 정의가 서로 다르면 개선율이 왜곡될 수 있음.', '기간, 최초 검사/재검 여부, 검사 대상 제품수·불합격 제품수, 결함코드·접합부 수, 누락·중복·외주 및 제품 구성 차이.', '제품 기준/접합부 기준을 분리해 집계 규칙을 통일하고 LOT·접합부 식별번호·검사기록 및 변경 이력을 표준화.'],
  ],

  roles: {
    manual: { label: '수동 TIG 용접', targets: { drawing: '3', material: '3', fitup: '3', manual: '3', robot: 'na', quality: '3', data: '3', improve: '2' } },
    fitup: { label: '배관 조립·가접', targets: { drawing: '3', material: '3', fitup: '3', manual: '2', robot: 'na', quality: '2', data: '3', improve: '2' } },
    robot: { label: '로봇·자동 TIG', targets: { drawing: '3', material: '3', fitup: '3', manual: '2', robot: '3', quality: '3', data: '3', improve: '2' } },
    quality: { label: '품질·검사', targets: { drawing: '3', material: '3', fitup: '2', manual: 'na', robot: 'na', quality: '3', data: '3', improve: '2' } },
    mentor: { label: '숙련 지도·지원', targets: { drawing: '4', material: '4', fitup: '4', manual: '4', robot: '3', quality: '4', data: '3', improve: '4' } },
  },
  workers: [
    { code: 'EX-W01', role: 'manual', scope: '[가상 예시] 강재 수동 TIG 승인범위 내 작업. 도면·용접·품질 확인 가능, 이력 입력 지도 필요.', drawing: '3', material: '3', fitup: '3', manual: '4', robot: 'na', quality: '3', data: '2', improve: '3', improvement: '현장 실적·용접이력 입력 교육 및 제품번호와 성적서 대조 실습.' },
    { code: 'EX-W02', role: 'fitup', scope: '[가상 예시] 배관 지그 세팅·조립·가접. 도면 개정·정렬 기준 및 이력 작성 보완 필요.', drawing: '2', material: '3', fitup: '2', manual: '2', robot: 'na', quality: '2', data: '2', improve: '2', improvement: '도면 개정 확인, 표준 조립 지그·정렬 기준, 작업지시별 기록 실습 후 재평가.' },
    { code: 'EX-W03', role: 'robot', scope: '[가상 예시] 로봇 TIG 반복 품목 작업. 품목 변경 및 검사 이력·불량 대응 보완 필요.', drawing: '3', material: '3', fitup: '2', manual: '2', robot: '3', quality: '2', data: '3', improve: '2', improvement: '대표 품목 지그교체·프로그램 확인, 결함 유형과 승인 검사결과 추적 실습.' },
    { code: 'EX-W04', role: 'quality', scope: '[가상 예시] 유공압·내시경·외관 검사 기록 담당. 검사는 수행하나 작업지시·LOT 연계 보완 필요.', drawing: '3', material: '3', fitup: '2', manual: 'na', robot: 'na', quality: '3', data: '2', improve: '2', improvement: '제품번호별 용접 작업 및 최초검사·부적합·재시험 기록 대조 실습.' },
    { code: 'EX-W05', role: 'mentor', scope: '[가상 예시] 숙련 용접 지도. 표준작업 교육 역량 보유, 로봇·데이터 운영 교육 필요.', drawing: '4', material: '4', fitup: '4', manual: '4', robot: '2', quality: '4', data: '2', improve: '4', improvement: '기존 로봇 TIG 운영·프로그램 변경관리 및 생산·품질 데이터 조회 교차교육.' },
  ],
  rubric: [
    ['도면·WPS', '도면·품번·절차서 구분에 도움 필요', '지도하 도면·개정번호와 승인 작업기준 확인', '작업 전 승인 기준·개정정보를 독립 확인', '타 작업자에게 기준 확인·변경관리 방법 지도'],
    ['자재·소모재', '모재·용접재료 식별에 도움 필요', '지도하 재질·LOT·보관기준 확인', '승인 재료와 LOT·보관/불출 이력을 독립 확인', '재질별 관리기준 교육 및 오류 방지 개선 제안'],
    ['조립·가접', '지그·조립 기준의 설명 및 지도 필요', '지도하 승인 지그·정렬·가접 기록 수행', '승인 범위 내 대표 품목의 세팅·조립·가접 독립 수행', '품종 전환·작업표준 개선 지도'],
    ['수동 TIG', '승인 작업범위 확인 및 기초 교육 필요', '승인 교육 범위 내 지도하 실습', '승인 품목·소재·자세에서 작업 및 품질 기준 충족 확인', '승인된 범위에서 시범·표준작업 교육 및 개선 지원'],
    ['로봇·자동 TIG', '기존 장비 조작·안전·프로그램 구분 교육 필요', '지도하 승인 프로그램·치구·설비 상태 확인', '승인 품목의 프로그램·치구 변경 및 이상 대응 독립 수행', '기존 장비 적용 품목 확대 검증·교육·변경관리 지원'],
    ['검사·불량', '검사 항목·판정 기준·기록 교육 필요', '지도하 검사결과와 불량 유형을 구분·기록', '승인 검사 기준에 따라 담당 작업범위 내 판정·부적합 조치', '검사기록 대조·결함 원인 검증 및 재발방지 교육'],
    ['실적·이력', '작업지시·품번·LOT 입력·조회 교육 필요', '지도하 작업·검사 결과를 기록', '제품번호별 실적·검사·재작업 기록을 독립 입력·조회', '데이터 누락·중복 점검 및 표준 입력 교육'],
    ['교육·개선', '작업표준과 개선활동 참여 교육 필요', '지도하 현장 애로·조치 기록 및 개선활동 참여', '문제 보고·표준 준수·개선 실천 및 재평가', '동료 지도·표준 개선안을 제안하고 승인 체계에 따라 검토'],
  ],
  notes: {
    defect: '【가상 분석 작성 예시】 EX-S01 강재 수동 TIG 동일 품목 집단에서 낮은 습도·풍속 조건 5/200개(2.5%), 높은 습도·풍속 및 보관 확인 필요 조건 17/200개(8.5%)로 차이가 관찰되었다. 습도·풍속·보관조건이 함께 변했으므로 원인 확정은 보류한다. 품질·설비 담당자가 소재 LOT, 보호가스 공급상태, 승인 WPS·작업 자세, 검사 기준과 환경 측정 위치·시간을 대조한다. 확인된 요인만 승인 조건 내 개선하고 동일 품목·검사 분모로 기공·누설 및 용접 불량률을 재측정한다.',
    workforce: '【가상 분석 작성 예시】 수동 용접 숙련자의 실적·이력 기록, 조립·가접 작업자의 도면 및 지그 기준, 로봇 TIG 작업자의 품목 전환과 검사이력, 품질 담당자의 제품번호 연계, 숙련 지도자의 로봇·데이터 활용 역량을 중심으로 교육을 편성한다. 익명 코드별 승인 작업범위와 실제 품질 확인 기록을 검토한 뒤 동일 기준의 재평가를 실시한다. 작업자 개인의 불량률만으로 기능을 판단하지 않고 재질·품목·접합부·설비·환경을 함께 비교한다.',
    smart: '【작성 예시·협의안】 1차 회의에서 언급된 중간2 수준은 공식 수준확인 자료와 실제 사용 기능으로 검증한다. 녹원은 배관 다품종·작업 자세 제약을 고려해 기존 로봇 TIG·자동 TIG의 활용, 맞춤 지그·반자동 보완 및 공정 데이터 연계를 우선 검토한다. 작업지시·품번·LOT·접합부 기준으로 용접조건·검사·부적합·재시험 데이터를 연계하고 승인된 개선 대안을 대표 품목에 시범 검증한다. 공급사 선정과 실제 2027년 사업 신청유형·지원이력·투자범위는 기업 및 주관기관 확인 후 사업계획서에 반영한다.',
    'action-defect': '【작성 예시·협의안】 품질·생산·설비 담당자와 최근 검사·재작업 이력, 품번·소재·작업자 코드·설비·온습도/풍속 자료를 확인한다. 기공·크랙·누설을 구분하여 우선 가설을 검증하고 차기 회차에 교차 비교표 및 승인 기준 내 개선·재측정 계획을 협의한다.',
    'action-workforce': '【작성 예시·협의안】 현장 직무별 평가대상과 승인 작업범위를 정리하고 도면·WPS·자재·지그·수동/자동 TIG·검사·데이터 및 교육 역량을 관찰한다. 역량격차에 따라 교육담당자·교육실습·재평가 일정을 정한다.',
    'action-smart': '【작성 예시·협의안】 기존 스마트공장 수준확인, 기존 프로그램·설비 인터페이스, 용접 품질데이터의 연계 범위를 확인한다. 요구사항을 RFI 및 공급사 평가 기준으로 전환하고 반자동 보완·품질 이력·업무 맞춤 프로그램의 PoC와 투자비 비교안을 사업계획서에 반영한다.',
  },
};
