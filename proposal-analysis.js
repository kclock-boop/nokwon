(() => {
  const storageKey = 'nokwon:proposal-analysis:01';
  const defectFields = [
    ['date', '검사 일자', 'date'], ['product', '품목·품번', 'text'], ['lot', '작업지시·LOT', 'text'],
    ['material', '모재', 'select', ['강재', '알루미늄', '스테인리스', '기타', '미확인']],
    ['method', '용접방식', 'select', ['수동 TIG', '자동 TIG', '로봇 TIG', 'CO₂/MAG', '기타', '미확인']],
    ['equipment', '설비코드', 'text'], ['operator', '작업자 코드', 'text'], ['shift', '교대·시간대', 'text'],
    ['wps', 'WPS·프로그램 참조', 'text'], ['temperature', '온도(℃)', 'decimal'], ['humidity', '상대습도(%)', 'percent'],
    ['wind', '풍속(m/s)', 'nonnegative'], ['consumable', '용접재료 LOT', 'text'],
    ['storage', '소모재 보관 확인', 'select', ['기준 준수', '추가 확인', '개선 필요', '미확인']],
    ['inspected', '검사 대상 제품수', 'count'], ['rejects', '용접 불합격 제품수', 'count'],
    ['porosity', '기공 건수', 'count'], ['crack', '크랙 건수', 'count'], ['leak', '누설 건수', 'count'],
    ['other', '기타 결함 건수', 'count'], ['memo', '검사 기준·환경·원인 가설·증빙', 'textarea'],
  ];
  const defectTypes = [['porosity', '기공'], ['crack', '크랙'], ['leak', '누설'], ['other', '기타']];
  const skills = [['drawing', '도면·WPS'], ['material', '자재·소모재'], ['fitup', '조립·가접'], ['manual', '수동 TIG'], ['robot', '로봇·자동 TIG'], ['quality', '검사·불량'], ['data', '실적·이력'], ['improve', '교육·개선']];
  const skillOptions = { '': '미평가', na: '미해당', 1: '1', 2: '2', 3: '3', 4: '4' };
  const readiness = [
    ['level', '공식 스마트공장 수준·구축 이력', '최근 구축 사업 및 공식 수준확인 자료, 기존 지원이력·현 수준과 신청 가능 목표 수준'],
    ['application', '2027년 실제 신청유형 및 일정', '정부일반형·제조AI특화·상생형 AX 등 실제 접수 유형, 주관기관, 제출본과 변경 가능 범위'],
    ['systems', '기존 ERP·MES 및 데이터 연계', '현재 사용 기능·기존 공급사·인터페이스·품번/작업지시/LOT 기준정보·유지관리 조건'],
    ['defect', '용접·검사 데이터 및 품질 기준', '불량 유형·검사대상 분모·제품 식별번호·검사 기준, 실제 작업조건·결과 연결 가능 여부'],
    ['equipment', '기존 TIG 설비 활용 및 통신', '설비 모델·제어기·수집 신호·품목 적용범위, 지그·포지셔너 및 반자동/부분자동화 후보'],
    ['people', '작업역량·표준작업·교육', '자격·승인 작업범위·직무별 교육·표준 절차, 교차훈련 및 이력관리 요구사항'],
    ['supplier', '구축 범위 및 공급사 검증', '요구기능, 유사 구축실적·호환성, 대표 품목 시범용접·검사·납품 검수, 유지관리 계획'],
    ['budget', 'KPI 기준값·사업비 및 기업 승인', '실측 기준값·목표·기간, 사업 유형별 공고 요건·견적·기업부담 및 의사결정 자료'],
  ];
  const readinessOptions = { pending: '미확인', request: '자료 요청', verified: '근거 확인', agreed: '협의 완료' };
  const noteLabels = { defect: '용접불량 개선 분석 및 검증계획', workforce: '인력역량 분석 및 교육계획', 'action-defect': '용접불량 개선 추진과제', 'action-workforce': '인력역량 분석 추진과제', 'action-smart': '스마트공장사업 연계 추진과제' };
  const state = { defects: [{}], workers: [{}], targets: Object.fromEntries(skills.map(([key]) => [key, '3'])), readiness: {}, notes: {} };

  const byId = id => document.getElementById(id);
  const number = value => Number(value).toLocaleString('ko-KR', { maximumFractionDigits: 3 });
  const hasText = value => String(value ?? '').trim() !== '';
  const filled = record => Object.values(record).some(hasText);

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    if (Array.isArray(stored.defects)) state.defects = stored.defects;
    if (Array.isArray(stored.workers)) state.workers = stored.workers;
    if (stored.targets && typeof stored.targets === 'object') Object.assign(state.targets, stored.targets);
    if (stored.readiness && typeof stored.readiness === 'object') state.readiness = stored.readiness;
    if (stored.notes && typeof stored.notes === 'object') state.notes = stored.notes;
  } catch {
    byId('analysis-storage').textContent = '브라우저 저장 데이터를 읽을 수 없습니다. 입력자료는 CSV 또는 PDF로 보관하세요.';
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { byId('analysis-storage').textContent = '브라우저 자동 저장이 불가능합니다. 입력자료는 CSV 또는 PDF로 보관하세요.'; }
  }

  function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/u.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  function downloadCsv(name, rows) {
    const content = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    const input = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === '"' && quoted && input[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (!quoted && ch === ',') { row.push(field); field = ''; }
      else if (!quoted && (ch === '\n' || ch === '\r')) {
        if (ch === '\r' && input[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += ch;
    }
    if (quoted) throw new Error('CSV 따옴표 형식 확인이 필요합니다.');
    if (row.length || field !== '') { row.push(field); rows.push(row); }
    return rows;
  }

  function optionMarkup(options) {
    return options.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
  }

  function syncPrint(field, label) {
    const mirror = field.parentElement.querySelector('[data-analysis-print]');
    if (mirror) mirror.textContent = label ?? (field.value || '미기재');
  }

  function defectFieldMarkup([key, label, type, values]) {
    let input;
    if (type === 'select') input = `<select data-defect-field="${key}">${optionMarkup([['', '미기재'], ...values.map(value => [value, value])])}</select>`;
    else if (type === 'textarea') input = `<textarea rows="2" data-defect-field="${key}" placeholder="실제 확인 내용 및 자료명"></textarea>`;
    else {
      const numeric = ['count', 'decimal', 'percent', 'nonnegative'].includes(type);
      const attributes = numeric ? `type="number" step="${type === 'count' ? '1' : 'any'}" ${type === 'decimal' ? '' : 'min="0"'} ${type === 'percent' ? 'max="100"' : ''} inputmode="${type === 'count' ? 'numeric' : 'decimal'}"` : `type="${type}"`;
      input = `<input ${attributes} data-defect-field="${key}">`;
    }
    return `<label class="${type === 'textarea' ? 'analysis-wide' : ''}"><span>${label}</span>${input}<span class="analysis-print-value" data-analysis-print></span></label>`;
  }

  function renderDefectRecords() {
    const list = byId('defect-records');
    list.replaceChildren();
    for (const [index, record] of state.defects.entries()) {
      const article = document.createElement('details');
      article.className = 'defect-record';
      article.dataset.recordIndex = String(index);
      article.open = index === state.defects.length - 1;
      article.innerHTML = `<summary><strong data-defect-title>기록 ${index + 1}</strong><span data-defect-row-status>미입력</span></summary><div class="defect-record-body"><div class="defect-fields">${defectFields.map(defectFieldMarkup).join('')}</div><div class="analysis-controls"><button type="button" class="secondary-button" data-remove-defect>이 기록 삭제</button></div></div>`;
      for (const field of article.querySelectorAll('[data-defect-field]')) {
        field.value = record[field.dataset.defectField] ?? '';
        syncPrint(field);
      }
      list.append(article);
    }
    renderDefectResults();
  }

  function countValue(value) {
    if (!hasText(value)) return null;
    const n = Number(value);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }

  function validDefect(record) {
    const inspected = countValue(record.inspected), rejects = countValue(record.rejects);
    const validTypes = defectTypes.every(([key]) => !hasText(record[key]) || countValue(record[key]) !== null);
    if (inspected === null || inspected === 0 || rejects === null || rejects > inspected || !validTypes) return null;
    if (rejects === 0 && defectTypes.some(([key]) => Number(record[key]) > 0)) return null;
    return { ...record, inspected, rejects };
  }

  function rate(rejects, inspected) { return inspected ? rejects / inspected * 100 : 0; }

  function groupKey(record, factor) {
    if (factor === 'day' || factor === 'month') {
      const date = String(record.date || '');
      return /^\d{4}-\d{2}-\d{2}$/.test(date) ? (factor === 'month' ? date.slice(0, 7) : date) : '일자 미기재';
    }
    if (factor === 'humidity' || factor === 'wind') {
      const value = Number(record[factor]);
      if (!hasText(record[factor]) || !Number.isFinite(value) || value < 0 || (factor === 'humidity' && value > 100)) return '미측정';
      if (factor === 'humidity') {
        const start = Math.min(90, Math.floor(value / 10) * 10);
        return start === 90 ? '90~100%' : `${start}~<${start + 10}%`;
      }
      const start = Math.floor(value);
      return `${start}~<${start + 1} m/s`;
    }
    return String(record[factor] || '').trim() || '미기재';
  }

  function summarizeGroups(records, factor) {
    const groups = new Map();
    for (const record of records) {
      const label = groupKey(record, factor);
      const group = groups.get(label) || { label, inspected: 0, rejects: 0 };
      group.inspected += record.inspected;
      group.rejects += record.rejects;
      groups.set(label, group);
    }
    const result = [...groups.values()].map(group => ({ ...group, rate: rate(group.rejects, group.inspected) }));
    return (factor === 'day' || factor === 'month') ? result.sort((a, b) => a.label.localeCompare(b.label, 'ko')) : result.sort((a, b) => b.rate - a.rate);
  }

  function emptyMessage(root, text) {
    const p = document.createElement('p');
    p.className = 'analysis-empty';
    p.textContent = text;
    root.replaceChildren(p);
  }

  function renderBars(root, rows, emptyText) {
    if (!rows.length) { emptyMessage(root, emptyText); return; }
    const max = Math.max(...rows.map(row => row.value), 0.0001);
    root.replaceChildren();
    for (const row of rows) {
      const entry = document.createElement('div');
      entry.className = 'analysis-bar-row';
      const label = document.createElement('strong'); label.textContent = row.label;
      const track = document.createElement('div'); track.className = 'analysis-bar-track'; track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('div'); bar.style.width = `${row.value / max * 100}%`; track.append(bar);
      const details = document.createElement('span'); details.textContent = row.detail;
      entry.append(label, track, details); root.append(entry);
    }
  }

  function paretoRows(records) {
    const counts = defectTypes.map(([key, label]) => ({ label, value: records.reduce((sum, record) => sum + (countValue(record[key]) ?? 0), 0) })).sort((a, b) => b.value - a.value);
    const total = counts.reduce((sum, item) => sum + item.value, 0);
    let cumulative = 0;
    return total ? counts.map(item => {
      cumulative += item.value;
      return { ...item, share: rate(item.value, total), cumulative: rate(cumulative, total), detail: `${number(item.value)}건 · ${number(rate(item.value, total))}% · 누적 ${number(rate(cumulative, total))}%` };
    }) : [];
  }

  function renderDefectResults() {
    const valid = state.defects.map(validDefect).filter(Boolean);
    const entered = state.defects.filter(filled).length;
    const inspected = valid.reduce((sum, row) => sum + row.inspected, 0);
    const rejects = valid.reduce((sum, row) => sum + row.rejects, 0);
    byId('defect-inspected').textContent = valid.length ? number(inspected) + '개' : '미입력';
    byId('defect-rejects').textContent = valid.length ? number(rejects) + '개' : '미입력';
    byId('defect-rate').textContent = valid.length ? number(rate(rejects, inspected)) + '%' : '미입력';
    byId('defect-valid-count').textContent = `${valid.length}/${entered}건`;
    for (const [index, record] of state.defects.entries()) {
      const article = byId('defect-records').querySelector(`[data-record-index="${index}"]`);
      if (!article) continue;
      article.querySelector('[data-defect-title]').textContent = `기록 ${index + 1} · ${[record.date, record.product, record.lot].filter(hasText).join(' / ') || '새 데이터'}`;
      const result = validDefect(record);
      article.querySelector('[data-defect-row-status]').textContent = result ? number(rate(result.rejects, result.inspected)) + '%' : filled(record) ? '검사·불합격 수량 확인' : '미입력';
    }
    const classified = valid.filter(record => defectTypes.some(([key]) => hasText(record[key]))).length;
    const pareto = paretoRows(valid);
    renderBars(byId('defect-pareto'), pareto, `유형별 발생 건수 입력 후 표시됩니다. (분류 입력 ${classified}/${valid.length}건)`);
    if (pareto.length) {
      const p = document.createElement('p'); p.className = 'analysis-caption'; p.textContent = `유형별 건수를 입력한 집계행 ${classified}/${valid.length}건 기준`; byId('defect-pareto').append(p);
    }
    const grouped = summarizeGroups(valid, byId('defect-period').value);
    renderBars(byId('defect-trend'), grouped.map(group => ({ label: group.label, value: group.rate, detail: `${number(group.rate)}% (${number(group.rejects)}/${number(group.inspected)})` })), '검사 일자와 검사·불합격 제품수를 입력하세요.');
    const layers = summarizeGroups(valid, byId('defect-factor').value);
    const root = byId('defect-groups');
    if (!layers.length) { emptyMessage(root, '유효 데이터 입력 후 조건별 비교가 표시됩니다.'); return; }
    const table = document.createElement('table'); table.className = 'plan-table factor-table';
    table.innerHTML = '<thead><tr><th>비교 조건</th><th>검사 제품수</th><th>불합격 제품수</th><th>불량률</th></tr></thead>';
    const body = document.createElement('tbody');
    for (const group of layers) {
      const row = document.createElement('tr');
      for (const value of [group.label, number(group.inspected), number(group.rejects), number(group.rate) + '%']) {
        const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
      }
      body.append(row);
    }
    table.append(body);
    root.replaceChildren(table);
  }

  byId('defect-add').addEventListener('click', () => { state.defects.push({}); save(); renderDefectRecords(); });
  byId('defect-records').addEventListener('input', event => {
    const field = event.target; if (!field.dataset.defectField) return;
    const index = Number(field.closest('[data-record-index]').dataset.recordIndex);
    state.defects[index][field.dataset.defectField] = field.value;
    syncPrint(field); save(); renderDefectResults();
  });
  byId('defect-records').addEventListener('click', event => {
    const button = event.target.closest('[data-remove-defect]'); if (!button) return;
    state.defects.splice(Number(button.closest('[data-record-index]').dataset.recordIndex), 1);
    save(); renderDefectRecords();
  });
  for (const id of ['defect-period', 'defect-factor']) byId(id).addEventListener('change', renderDefectResults);
  const defectHeaders = defectFields.map(([, label]) => label);
  byId('defect-template').addEventListener('click', () => downloadCsv('녹원_용접불량_입력양식.csv', [defectHeaders]));
  byId('defect-export').addEventListener('click', () => downloadCsv('녹원_용접불량_입력자료.csv', [defectHeaders, ...state.defects.filter(filled).map(record => defectFields.map(([key]) => record[key] || ''))]));
  byId('defect-import').addEventListener('change', async event => {
    const input = event.target, file = input.files[0]; if (!file) return;
    try {
      const [header, ...rows] = parseCsv(await file.text());
      if (!header || !header.includes('검사 대상 제품수') || !header.includes('용접 불합격 제품수')) throw new Error('입력용 CSV 양식의 검사 대상 제품수 및 용접 불합격 제품수 열이 필요합니다.');
      const imported = rows.filter(row => row.some(hasText)).map(row => Object.fromEntries(defectFields.map(([key, label]) => [key, row[header.indexOf(label)] || ''])));
      state.defects = [...state.defects.filter(filled), ...imported];
      save(); renderDefectRecords(); byId('defect-status').textContent = `${imported.length}개 행 추가 완료. 유효 수량이 기재된 행만 분석됩니다.`;
    } catch (error) { byId('defect-status').textContent = String(error.message || error); }
    input.value = '';
  });
  byId('defect-summary-export').addEventListener('click', () => {
    const valid = state.defects.map(validDefect).filter(Boolean);
    const rows = [['분석', '구분', '검사 제품수', '불합격 제품수', '불량률(%)', '유형 건수', '유형 비중(%)', '누적 비중(%)']];
    for (const item of paretoRows(valid)) rows.push(['불량유형', item.label, '', '', '', item.value, item.share, item.cumulative]);
    for (const [name, factor] of [['시계열', byId('defect-period').value], ['층별분석', byId('defect-factor').value]]) {
      for (const group of summarizeGroups(valid, factor)) rows.push([name, group.label, group.inspected, group.rejects, group.rate, '', '', '']);
    }
    downloadCsv('녹원_용접불량_분석결과.csv', rows);
  });

  function skillSelect(key, target = false) {
    const options = target ? [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] : [['', '미평가'], ['na', '미해당'], ...[1, 2, 3, 4].map(level => [String(level), String(level)])];
    return `<select ${target ? 'data-skill-target' : 'data-skill-field'}="${key}" aria-label="${skills.find(s => s[0] === key)[1]} ${target ? '목표' : '평가'}">${optionMarkup(options)}</select><span class="analysis-print-value" data-analysis-print></span>`;
  }

  function renderSkillTable() {
    byId('skill-head').innerHTML = `<tr><th>작업자 코드</th><th>직무·승인범위 및 증빙</th>${skills.map(([, label]) => `<th>${label}</th>`).join('')}<th>교육 필요</th><th class="analysis-controls">관리</th></tr><tr class="target-row"><th colspan="2">직무별 목표수준(협의안)</th>${skills.map(([key]) => `<th>${skillSelect(key, true)}</th>`).join('')}<th colspan="2"></th></tr>`;
    for (const field of byId('skill-head').querySelectorAll('[data-skill-target]')) { field.value = state.targets[field.dataset.skillTarget] || '3'; syncPrint(field); }
    const body = byId('skill-rows'); body.replaceChildren();
    for (const [index, worker] of state.workers.entries()) {
      const row = document.createElement('tr'); row.dataset.workerIndex = String(index);
      row.innerHTML = `<td><input data-skill-field="code" aria-label="작업자 코드" placeholder="예: W01"><span class="analysis-print-value" data-analysis-print></span></td><td><textarea rows="2" data-skill-field="scope" aria-label="직무·승인범위 및 증빙" placeholder="직무·교육/자격·관찰 근거"></textarea><span class="analysis-print-value" data-analysis-print></span></td>${skills.map(([key]) => `<td>${skillSelect(key)}</td>`).join('')}<td data-worker-gap></td><td class="analysis-controls"><button class="secondary-button" type="button" data-remove-worker>삭제</button></td>`;
      for (const field of row.querySelectorAll('[data-skill-field]')) { field.value = worker[field.dataset.skillField] ?? ''; syncPrint(field, field.tagName === 'SELECT' ? skillOptions[field.value] : undefined); }
      body.append(row);
    }
    renderSkillSummary();
  }

  function assessed(value) { return ['1', '2', '3', '4'].includes(String(value)); }

  function renderSkillSummary() {
    const active = state.workers.filter(worker => hasText(worker.code));
    const occurrences = new Map();
    for (const worker of active) occurrences.set(worker.code.trim(), (occurrences.get(worker.code.trim()) || 0) + 1);
    const workers = active.filter(worker => occurrences.get(worker.code.trim()) === 1);
    let assessedCount = 0, gapCount = 0, trainingCount = 0;
    for (const [index, worker] of state.workers.entries()) {
      const row = byId('skill-rows').querySelector(`[data-worker-index="${index}"]`);
      for (const field of row.querySelectorAll('select')) field.className = assessed(field.value) ? 'skill-level-' + field.value : '';
      const gap = skills.filter(([key]) => assessed(worker[key]) && Number(worker[key]) < Number(state.targets[key] || 3)).length;
      const rated = skills.filter(([key]) => assessed(worker[key])).length;
      if (!hasText(worker.code)) row.querySelector('[data-worker-gap]').textContent = '코드 입력';
      else if (occurrences.get(worker.code.trim()) > 1) row.querySelector('[data-worker-gap]').textContent = '중복 코드';
      else {
        row.querySelector('[data-worker-gap]').textContent = rated ? `${gap}개` : '미평가';
        assessedCount += rated; gapCount += gap; trainingCount += Number(gap > 0);
      }
    }
    byId('skills-people').textContent = `${workers.length}명`;
    byId('skills-rated').textContent = `${assessedCount}개`;
    byId('skills-gaps').textContent = `${gapCount}개`;
    byId('skills-training').textContent = `${trainingCount}명`;
    const root = byId('skills-summary');
    if (!workers.length) { emptyMessage(root, '중복되지 않는 작업자 코드와 평가값을 입력하면 역량별 분석 결과가 표시됩니다.'); return; }
    const table = document.createElement('table'); table.className = 'plan-table factor-table';
    table.innerHTML = '<thead><tr><th>역량</th><th>목표수준</th><th>평가인원</th><th>평균 수준</th><th>목표 미달</th></tr></thead>';
    const body = document.createElement('tbody');
    for (const [key, label] of skills) {
      const levels = workers.filter(worker => assessed(worker[key])).map(worker => Number(worker[key]));
      const goal = Number(state.targets[key] || 3), row = document.createElement('tr');
      for (const value of [label, goal, levels.length, levels.length ? number(levels.reduce((a, b) => a + b, 0) / levels.length) : '미평가', levels.filter(level => level < goal).length + '명']) { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); }
      body.append(row);
    }
    table.append(body); root.replaceChildren(table);
  }

  byId('skill-add').addEventListener('click', () => { state.workers.push({}); save(); renderSkillTable(); });
  byId('skill-table').addEventListener('input', event => {
    const field = event.target;
    if (field.dataset.skillTarget) state.targets[field.dataset.skillTarget] = field.value;
    else if (field.dataset.skillField) state.workers[Number(field.closest('[data-worker-index]').dataset.workerIndex)][field.dataset.skillField] = field.value;
    else return;
    syncPrint(field, field.dataset.skillField && field.tagName === 'SELECT' ? skillOptions[field.value] : undefined); save(); renderSkillSummary();
  });
  byId('skill-rows').addEventListener('click', event => { const button = event.target.closest('[data-remove-worker]'); if (!button) return; state.workers.splice(Number(button.closest('[data-worker-index]').dataset.workerIndex), 1); save(); renderSkillTable(); });
  byId('skill-export').addEventListener('click', () => downloadCsv('녹원_인력역량_매트릭스.csv', [['작업자 코드', '직무·승인범위 및 증빙', ...skills.map(([, label]) => label)], ['목표수준', '', ...skills.map(([key]) => state.targets[key])], ...state.workers.filter(filled).map(worker => [worker.code || '', worker.scope || '', ...skills.map(([key]) => skillOptions[worker[key] || ''])]) ]));

  function renderReadiness() {
    const list = byId('readiness-list');
    for (const [id, title, guide] of readiness) {
      const record = state.readiness[id] || { status: 'pending', memo: '', owner: '' }; state.readiness[id] = record;
      const row = document.createElement('article'); row.className = 'readiness-row'; row.dataset.readinessId = id;
      row.innerHTML = `<div><h4>${title}</h4><p>${guide}</p></div><label><span>확인 상태</span><select data-readiness-field="status">${optionMarkup(Object.entries(readinessOptions))}</select><span class="analysis-print-value" data-analysis-print></span></label><label><span>확인 근거·미결사항</span><textarea rows="2" data-readiness-field="memo" placeholder="확인 자료명, 실제 현황 및 추가 검토"></textarea><span class="analysis-print-value" data-analysis-print></span></label><label><span>담당자·기한</span><input data-readiness-field="owner" placeholder="담당자 및 확인 일정"><span class="analysis-print-value" data-analysis-print></span></label>`;
      for (const field of row.querySelectorAll('[data-readiness-field]')) { field.value = record[field.dataset.readinessField] || (field.dataset.readinessField === 'status' ? 'pending' : ''); syncPrint(field, field.tagName === 'SELECT' ? readinessOptions[field.value] : undefined); }
      list.append(row);
    }
    updateReadiness();
  }

  function updateReadiness() {
    const done = readiness.filter(([id]) => ['verified', 'agreed'].includes(state.readiness[id].status) && hasText(state.readiness[id].memo)).length;
    byId('readiness-complete').textContent = `${done} / ${readiness.length}`;
    byId('readiness-pending').textContent = `${readiness.length - done}개`;
  }

  byId('readiness-list').addEventListener('input', event => {
    const field = event.target; if (!field.dataset.readinessField) return;
    const id = field.closest('[data-readiness-id]').dataset.readinessId;
    state.readiness[id][field.dataset.readinessField] = field.value;
    syncPrint(field, field.tagName === 'SELECT' ? readinessOptions[field.value] : undefined); save(); updateReadiness();
  });
  byId('readiness-export').addEventListener('click', () => downloadCsv('녹원_스마트공장사업_연계확인표.csv', [['검토항목', '확인자료', '상태', '근거 및 미결사항', '담당자·기한'], ...readiness.map(([id, title, guide]) => [title, guide, readinessOptions[state.readiness[id].status], state.readiness[id].memo, state.readiness[id].owner])]));

  for (const field of document.querySelectorAll('[data-analysis-note]')) {
    field.value = state.notes[field.dataset.analysisNote] || '';
    syncPrint(field);
    field.addEventListener('input', () => { state.notes[field.dataset.analysisNote] = field.value; syncPrint(field); save(); });
  }
  byId('actions-export').addEventListener('click', () => downloadCsv('녹원_3대제안_추진과제.csv', [['항목', '내용'], ...Object.entries(noteLabels).map(([key, label]) => [label, state.notes[key] || ''])]));

  let printState;
  byId('proposal-print').addEventListener('click', () => {
    const details = [...byId('defect-records').querySelectorAll('details')];
    printState = details.map(detail => ({ detail, open: detail.open }));
    details.forEach(detail => { detail.open = true; });
    window.print();
  });
  window.addEventListener('afterprint', () => { if (printState) printState.forEach(({ detail, open }) => { detail.open = open; }); printState = undefined; });

  renderDefectRecords();
  renderSkillTable();
  renderReadiness();
})();
