(() => {
  const root = document.getElementById('requirements');
  if (!root) return;

  const topics = [
    ['business', '2027년 사업계획서·지원사업 연계', '기존 스마트공장 구축·수준확인 이력, 향후 사업 유형, 대상 공정, 자부담·투자 예산과 신청 일정을 어떻게 검토하고 있습니까?', '기업 요구를 반영한 현행·목표 공정, 구축 범위, 단계별 투자·일정, KPI와 공급사 비교를 포함해 사업계획서 작성 지원 범위를 정합니다.', '사업계획서 작성·협의 일정'],
    ['production', '생산계획·작업지시·실적 관리 (MES)', '품번·도면·작업지시가 어떤 방식으로 전달되며, 공정별 진척·양불·납기 실적은 어디에 기록합니까?', '작업지시별 공정 진행·생산량·불량·재작업 이력을 연결하고 현장·관리자가 진척 상태를 조회할 수 있도록 검토합니다.', '실적 취합시간, 납기 준수율, 실적 입력률'],
    ['material', '자재·LOT·재고·출고 추적', '소재 LOT 및 자재 불출에서 완제품 식별번호·최종 출고까지 어떻게 추적합니까? 재고 차이·분할·혼재 이력은 어떻게 처리합니까?', '공통 식별번호나 바코드로 소재·제품·공정·출고를 연계하고 품번과 LOT별 재고 및 이력 추적을 검토합니다.', 'LOT 추적시간, 재고 정확도, 이력 연결률'],
    ['machining', '절단·면취·홀 가공·CNC 벤딩', '품목 전환, 도면·프로그램 호출, 치구·공구 세팅과 반복 작업·대기·불량 원인은 무엇입니까?', '품번별 기준 작업·셋업과 CNC 프로그램 관리, 실적·시간 기록, 가능한 치구 또는 설비 연계를 검토합니다.', '셋업시간, 사이클타임, 재작업률'],
    ['welding', '배관 조립·용접 자동화', '조립 지그, 용접조건, 작업자 숙련도, 공정별 대기·재작업 및 품목 전환의 주요 애로는 무엇입니까?', '대표 품목의 표준 치구·조립 기준, 기존 로봇·자동용접기 활용과 TIG 등 자동화 적용 범위를 비교합니다.', '조립·용접 작업시간, 재작업률, 치구교체 시간'],
    ['painting', '도장·건조·공정 대기', '도장 규격·색상 전환·건조 시간·도장품 대기와 외관 불량을 어떻게 관리하고 있습니까?', '품번·도장 규격별 작업·건조 이력을 관리하고 병목·대기 및 외관 상태 기록을 개선할 수 있는지 검토합니다.', '도장·건조 대기시간, 외관 불량률'],
    ['equipment', '설비 가동·정지 및 정비', 'CNC 벤딩기, 가공기, 로봇·자동용접기에서 가동·정지·알람·정비 기록을 어떤 방법으로 수집합니까?', '우선 설비를 선정하여 실제 운전·정지시간 및 정지 사유를 수집하고 정비 이력·이상 전조 분석을 단계적으로 검토합니다.', '설비 가동률, 돌발 정지시간, 정비 대응시간'],
    ['vision', '외관·치수 검사 및 AI 비전', '벤딩 형상·치수, 용접부 외관, 조립 상태·도장 흠집을 어떤 기준과 방식으로 검사하고 기록합니까?', '승인 검사 기준에 맞춘 대표 결함·치수의 카메라·측정기 적용, 판정 일관성과 검사기록 연계를 검토합니다.', '검사시간, 판정 편차, 과검·미검출률'],
    ['leak', '유공압·누설 및 내시경 검사', '품목별 시험 기준과 결과, 검사성적서, 재시험 및 내부 검사 영상이 제품번호와 어떻게 연결됩니까?', '기존 승인 시험 조건과 적합한 검사장비·치구를 기준으로 검사치·성적서·재검 이력 자동 기록을 검토합니다.', '검사기록 작성시간, 재시험율, 이력 연결률'],
    ['systems', '기존 ERP·MES 및 데이터 연계', '기존 ERP·MES·엑셀·수기·설비 데이터의 역할, 중복 입력, 인터페이스 및 권한·관리 담당자는 누구입니까?', '공통 품번·작업지시·LOT·설비 기준정보를 정리하고 필요한 시스템·설비 데이터 연계 범위, 권한과 유지관리 방안을 검토합니다.', '중복 입력시간, 연계율, 데이터 누락률'],
    ['other', '기타 기업 요청사항', '위 분야 외 경영·현장 담당자가 해결하기를 원하는 문제와 필요한 컨설팅 산출물은 무엇입니까?', '기업이 제시한 목표 및 업무 범위, 검증 기준·담당자·기한을 협의합니다.', '기업과 협의'],
  ];

  const prefix = 'nokwon:company-requirements:01:';
  const list = root.querySelector('#requirements-list');
  const filter = root.querySelector('#requirements-filter');
  const statuses = { pending: '미확인', review: '추가 검토', confirmed: '기업 요청 확인', none: '해당 없음' };
  const priorities = { '': '미정', high: '상', medium: '중', low: '하' };
  const labels = {
    asIs: 'AS-IS 실제 현황 및 문제점', toBe: 'TO-BE 기업이 바라는 개선 상태', request: '실제 기업 요청사항',
    status: '확인 상태', priority: '개선 우선순위', metric: '확인 지표 / KPI', baseline: '현행 기준값', target: '목표값 / 완료 기준',
    owner: '기업·컨설턴트 담당자', deadline: '확인·후속 일정', evidence: '확인 근거 및 후속조치',
  };
  const keys = Object.keys(labels);
  const records = {};
  const cards = [];

  function options(values) {
    return Object.entries(values).map(([value, name]) => `<option value="${value}">${name}</option>`).join('');
  }

  for (const [id, title, question, direction, metric] of topics) {
    const card = document.createElement('details');
    card.className = 'requirement-card';
    card.id = 'request-' + id;
    card.open = id === 'business';
    card.innerHTML = `
      <summary><span class="requirement-name"><strong>${title}</strong><small class="requirement-metric">확인 지표 예시 · ${metric}</small></span><span class="requirement-state"></span><span class="requirement-priority"></span></summary>
      <div class="requirement-body">
        <div class="requirement-comparison">
          <section class="requirement-as-is"><h3>AS-IS <span>현행 상태</span></h3><p class="requirement-guide">${question}</p><label><span>${labels.asIs}</span><textarea rows="4" data-requirement-field="asIs" placeholder="실제로 확인한 업무 방식·문제·수치·현장 애로를 기록하세요."></textarea><span class="requirement-print-value" data-requirement-print></span></label></section>
          <section class="requirement-to-be"><h3>TO-BE <span>개선 목표</span></h3><p class="requirement-guide">${direction}</p><label><span>${labels.toBe}</span><textarea rows="4" data-requirement-field="toBe" placeholder="기업이 희망하는 업무·공정의 목표 상태와 범위를 기록하세요."></textarea><span class="requirement-print-value" data-requirement-print></span></label></section>
        </div>
        <label class="requirement-request"><span>${labels.request}</span><textarea rows="3" data-requirement-field="request" placeholder="기업 담당자가 요청한 사항, 필요한 기능 또는 컨설팅 산출물을 기록하세요."></textarea><span class="requirement-print-value" data-requirement-print></span></label>
        <div class="requirement-fields">
          <label><span>${labels.status}</span><select data-requirement-field="status">${options(statuses)}</select><span class="requirement-print-value" data-requirement-print></span></label>
          <label><span>${labels.priority}</span><select data-requirement-field="priority">${options(priorities)}</select><span class="requirement-print-value" data-requirement-print></span></label>
          <label class="requirement-metric-field"><span>${labels.metric}</span><input type="text" data-requirement-field="metric" placeholder="예: ${metric}"><span class="requirement-print-value" data-requirement-print></span></label>
          <label><span>${labels.baseline}</span><input type="text" data-requirement-field="baseline" placeholder="측정값·단위·측정 조건"><span class="requirement-print-value" data-requirement-print></span></label>
          <label><span>${labels.target}</span><input type="text" data-requirement-field="target" placeholder="합의한 목표값 또는 완료 기준"><span class="requirement-print-value" data-requirement-print></span></label>
          <label><span>${labels.owner}</span><input type="text" data-requirement-field="owner" placeholder="성명 또는 담당부서"><span class="requirement-print-value" data-requirement-print></span></label>
          <label><span>${labels.deadline}</span><input type="text" data-requirement-field="deadline" placeholder="예정 회차 또는 일자"><span class="requirement-print-value" data-requirement-print></span></label>
          <label class="requirement-wide"><span>${labels.evidence}</span><textarea rows="2" data-requirement-field="evidence" placeholder="회사의 요청 근거, 증빙 자료, 추가 검토사항 및 후속 업무를 기록하세요."></textarea><span class="requirement-print-value" data-requirement-print></span></label>
        </div>
      </div>`;
    const fields = [...card.querySelectorAll('[data-requirement-field]')];
    cards.push({ id, title, question, direction, metric, card, fields });
    list.append(card);
  }

  function defaults(id) {
    return id === 'business'
      ? { status: 'review', priority: '', request: '사업계획서 작성 지원(회의 메모 기준, 세부 요구사항·일정 확인 필요)' }
      : { status: 'pending', priority: '' };
  }

  function storageFailed() {
    root.querySelector('#requirements-storage').textContent = '브라우저 자동 저장이 불가능합니다. 페이지를 닫기 전에 CSV로 저장하세요.';
  }

  function restore() {
    for (const { id, fields } of cards) {
      let record = records[id] || defaults(id);
      try {
        const stored = JSON.parse(localStorage.getItem(prefix + id) || 'null');
        if (stored && typeof stored === 'object' && !Array.isArray(stored)) record = { ...defaults(id), ...stored };
        else record = defaults(id);
      } catch {
        storageFailed();
      }
      if (!(record.status in statuses)) record.status = 'pending';
      if (!(record.priority in priorities)) record.priority = '';
      records[id] = record;
      for (const field of fields) field.value = typeof record[field.dataset.requirementField] === 'string' ? record[field.dataset.requirementField] : '';
    }
    update();
  }

  function displayValue(key, value) {
    if (key === 'status') return statuses[value] || statuses.pending;
    if (key === 'priority') return priorities[value] || priorities[''];
    return value || '미기재';
  }

  function update() {
    let confirmed = 0;
    let high = 0;
    let visible = 0;
    for (const { id, card, fields } of cards) {
      const record = records[id];
      const hasRequest = record.status === 'confirmed' && Boolean(String(record.request || '').trim());
      confirmed += Number(hasRequest);
      high += Number(hasRequest && record.priority === 'high');
      card.querySelector('.requirement-state').textContent = record.status === 'confirmed' && !hasRequest ? '요청 내용 미기재' : displayValue('status', record.status);
      card.querySelector('.requirement-state').dataset.state = record.status;
      card.querySelector('.requirement-priority').textContent = '우선순위 ' + displayValue('priority', record.priority);
      card.hidden = filter.value !== 'all' && record.status !== filter.value;
      visible += Number(!card.hidden);
      for (const field of fields) field.parentElement.querySelector('[data-requirement-print]').textContent = displayValue(field.dataset.requirementField, field.value);
    }
    root.querySelector('#requirements-progress').textContent = `기업 요청 확인 ${confirmed}/${cards.length} · 우선순위 상 ${high}`;
    root.querySelector('#requirements-empty').hidden = visible > 0;
  }

  list.addEventListener('input', event => {
    const field = event.target;
    const key = field.dataset.requirementField;
    if (!key) return;
    const card = field.closest('.requirement-card');
    const id = card.id.slice('request-'.length);
    records[id][key] = field.value;
    try {
      localStorage.setItem(prefix + id, JSON.stringify(records[id]));
    } catch {
      storageFailed();
    }
    update();
  });
  filter.addEventListener('change', update);
  root.querySelector('#requirements-expand').addEventListener('click', event => {
    const visible = cards.filter(({ card }) => !card.hidden);
    const open = visible.some(({ card }) => !card.open);
    visible.forEach(({ card }) => { card.open = open; });
    event.currentTarget.textContent = open ? '모두 접기' : '모두 펼치기';
  });

  function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/u.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  root.querySelector('#requirements-export').addEventListener('click', () => {
    const rows = [['분야', ...keys.map(key => labels[key]), 'AS-IS 확인 질문(참고)', 'TO-BE 개선 검토 방향(참고)', '지표 예시']];
    for (const { id, title, question, direction, metric } of cards) {
      const record = records[id];
      rows.push([title, ...keys.map(key => key === 'status' || key === 'priority' ? displayValue(key, record[key]) : record[key] || ''), question, direction, metric]);
    }
    const content = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    link.download = '녹원_AS-IS_TO-BE_기업요청사항.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  let printState;
  root.querySelector('#requirements-print').addEventListener('click', () => {
    printState = cards.map(({ card }) => ({ open: card.open, hidden: card.hidden }));
    cards.forEach(({ card }) => { card.open = true; card.hidden = false; });
    document.body.classList.add('requirements-print');
    window.print();
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    cards.forEach(({ card }, index) => {
      card.open = printState[index].open;
      card.hidden = printState[index].hidden;
    });
    document.body.classList.remove('requirements-print');
    printState = undefined;
  });

  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix)) restore();
  });
})();
