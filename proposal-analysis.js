(() => {
  const storageKey = 'nokwon:proposal-analysis:01';
  const defectFields = [
    ['date', '검사 일자', 'date'], ['product', '품목·품번', 'text'], ['lot', '작업지시·LOT', 'text'],
    ['material', '모재', 'select', ['강재', '알루미늄', '스테인리스', '기타', '미확인']],
    ['method', '용접방식', 'select', ['수동 TIG', '자동 TIG', '로봇 TIG', 'CO₂/MAG', '기타', '미확인']],
    ['position', '작업 구분·용접 자세', 'text'],
    ['equipment', '설비코드', 'text'], ['operator', '작업자 코드', 'text'], ['shift', '교대·시간대', 'text'],
    ['wps', 'WPS·프로그램 참조', 'text'], ['temperature', '온도(℃)', 'decimal'], ['humidity', '상대습도(%)', 'percent'],
    ['wind', '풍속(m/s)', 'nonnegative'], ['consumable', '용접재료 LOT', 'text'],
    ['storage', '소모재 보관 확인', 'select', ['기준 준수', '추가 확인', '개선 필요', '미확인']],
    ['inspectionBasis', '검사 기준·집계 구분', 'text'],
    ['deliveryBundle', '납품 묶음·출고 식별번호', 'text'],
    ['pointClass', '용접 포인트 구분', 'select', ['소형 1포인트(기업 기준 확인)','대형 4포인트(기업 기준 확인)','기타','미확인']],
    ['productionPoints', '생산 포인트 합계(기업 기준)', 'count'], ['jointInspected', '실제 검사 접합부 수', 'count'], ['jointRejects', '불합격 접합부 수', 'count'],
    ['inspected', '검사 대상 제품수', 'count'], ['rejects', '용접 불합격 제품수', 'count'],
    ['porosity', '기공 건수', 'count'], ['crack', '크랙 건수', 'count'], ['leak', '누설 건수', 'count'],
    ['other', '기타 결함 건수', 'count'], ['improvementId','개선과제 ID','text'], ['phase','개선 전후 구분','select',['개선 전','개선 후','일반 관찰']], ['appliedAction','실제 적용 개선조치·시행일','textarea'], ['memo', '검사 기준·환경·원인 가설·증빙', 'textarea'],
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
  const noteLabels = { defect: '용접불량 개선 분석 및 검증계획', workforce: '인력역량 분석 및 교육계획', smart: '스마트공장사업 연계 분석 및 개선계획', 'action-defect': '용접불량 개선 추진과제', 'action-workforce': '인력역량 분석 추진과제', 'action-smart': '스마트공장사업 연계 추진과제' };
  const state = { defects: [{}], workers: [{}], targets: Object.fromEntries(skills.map(([key]) => [key, '3'])), readiness: {}, causes: {}, notes: {} };

  const byId = id => document.getElementById(id);
  const number = value => Number(value).toLocaleString('ko-KR', { maximumFractionDigits: 3 });
  const hasText = value => String(value ?? '').trim() !== '';
  const filled = diagnosisLink.filled;
  let fieldSnapshot = diagnosisLink.read();
  const linkedCsv = {};
  let mergedDefects;

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    if (Array.isArray(stored.defects)) state.defects = stored.defects;
    if (Array.isArray(stored.workers)) state.workers = stored.workers;
    if (stored.targets && typeof stored.targets === 'object') Object.assign(state.targets, stored.targets);
    if (stored.readiness && typeof stored.readiness === 'object') state.readiness = stored.readiness;
    if (stored.causes && typeof stored.causes === 'object') state.causes = stored.causes;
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
    mergedDefects = diagnosisLink.weldMerge(fieldSnapshot,state.defects,validDefect);
    const valid = mergedDefects.valid;
    const entered = state.defects.filter(filled).length + mergedDefects.linked.length;
    linkedCsv.weld = proposalDiagnosis.weldRows(fieldSnapshot,mergedDefects);
    linkedCsv.trace = proposalDiagnosis.traceRows(fieldSnapshot,mergedDefects);
    linkedCsv.factory = proposalDiagnosis.factoryRows(fieldSnapshot,mergedDefects);
    proposalDiagnosis.overview(fieldSnapshot,mergedDefects);
    weldDecisionView.render(valid,fieldSnapshot,state.causes);
    byId('defect-combined-status').textContent = `현장 연계 ${mergedDefects.accepted.length}건 + 직접 입력 ${mergedDefects.manualCount}건 = 분석 반영 ${valid.length}건 · 접합부 추적자료는 별도 조회`;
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
      article.querySelector('[data-defect-row-status]').textContent = mergedDefects.manualStatus.get(index) || (result ? number(rate(result.rejects, result.inspected)) + '%' : filled(record) ? '검사·불합격 수량 확인' : '미입력');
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
  byId('defect-export').addEventListener('click', () => downloadCsv('녹원_용접불량_입력자료.csv', [[...defectHeaders, diagnosisLink.recordIdHeader], ...state.defects.filter(filled).map(record => [...defectFields.map(([key]) => record[key] || ''), record._linkId || ''])]));
  byId('defect-import').addEventListener('change', async event => {
    const input = event.target, file = input.files[0]; if (!file) return;
    try {
      const [header, ...rows] = parseCsv(await file.text());
      if (!header || !header.includes('검사 대상 제품수') || !header.includes('용접 불합격 제품수')) throw new Error('입력용 CSV 양식의 검사 대상 제품수 및 용접 불합격 제품수 열이 필요합니다.');
      const parsed = rows.filter(row => row.some(hasText)).map(row => ({...Object.fromEntries(defectFields.map(([key, label]) => [key, row[header.indexOf(label)] || ''])), _linkId: row[header.indexOf(diagnosisLink.recordIdHeader)] || '', _linkStatus: row[header.indexOf('반영상태')] || ''}));
      const real = parsed.filter(row => !row.memo.includes('[가상 예시]'));
      fieldSnapshot = diagnosisLink.read();
      const knownIds = new Set([...diagnosisLink.rows(fieldSnapshot,'weld-summary'),...state.defects].map(row => row._linkId).filter(Boolean));
      const eligible = real.filter(row => !row._linkStatus || row._linkStatus === '자동 반영');
      const fingerprint = row => JSON.stringify(defectFields.map(([key]) => String(row[key] ?? '').trim()));
      const existing = new Set(state.defects.filter(filled).map(fingerprint));
      const imported = eligible.filter(row => {
        if (row._linkId && knownIds.has(row._linkId)) return false;
        const key = fingerprint(row);
        if (existing.has(key)) return false;
        existing.add(key); if(row._linkId) knownIds.add(row._linkId);
        return true;
      });
      state.defects = [...state.defects.filter(filled), ...imported];
      save(); renderDefectRecords(); byId('defect-status').textContent = `${imported.length}개 행 추가 완료. 가상 예시 ${parsed.length - real.length}개 행 제외, 원본 반영 대기 ${real.length - eligible.length}개 행 제외, 이미 연계/가져온 기록 ${eligible.length - imported.length}개 행 제외.`;
    } catch (error) { byId('defect-status').textContent = String(error.message || error); }
    input.value = '';
  });
  byId('defect-summary-export').addEventListener('click', () => {
    const valid = mergedDefects.valid;
    const rows = [['분석', '구분', '검사 제품수', '불합격 제품수', '불량률(%)', '유형 건수', '유형 비중(%)', '누적 비중(%)']];
    for (const item of paretoRows(valid)) rows.push(['불량유형', item.label, '', '', '', item.value, item.share, item.cumulative]);
    for (const [name, factor] of [['시계열', byId('defect-period').value], ['층별분석', byId('defect-factor').value]]) {
      for (const group of summarizeGroups(valid, factor)) rows.push([name, group.label, group.inspected, group.rejects, group.rate, '', '', '']);
    }
    downloadCsv('녹원_용접불량_분석결과.csv', rows);
  });

  function appendCells(row, values) {
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = String(value ?? '');
      row.append(cell);
    }
  }

  function renderDefectExample() {
    const records = proposalExamples.defects.map(validDefect).filter(Boolean);
    const body = byId('example-defect-rows');
    for (const item of records) {
      const row = document.createElement('tr');
      appendCells(row, [`${item.date} / ${item.lot}`, `${item.product} · ${item.material} / ${item.method}`, `${item.operator} / ${item.equipment}`, `${item.humidity}% / ${item.wind}m/s / ${item.storage}`, `${item.inspected} / ${item.rejects}`, number(rate(item.rejects, item.inspected)) + '%', `${item.porosity} / ${item.crack} / ${item.leak}`]);
      body.append(row);
    }
    const inspected = records.reduce((sum, row) => sum + row.inspected, 0);
    const rejects = records.reduce((sum, row) => sum + row.rejects, 0);
    const pareto = paretoRows(records);
    const events = pareto.reduce((sum, row) => sum + row.value, 0);
    byId('example-inspected').textContent = number(inspected) + '개';
    byId('example-rejects').textContent = number(rejects) + '개';
    byId('example-rate').textContent = number(rate(rejects, inspected)) + '%';
    byId('example-events').textContent = number(events) + '건';
    renderBars(byId('example-pareto'), pareto, '가상 자료');
    const groups = [
      { label: '습도 45~48% · 풍속 0.1~0.2m/s', records: records.filter(row => row.product === 'EX-S01' && Number(row.humidity) < 60) },
      { label: '습도 72~74% · 풍속 0.8~0.9m/s', records: records.filter(row => row.product === 'EX-S01' && Number(row.humidity) >= 60) },
    ].map(group => {
      const examined = group.records.reduce((sum, row) => sum + row.inspected, 0);
      const failed = group.records.reduce((sum, row) => sum + row.rejects, 0);
      return { label: group.label, value: rate(failed, examined), detail: `${number(rate(failed, examined))}% (${failed}/${examined}개)` };
    });
    renderBars(byId('example-conditions'), groups, '가상 자료');
    byId('example-defect-interpretation').textContent = `가상 자료 전체 검사 ${number(inspected)}개 중 불합격 ${rejects}개로 제품 불량률 ${number(rate(rejects, inspected))}%입니다. 유형 건수 ${events}건 가운데 기공 ${pareto[0].value}건(${number(pareto[0].share)}%)이 가장 많고 기공·누설의 누적 비중은 ${number(pareto[1].cumulative)}%입니다. 동일 강재 품목 EX-S01의 비교 조건별 불량률은 ${number(groups[0].value)}%와 ${number(groups[1].value)}%로 차이가 나타납니다. 습도·풍속·보관 상태가 함께 변했으므로 보호가스·모재 준비·승인 WPS·실제 작업기록을 확인하여 각각의 원인 가설을 검증합니다.`;
  }

  byId('example-defect-download').addEventListener('click', () => downloadCsv('녹원_용접불량_가상_작성예시.csv', [defectHeaders, ...proposalExamples.defects.map(record => defectFields.map(([key]) => record[key] || ''))]));

  const causeStatuses = { pending: '미검증', testing: '검증 중', verified: '근거 확인', rejected: '가설 배제' };

  function renderCauses() {
    const root = byId('cause-list');
    for (const [id, title, hypothesis, evidence, action] of proposalExamples.causes) {
      const record = state.causes[id] || { status: 'pending', proof: '', action: '', owner: '' };
      state.causes[id] = record;
      const card = document.createElement('article'); card.className = 'cause-card'; card.dataset.causeId = id;
      card.innerHTML = `<h4>${title}</h4><div class="cause-detail-grid"><div><strong>원인 가설</strong><p>${hypothesis}</p></div><div><strong>검증자료·방법</strong><p>${evidence}</p></div><div><strong>개선방안 예시</strong><p>${action}</p></div></div><div class="cause-inputs"><label><span>검증 상태</span><select data-cause-field="status">${optionMarkup(Object.entries(causeStatuses))}</select><span class="analysis-print-value" data-analysis-print></span></label><label><span>실제 확인 근거 / 원인 판정</span><textarea rows="2" data-cause-field="proof" placeholder="작업·검사 원본, 실측값, 확인 결과"></textarea><span class="analysis-print-value" data-analysis-print></span></label><label><span>확정 개선조치 및 재검증 계획</span><textarea rows="2" data-cause-field="action" placeholder="담당자가 합의한 조치와 비교 기준"></textarea><span class="analysis-print-value" data-analysis-print></span></label><label><span>담당자·기한</span><input data-cause-field="owner" placeholder="담당 및 검증 일정"><span class="analysis-print-value" data-analysis-print></span></label></div>`;
      for (const field of card.querySelectorAll('[data-cause-field]')) { field.value = record[field.dataset.causeField] || (field.dataset.causeField === 'status' ? 'pending' : ''); syncPrint(field, field.tagName === 'SELECT' ? causeStatuses[field.value] : undefined); }
      root.append(card);
    }
  }

  byId('cause-list').addEventListener('input', event => {
    const field = event.target; if (!field.dataset.causeField) return;
    const id = field.closest('[data-cause-id]').dataset.causeId;
    state.causes[id][field.dataset.causeField] = field.value;
    syncPrint(field, field.tagName === 'SELECT' ? causeStatuses[field.value] : undefined); save();
    if (mergedDefects) weldDecisionView.render(mergedDefects.valid,fieldSnapshot,state.causes);
  });
  byId('cause-export').addEventListener('click', () => downloadCsv('녹원_용접불량_원인가설_검증표.csv', [['가설', '원인 가설 예시', '검증자료·방법', '개선방안 예시', '검증상태', '실제 확인 근거', '확정 조치', '담당자·기한'], ...proposalExamples.causes.map(([id, title, hypothesis, evidence, action]) => [title, hypothesis, evidence, action, causeStatuses[state.causes[id].status], state.causes[id].proof, state.causes[id].action, state.causes[id].owner])]));

  function skillSelect(key, target = false) {
    const options = target ? [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] : [['', '미평가'], ['na', '미해당'], ...[1, 2, 3, 4].map(level => [String(level), String(level)])];
    return `<select ${target ? 'data-skill-target' : 'data-skill-field'}="${key}" aria-label="${skills.find(s => s[0] === key)[1]} ${target ? '목표' : '평가'}">${optionMarkup(options)}</select><span class="analysis-print-value" data-analysis-print></span>${target ? '' : `<small class="skill-cell-goal" data-skill-goal="${key}"></small>`}`;
  }

  const roles = proposalExamples.roles;
  const roleOptions = [['', '공통 목표'], ...Object.entries(roles).map(([key, role]) => [key, role.label])];

  function skillGoal(worker, key) {
    const value = roles[worker.role] ? roles[worker.role].targets[key] : state.targets[key] || '3';
    return value === 'na' ? null : Number(value);
  }

  function skillPrintLabel(field) {
    if (field.dataset.skillField === 'role') return roles[field.value]?.label || '공통 목표';
    return field.tagName === 'SELECT' ? skillOptions[field.value] : undefined;
  }

  function workerSkills(worker) {
    const items = skills.map(([key, label]) => ({ key, label, target: skillGoal(worker, key), level: assessed(worker[key]) ? Number(worker[key]) : null, excluded: worker[key] === 'na' }));
    const eligible = items.filter(item => item.target !== null && !item.excluded);
    const evaluated = eligible.filter(item => item.level !== null);
    const gaps = evaluated.filter(item => item.level < item.target);
    return { evaluated, gaps, missing: eligible.length - evaluated.length };
  }

  function renderSkillTable() {
    byId('skill-head').innerHTML = `<tr><th>작업자 코드</th><th>직무 목표기준(예시)</th><th>승인범위·평가일·증빙</th>${skills.map(([, label]) => `<th>${label}</th>`).join('')}<th>교육 필요</th><th class="analysis-controls">관리</th></tr><tr class="target-row"><th colspan="3">공통 목표수준(직무 미선택 시 적용)</th>${skills.map(([key]) => `<th>${skillSelect(key, true)}</th>`).join('')}<th colspan="2"></th></tr>`;
    for (const field of byId('skill-head').querySelectorAll('[data-skill-target]')) { field.value = state.targets[field.dataset.skillTarget] || '3'; syncPrint(field); }
    const body = byId('skill-rows'); body.replaceChildren();
    for (const [index, worker] of state.workers.entries()) {
      const row = document.createElement('tr'); row.dataset.workerIndex = String(index);
      row.innerHTML = `<td><input data-skill-field="code" aria-label="작업자 코드" placeholder="예: W01"><span class="analysis-print-value" data-analysis-print></span></td><td><select data-skill-field="role" aria-label="직무 목표기준">${optionMarkup(roleOptions)}</select><span class="analysis-print-value" data-analysis-print></span></td><td><textarea rows="2" data-skill-field="scope" aria-label="승인범위·평가일 및 증빙" placeholder="평가일·승인 업무/자격·관찰 근거"></textarea><span class="analysis-print-value" data-analysis-print></span></td>${skills.map(([key]) => `<td>${skillSelect(key)}</td>`).join('')}<td data-worker-gap></td><td class="analysis-controls"><button class="secondary-button" type="button" data-remove-worker>삭제</button></td>`;
      for (const field of row.querySelectorAll('[data-skill-field]')) { field.value = worker[field.dataset.skillField] ?? ''; syncPrint(field, skillPrintLabel(field)); }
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
      for (const [key] of skills) {
        const field = row.querySelector(`[data-skill-field="${key}"]`);
        const target = skillGoal(worker, key);
        field.className = assessed(field.value) ? 'skill-level-' + field.value : '';
        row.querySelector(`[data-skill-goal="${key}"]`).textContent = target === null ? '목표 미해당' : '목표 ' + target;
      }
      const { evaluated, gaps, missing } = workerSkills(worker);
      const gap = gaps.length, rated = evaluated.length;
      if (!hasText(worker.code)) row.querySelector('[data-worker-gap]').textContent = '코드 입력';
      else if (occurrences.get(worker.code.trim()) > 1) row.querySelector('[data-worker-gap]').textContent = '중복 코드';
      else {
        row.querySelector('[data-worker-gap]').textContent = rated ? `${gap}개 / 미평가 ${missing}` : `미평가 ${missing}`;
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
      const eligible = workers.filter(worker => skillGoal(worker, key) !== null && worker[key] !== 'na');
      const evaluated = eligible.filter(worker => assessed(worker[key]));
      const levels = evaluated.map(worker => Number(worker[key]));
      const goals = [...new Set(eligible.map(worker => skillGoal(worker, key)))].sort((a,b) => a-b);
      const gap = evaluated.filter(worker => Number(worker[key]) < skillGoal(worker,key)).length;
      const row = document.createElement('tr');
      appendCells(row, [label, goals.join(' / ') || '미해당', `${levels.length}/${eligible.length}명`, levels.length ? number(levels.reduce((a, b) => a + b, 0) / levels.length) : '미평가', `${gap}명`]);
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
    syncPrint(field, field.dataset.skillField ? skillPrintLabel(field) : undefined); save(); renderSkillSummary();
  });
  byId('skill-rows').addEventListener('click', event => { const button = event.target.closest('[data-remove-worker]'); if (!button) return; state.workers.splice(Number(button.closest('[data-worker-index]').dataset.workerIndex), 1); save(); renderSkillTable(); });
  function skillCsv(workers, includeExample = false) {
    return [['작업자 코드', '직무 목표기준', '승인범위·평가일·증빙', ...skills.flatMap(([, label]) => [label + ' 평가', label + ' 목표']), '교육 필요 항목', ...(includeExample ? ['교육방안 예시'] : [])], ...workers.map(worker => [worker.code || '', roles[worker.role]?.label || '공통 목표', worker.scope || '', ...skills.flatMap(([key]) => [skillOptions[worker[key] || ''], skillGoal(worker,key) ?? '미해당']), workerSkills(worker).gaps.map(item => item.label).join(' · '), ...(includeExample ? [worker.improvement] : [])])];
  }
  byId('skill-export').addEventListener('click', () => downloadCsv('녹원_인력역량_매트릭스.csv', skillCsv(state.workers.filter(filled))));

  function renderSkillExample() {
    for (const levels of proposalExamples.rubric) {
      const row = document.createElement('tr'); appendCells(row, levels); byId('example-skill-rubric').append(row);
    }
    const headings = skills.map(([, label]) => `<th>${label}</th>`).join('');
    byId('example-role-head').innerHTML = `<tr><th>직무 구분</th>${headings}</tr>`;
    for (const role of Object.values(roles)) {
      const row = document.createElement('tr'); appendCells(row, [role.label, ...skills.map(([key]) => role.targets[key] === 'na' ? '미해당' : role.targets[key])]); byId('example-role-rows').append(row);
    }
    byId('example-skill-head').innerHTML = `<tr><th>가상 작업자</th><th>직무·평가 근거</th>${headings}<th>목표 미달</th></tr>`;
    let rated = 0, gaps = 0, training = 0;
    for (const worker of proposalExamples.workers) {
      const analysis = workerSkills(worker);
      const row = document.createElement('tr');
      appendCells(row, [worker.code, roles[worker.role].label + ' · ' + worker.scope]);
      for (const [key] of skills) {
        const cell = document.createElement('td'), level = document.createElement('span'), target = document.createElement('small');
        level.textContent = skillOptions[worker[key]];
        level.className = assessed(worker[key]) ? `example-skill-value skill-level-${worker[key]}` : 'example-skill-value';
        target.textContent = skillGoal(worker,key) === null ? '미해당' : '목표 ' + skillGoal(worker,key);
        cell.append(level, target); row.append(cell);
      }
      appendCells(row, [analysis.gaps.length + '개']); byId('example-skill-rows').append(row);
      rated += analysis.evaluated.length; gaps += analysis.gaps.length; training += Number(analysis.gaps.length > 0);
      const card = document.createElement('article'); card.className = 'training-card';
      const title = document.createElement('h5'); title.textContent = worker.code + ' · ' + roles[worker.role].label;
      const gap = document.createElement('p'); gap.textContent = '교육 검토: ' + (analysis.gaps.map(item => item.label + ' ' + item.level + ' → ' + item.target).join(' · ') || '현재 가상 목표 도달');
      const action = document.createElement('p'); action.textContent = worker.improvement;
      card.append(title, gap, action); byId('example-training-plan').append(card);
    }
    byId('example-skill-people').textContent = proposalExamples.workers.length + '명';
    byId('example-skill-rated').textContent = rated + '개';
    byId('example-skill-gaps').textContent = gaps + '개';
    byId('example-skill-training').textContent = training + '명';
  }

  byId('example-skill-download').addEventListener('click', () => downloadCsv('녹원_작업자별_역량평가_가상예시.csv', skillCsv(proposalExamples.workers, true)));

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
  function fillNote(key) {
    const field = document.querySelector(`[data-analysis-note="${key}"]`);
    if (!field || hasText(field.value)) return false;
    field.value = proposalExamples.notes[key];
    state.notes[key] = field.value;
    syncPrint(field);
    return true;
  }
  for (const button of document.querySelectorAll('[data-fill-example-note]')) button.addEventListener('click', () => {
    const added = fillNote(button.dataset.fillExampleNote);
    if (added) { save(); document.querySelector(`[data-analysis-note="${button.dataset.fillExampleNote}"]`).scrollIntoView({ block: 'center' }); }
    byId('example-load-status').textContent = added ? '빈 메모에 작성 예시를 불러왔습니다. 실제 확인 내용으로 수정하세요.' : '이미 작성한 기록이 있어 유지했습니다.';
    button.textContent = added ? '작성 예시 불러오기 완료' : '이미 작성한 메모 유지';
  });
  document.querySelector('[data-fill-action-examples]').addEventListener('click', () => {
    const added = ['action-defect', 'action-workforce', 'action-smart'].filter(fillNote).length;
    if (added) save();
    byId('example-load-status').textContent = added ? `${added}개 빈 추진과제에 작성 예시를 불러왔습니다.` : '기존 추진과제 기록을 유지했습니다.';
  });
  byId('actions-export').addEventListener('click', () => downloadCsv('녹원_3대제안_추진과제.csv', [['항목', '내용'], ...Object.entries(noteLabels).map(([key, label]) => [label, state.notes[key] || ''])]));

  let printState;
  byId('proposal-print').addEventListener('click', () => {
    const details = [...byId('defect-records').querySelectorAll('details')];
    printState = details.map(detail => ({ detail, open: detail.open }));
    details.forEach(detail => { detail.open = true; });
    window.print();
  });
  window.addEventListener('afterprint', () => { if (printState) printState.forEach(({ detail, open }) => { detail.open = open; }); printState = undefined; });

  renderDefectExample();
  renderCauses();
  renderSkillTable();
  renderSkillExample();
  renderReadiness();
  renderDefectRecords();
  linkedCsv.skills = proposalDiagnosis.skillRows(fieldSnapshot);

  function refreshFieldLink() {
    fieldSnapshot = diagnosisLink.read();
    renderDefectResults();
    linkedCsv.skills = proposalDiagnosis.skillRows(fieldSnapshot);
  }
  window.addEventListener('storage',event => { if (event.key === diagnosisLink.storageKey || event.key === null) refreshFieldLink(); });
  window.addEventListener('pageshow',event => { if (event.persisted) refreshFieldLink(); });
  for (const [id,key,name] of [['linked-weld-export','weld','용접실적'],['linked-trace-export','trace','접합부추적'],['linked-skill-export','skills','역량평가'],['linked-factory-export','factory','사업준비']]) {
    byId(id).addEventListener('click',() => downloadCsv(`녹원_현장연계_${name}.csv`, linkedCsv[key]));
  }
  byId('decision-export').addEventListener('click',() => downloadCsv('녹원_용접불량_자동분석_개선효과.csv',weldDecisionView.exportRows()));
  byId('weld-plan-csv').addEventListener('click',() => downloadCsv('녹원_용접불량_개선실행계획.csv',weldDocuments.csvRows()));
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
