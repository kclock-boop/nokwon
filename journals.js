(() => {
  const root = document.querySelector('#journals');
  if (!root) return;

  const plan = [
    ['착수 회의와 진단 범위 합의', '대표 배관 품목·우선 공정, 담당자 및 자료 열람 범위 협의', '킥오프 회의록 · 자료 요청 목록', '#agenda', '2026. 12. 18. (금) 13:00~17:00 (예정)'],
    ['대표 배관 품목의 공정 흐름 확인', '자재 준비부터 절단·벤딩, 조립·용접, 검사·출고까지 공정과 작업지시 흐름 확인', '현행 공정도 · 현장 확인 목록', 'meeting-02.html#agenda', '2026. 12. 30. (수) 08:00~12:00 (회의 폴더 기준, 확인 필요)'],
    ['벤딩·조립·용접 기준시간 측정', '동일 품목의 작업·대기·이동·재작업 시간 및 측정 조건 확인', '공정별 시간 측정표 · 기준값 초안', '#diagnosis'],
    ['설비 가동·정지 및 정비 기록 진단', 'CNC 벤딩기, 로봇·자동용접기 등 우선 설비 정지·재가동·정비 기록 대조', '설비 현황표 · 정지·정비 기록 점검표', '#diagnosis'],
    ['생산·검사 기록 진단 및 공급사 선정 착수', '대표 작업지시·검사 이력 대조, 5개 분야 15개 공급사 후보 조사 및 RFI 준비', '이력 대조표 · 공급사 후보군 · RFI 초안', '#suppliers'],
    ['개선 대안 및 공급사 1차 적격 검토', '배관 제조 개선 대안, 공급사 구축사례·설비 연계·유지보수·현장지원 역량 검토', '개선 대안·적격 비교표 · 후보 미팅 계획', '#suppliers'],
    ['공통 식별번호와 제안요청 항목 설계', '작업지시·품번·LOT·검사 연결 기준과 기존 시스템 연계 범위 설정, RFP 작성', '기록 양식 초안 · 데이터 항목 대응표 · RFP', '#suppliers'],
    ['대표 품목 개선·공급사 시범 검토', '기업 승인 후 대표 품목에 개선안과 기록 양식 시범 적용, 후보사 제안·검증 범위 비교', '시범 적용 결과표 · 제안 비교표 · 보완 과제', '#suppliers'],
    ['개선 전후 효과 확인', '동일 조건의 작업·대기 시간, 재작업 건수, 검사 합격률 및 이력 연결률 비교', '전후 비교표 · 지표 목표치 협의안', '#purpose'],
    ['표준작업·품질·설비관리 정리', '작업·검사 기준, 기록 절차, 예외 처리 책임 및 설비 점검 항목 보완', '표준작업·기록 절차 초안 · 점검표', '#diagnosis'],
    ['단계별 구축 및 공급사 선정안 검토', '기술 적합성·시범검증·견적·운영지원 및 2027년 사업 연계 조건 비교', '구축 로드맵 · 공급사 선정(안) · 사업 검토표', '#suppliers'],
    ['최종 보고와 후속조치 합의', '측정 결과, 개선안 및 공급사 검토 결과 공유, 기업 내부 승인과 후속 추진계획 협의', '최종보고서 · 후속 실행과제 목록', '#schedule'],
  ].map(([title, task, output, link, plannedDate], index) => ({
    id: String(index + 1).padStart(2, '0'), title, task, output, link,
    plannedDate: plannedDate || '일정 미정',
  }));

  const prefix = 'nokwon:journal:01:';
  const form = root.querySelector('#journal-form');
  const fields = [...form.querySelectorAll('[data-journal-field]')];
  const required = ['date', 'start', 'end', 'consultants', 'participants', 'location', 'activities', 'findings', 'actions', 'evidence', 'next'];
  const evidenceChecks = ['photos', 'signature', 'deliverables'];
  const records = Object.fromEntries(plan.map(round => [round.id, {}]));
  const roundNav = root.querySelector('#journal-rounds');
  const example = root.querySelector('#journal-example');
  const exampleMarker = '[작성 예시]';
  let selected = plan[0];

  function storageUnavailable() {
    root.querySelector('#journal-storage').textContent = '브라우저 자동 저장을 사용할 수 없습니다. 페이지를 닫기 전에 CSV로 기록을 내려받아 보관하세요.';
  }

  function restore() {
    try {
      for (const round of plan) {
        const stored = JSON.parse(localStorage.getItem(prefix + round.id) || '{}');
        records[round.id] = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
      }
    } catch {
      storageUnavailable();
    }
  }

  function duration(record) {
    if (!record.start || !record.end) return null;
    const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    const elapsed = minutes(record.end) - minutes(record.start);
    return elapsed > 0 ? elapsed : null;
  }

  function durationText(record) {
    const elapsed = duration(record);
    if (elapsed === null) return record.start && record.end ? '종료시간 확인 필요' : '미기재';
    return Math.floor(elapsed / 60) + '시간 ' + String(elapsed % 60).padStart(2, '0') + '분';
  }

  function status(record) {
    if (required.some(key => String(record[key] || '').includes(exampleMarker))) return '예시 검토 중';
    if (required.every(key => String(record[key] || '').trim()) && duration(record) !== null) return '기록 입력 완료';
    if (Object.values(record).some(value => typeof value === 'string' ? value.trim() : value === true)) return '작성 중';
    return '미작성';
  }

  function update() {
    let completed = 0;
    for (const round of plan) {
      const record = records[round.id];
      const state = status(record);
      const entry = document.getElementById('journal-' + round.id);
      entry.querySelector('.journal-round-status').textContent = state + ' · 증빙 ' + evidenceChecks.filter(key => record[key] === true).length + '/3';
      entry.classList.toggle('is-complete', state === '기록 입력 완료');
      completed += Number(state === '기록 입력 완료');
    }
    const record = records[selected.id];
    root.querySelector('#journal-progress').textContent = '기록 입력 완료 ' + completed + '/12';
    root.querySelector('#journal-entry-status').textContent = status(record);
    root.querySelector('#journal-duration').textContent = durationText(record);
    const end = form.querySelector('[data-journal-field="end"]');
    end.setAttribute('aria-invalid', String(Boolean(record.start && record.end && duration(record) === null)));
  }

  function choose(round) {
    selected = round;
    for (const entry of roundNav.querySelectorAll('a')) {
      if (entry.id === 'journal-' + round.id) entry.setAttribute('aria-current', 'true');
      else entry.removeAttribute('aria-current');
    }
    root.querySelector('#journal-editor-title').textContent = Number(round.id) + '회차 · ' + round.title;
    root.querySelector('#journal-planned-date').textContent = round.plannedDate;
    root.querySelector('#journal-plan-task').textContent = round.task;
    root.querySelector('#journal-plan-output').textContent = round.output;
    example.hidden = round.id !== '01';
    const reference = root.querySelector('#journal-plan-link');
    reference.href = round.link;
    reference.textContent = round.link === 'meeting-02.html#agenda' ? '2차 현장진단 회의 안건 보기' : round.link === '#suppliers' ? '공급사 선정 검토 자료 보기' : round.link === '#diagnosis' ? '현장진단 체크리스트 보기' : '관련 회의자료 보기';
    for (const field of fields) {
      const value = records[round.id][field.dataset.journalField];
      if (field.type === 'checkbox') field.checked = value === true;
      else field.value = typeof value === 'string' ? value : '';
    }
    update();
  }

  for (const round of plan) {
    const link = document.createElement('a');
    link.id = 'journal-' + round.id;
    link.href = '#' + link.id;
    link.className = 'journal-round';
    const number = document.createElement('strong');
    number.textContent = round.id + '회차';
    const title = document.createElement('span');
    title.textContent = round.title;
    const state = document.createElement('small');
    state.className = 'journal-round-status';
    link.append(number, title, state);
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      choose(round);
      root.querySelector('.journal-editor').scrollIntoView({ block: 'start' });
      window.dispatchEvent(new Event('meeting-location-change'));
    });
    roundNav.append(link);
  }

  function chooseFromAddress() {
    const round = plan.find(item => location.hash === '#journal-' + item.id);
    if (round) choose(round);
  }

  form.addEventListener('submit', event => event.preventDefault());
  function saveRecord() {
    try {
      localStorage.setItem(prefix + selected.id, JSON.stringify(records[selected.id]));
    } catch {
      storageUnavailable();
    }
    update();
  }

  form.addEventListener('input', event => {
    const field = event.target;
    const key = field.dataset.journalField;
    if (!key) return;
    const record = records[selected.id];
    record[key] = field.type === 'checkbox' ? field.checked : field.value;
    saveRecord();
  });

  root.querySelector('#journal-load-example').addEventListener('click', () => {
    if (selected.id !== '01') return;
    const record = records[selected.id];
    let loaded = 0;
    for (const section of example.querySelectorAll('[data-journal-example]')) {
      const key = section.dataset.journalExample;
      if (String(record[key] || '').trim()) continue;
      const lines = [...section.querySelectorAll('li')].map((item, index) => (index + 1) + '. ' + item.textContent.trim());
      const value = exampleMarker + '\n' + lines.join('\n');
      const field = fields.find(item => item.dataset.journalField === key);
      field.value = value;
      record[key] = value;
      loaded++;
    }
    saveRecord();
    root.querySelector('#journal-example-status').textContent = loaded
      ? loaded + '개 빈 항목에 예시를 불러왔습니다. 실제 기록을 확인·수정한 뒤 [작성 예시] 표시를 삭제하세요.'
      : '이미 작성한 항목이 있어 내용을 그대로 유지했습니다.';
    form.scrollIntoView({ block: 'start' });
  });

  function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/u.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  const fieldLabels = ['실제 방문일', '시작시간', '종료시간', '참여 컨설턴트', '기업 참석자·담당자', '수행 장소', '주요 수행내용', '현장 확인 결과 및 개선 과제', '합의사항·담당자·기한', '실제 산출물·증빙자료 목록', '차기 일정 및 추진계획'];
  const evidenceLabels = ['방문 사진 확인', '서명·날인 확인', '산출물 정리 확인'];

  root.querySelector('#journal-export').addEventListener('click', () => {
    const rows = [['회차', '예정 주제', '예정 일정', '예정 산출물', '기록 상태', ...fieldLabels, '수행시간', ...evidenceLabels]];
    for (const round of plan) {
      const record = records[round.id];
      rows.push([round.id, round.title, round.plannedDate, round.output, status(record), ...required.map(key => record[key] || ''), durationText(record), ...evidenceChecks.map(key => record[key] === true ? '확인' : '미확인')]);
    }
    const content = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    link.download = '녹원_12회차_수행일지.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  root.querySelector('#journal-print').addEventListener('click', () => {
    const sheet = document.getElementById('journal-print-sheet');
    const record = records[selected.id];
    const title = document.createElement('h1');
    title.textContent = '㈜녹원 스마트공장 컨설팅 수행일지 · ' + Number(selected.id) + '회차';
    const subtitle = document.createElement('p');
    subtitle.textContent = '2026년 경남형 스마트공장 컨설팅지원사업 · ' + status(record);
    const table = document.createElement('dl');
    const rows = [['예정 주제', selected.title], ['예정 일정', selected.plannedDate], ['예정 산출물', selected.output], ...required.map((key, index) => [fieldLabels[index], record[key] || '미기재']), ['수행시간', durationText(record)], ...evidenceChecks.map((key, index) => [evidenceLabels[index], record[key] === true ? '확인' : '미확인'])];
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      row.append(term, detail);
      table.append(row);
    }
    const note = document.createElement('p');
    note.textContent = '컨설팅 내부 기록용 · 제출 시 운영기관 양식, 증빙 및 서명 기준 확인';
    sheet.replaceChildren(title, subtitle, table, note);
    document.body.classList.add('journal-print');
    window.print();
  });

  window.addEventListener('afterprint', () => document.body.classList.remove('journal-print'));
  restore();
  choose(selected);
  chooseFromAddress();
  window.addEventListener('hashchange', chooseFromAddress);
  window.addEventListener('meeting-location-change', chooseFromAddress);
  window.addEventListener('pageshow', () => { restore(); choose(selected); });
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix)) { restore(); choose(selected); }
  });
})();
