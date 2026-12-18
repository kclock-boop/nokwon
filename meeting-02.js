(() => {
  const rows = document.getElementById('round-two-flow-rows');
  const stages = [
    ['material', '자재 준비', '소재 LOT, 불출수량, 품번과 작업지시 연결'],
    ['cutting', '절단', '작업지시·절단 길이, 실적수량과 스크랩'],
    ['bevelling', '면취', '면취 기준, 인계·재가공 기록'],
    ['hole', '홀 가공', '도면 위치·치수, 가공실적·검사 기록'],
    ['bending', '벤딩', 'CNC 프로그램·치구, 작업시간·형상 검사 및 불량'],
    ['welding', '조립·용접', '조립 지그·용접 조건, 작업실적 및 재작업'],
    ['painting', '도장', '도장 규격, 공정 실적·건조 대기·외관 검사'],
    ['pressure', '유공압 검사', '시험성적서, 제품 식별번호, 재시험 이력'],
    ['endoscope', '내시경 검사', '내부 판정·영상 기록, 부적합 및 재검 이력'],
    ['shipping', '최종검사·출고', '최종 판정, 포장·납품 수량과 출고번호 연결'],
  ];

  for (const [key, title, description] of stages) {
    const row = document.createElement('div');
    row.className = 'round-two-flow-row';
    const info = document.createElement('div');
    const heading = document.createElement('h4');
    heading.textContent = title;
    const guide = document.createElement('p');
    guide.textContent = description;
    info.append(heading, guide);
    const check = document.createElement('label');
    check.className = 'agenda-check-item round-two-check';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.diagnosisKey = key + '-checked';
    checkbox.autocomplete = 'off';
    const checkText = document.createElement('span');
    checkText.textContent = '확인';
    checkbox.setAttribute('aria-label', title + ' 이력 확인');
    check.append(checkbox, checkText);
    const label = document.createElement('label');
    label.className = 'diagnosis-field round-two-flow-note';
    const caption = document.createElement('span');
    caption.textContent = '실제 자료·이력·예외 사항';
    const memo = document.createElement('textarea');
    memo.rows = 2;
    memo.dataset.diagnosisKey = key + '-memo';
    memo.placeholder = '기록명, 식별번호, 누락·해당 없음 등';
    memo.autocomplete = 'off';
    const mirror = document.createElement('span');
    mirror.className = 'diagnosis-print-value';
    mirror.dataset.diagnosisPrint = '';
    label.append(caption, memo, mirror);
    row.append(info, check, label);
    rows.append(row);
  }

  const journalKey = 'nokwon:journal:01:01';
  const diagnosisPrefix = 'nokwon:field-diagnosis:01:';

  function renderFirstSession() {
    const state = document.getElementById('first-session-state');
    function show(id, value) {
      document.getElementById(id).textContent = value || '미기재 · 현장에서 확인';
    }
    try {
      const record = JSON.parse(localStorage.getItem(journalKey) || '{}') || {};
      const product = localStorage.getItem(diagnosisPrefix + 'product') || '';
      const workOrder = localStorage.getItem(diagnosisPrefix + 'work-order') || '';
      const memo = localStorage.getItem(diagnosisPrefix + 'overall-memo') || '';
      const text = key => typeof record[key] === 'string' ? record[key].trim() : '';
      const hasValues = [product, workOrder, memo, text('findings'), text('actions'), text('next')].some(Boolean);
      const hasExample = ['activities', 'findings', 'actions', 'evidence', 'next'].some(key => text(key).includes('[작성 예시]'));
      state.textContent = hasExample ? '1회차 저장 자료에 작성 예시가 포함되어 있습니다. 실제 결과를 확인한 뒤 참고하세요.' : hasValues ? '현재 브라우저의 1회차 입력 기록입니다. 실제 합의 여부를 재확인하세요.' : '아직 1회차 수행결과가 입력되지 않았습니다. 아래 항목을 2회차에 확인해 주세요.';
      show('first-session-product', [product, workOrder].filter(Boolean).join(' / '));
      show('first-session-findings', text('findings'));
      show('first-session-actions', text('actions'));
      show('first-session-next', [memo, text('next')].filter(Boolean).join('\n\n'));
    } catch {
      state.textContent = '브라우저에서 1회차 저장 자료를 읽을 수 없습니다. 수행일지를 별도로 확인하세요.';
      for (const id of ['first-session-product', 'first-session-findings', 'first-session-actions', 'first-session-next']) show(id, '');
    }
  }

  renderFirstSession();
  window.addEventListener('pageshow', renderFirstSession);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === journalKey || event.key.startsWith(diagnosisPrefix)) renderFirstSession();
  });
})();
