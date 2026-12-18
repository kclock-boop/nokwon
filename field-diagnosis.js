(() => {
  const storageKey = diagnosisLink.storageKey;
  const statuses = { pending: '미점검', ok: '확인 완료', issue: '개선 필요', request: '자료 요청', na: '해당 없음' };
  const checkFields = [['status','판정','select',Object.entries(statuses)], ['evidence','확인 결과·증빙','textarea','자료명·문서번호·관찰 결과'], ['action','요청 자료·개선 조치','textarea','추가 확인 내용 및 후속조치'], ['owner','담당 부서/코드','text','담당'], ['due','기한','date']];
  const state = { visit: {}, checks: {}, forms: {} };
  const byId = id => document.getElementById(id);
  const filled = diagnosisLink.filled;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    for (const key of Object.keys(state)) if (stored[key] && typeof stored[key] === 'object') state[key] = stored[key];
  } catch {
    byId('field-storage').textContent = '브라우저 저장자료를 읽을 수 없습니다. CSV 또는 PDF로 기록을 보관하세요.';
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { byId('field-storage').textContent = '브라우저 자동 저장이 불가능합니다. 입력 내용을 CSV 또는 PDF로 보관하세요.'; }
  }
  function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/u.test(text) && !/^-\d+(\.\d+)?$/u.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }
  function downloadCsv(name, rows) {
    const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = name + '.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function makeField([key,label,type,options], value, onChange, defaultValue = '') {
    const wrap = document.createElement('label'), title = document.createElement('span'); title.textContent = label; wrap.append(title);
    const field = document.createElement(type === 'textarea' ? 'textarea' : type === 'select' ? 'select' : 'input');
    field.dataset.field = key;
    if (type === 'select') {
      const pairs = key === 'status' ? options : [['','미입력'], ...options.map(option => [option,option])];
      for (const [key,label] of pairs) field.append(new Option(label,key));
    } else if (type === 'textarea') {
      field.rows = 2; wrap.className = 'data-wide';
    } else {
      const numeric = ['count','decimal','nonnegative','percent'].includes(type);
      field.type = numeric ? 'number' : type;
      if (numeric) {
        field.step = type === 'count' ? '1' : 'any';
        field.inputMode = type === 'count' ? 'numeric' : 'decimal';
        if (type !== 'decimal') field.min = '0';
        if (type === 'percent') field.max = '100';
      }
    }
    if (typeof options === 'string') field.placeholder = options;
    field.value = value ?? defaultValue;
    const mirror = document.createElement('span'); mirror.className = 'field-print-value';
    const updatePrint = () => {
      mirror.textContent = field.tagName === 'SELECT' ? (field.value ? field.selectedOptions[0]?.textContent || '' : '') : field.value;
      if (key === 'status') field.dataset.status = field.value;
    };
    updatePrint(); wrap.append(field, mirror);
    field.addEventListener('input', () => { updatePrint(); onChange(key, field.value); save(); });
    return wrap;
  }
  function statusFor(id) { return statuses[state.checks[id]?.status] ? state.checks[id].status : 'pending'; }
  function sectionCounts(section) {
    const counts = Object.fromEntries(Object.keys(statuses).map(key => [key, 0]));
    for (const [id] of section.checks) counts[statusFor(id)]++;
    return counts;
  }
  function updateProgress() {
    let reviewed = 0, total = 0, requests = 0, issues = 0, missing = 0;
    for (const section of fieldDiagnosis.sections) {
      const counts = sectionCounts(section), checked = section.checks.length - counts.pending;
      const summary = byId('summary-' + section.id);
      for (const [status, label] of Object.entries(statuses)) summary.querySelector(`[data-status="${status}"]`).textContent = `${label} ${counts[status]}`;
      byId('overview-' + section.id).textContent = `${checked} / ${section.checks.length} 항목 판정`;
      byId('meter-' + section.id).style.width = `${checked / section.checks.length * 100}%`;
      const evidenceMissing = section.checks.filter(([id]) => statusFor(id) !== 'pending' && !String(state.checks[id]?.evidence || '').trim()).length;
      byId('evidence-' + section.id).textContent = evidenceMissing ? `판정 항목 중 확인 근거 미기재 ${evidenceMissing}건` : '판정 항목의 확인 근거를 함께 기록하세요.';
      reviewed += checked; total += section.checks.length; requests += counts.request; issues += counts.issue; missing += evidenceMissing;
    }
    byId('total-progress').textContent = `${reviewed} / ${total}`;
    byId('total-meter').style.width = `${reviewed / total * 100}%`;
    byId('total-detail').textContent = `개선 필요 ${issues} · 자료 요청 ${requests} · 근거 미기재 ${missing}`;
  }
  function exportChecklist(sections) {
    const visitValues = fieldDiagnosis.visitFields.map(([key]) => state.visit[key] || '');
    const rows = [[...fieldDiagnosis.visitFields.map(([,label]) => label), '제안','점검번호','분야','점검항목','현장 확인사항','필요 자료', ...checkFields.map(([,label]) => label)]];
    for (const section of sections) {
      for (const [id,group,title,criteria,source] of section.checks) {
        const entry = state.checks[id] || {};
        rows.push([...visitValues, section.title,id,group,title,criteria,source,statuses[statusFor(id)],entry.evidence || '',entry.action || '',entry.owner || '',entry.due || '']);
      }
    }
    const scope = sections.length === 1 ? sections[0].title : '3대제안';
    downloadCsv(`녹원_${scope}_현장진단_${state.visit.date || '미정'}`,rows);
  }
  function renderForm(form, parent) {
    if (!Array.isArray(state.forms[form.id]) || !state.forms[form.id].length) state.forms[form.id] = [{}];
    const card = document.createElement('section'); card.className = 'data-form'; card.id = form.id;
    // Titles and instructions come from the checked-in form definitions.
    card.innerHTML = `<h4>${form.title}</h4><p><strong>기록 단위</strong> ${form.unit}</p><p>${form.hint}</p><div class="field-controls"><button class="plan-button" type="button" data-add>+ 기록 추가</button><button class="secondary-button" type="button" data-template>빈 CSV 양식</button><button class="secondary-button" type="button" data-export>입력자료 CSV 저장</button><span class="data-count" role="status"></span></div><div class="data-records"></div>`;
    if (form.transfer) {
      const link = document.createElement('a'); link.href = form.transfer[0]; link.textContent = form.transfer[1]; card.querySelector('.field-controls').append(link);
    }
    const rows = card.querySelector('.data-records');
    const headers = form.fields.map(([,label]) => label);
    const weldSummary = form.id === 'weld-summary';
    let migrated = false;
    if (weldSummary) for (const row of state.forms[form.id].filter(filled)) { if (!row._linkId) { row._linkId = diagnosisLink.fieldId(); migrated = true; } }
    if (migrated) save();
    const source = () => state.forms[form.id];
    function updateCounts() {
      const count = source().filter(filled).length;
      const display = card.querySelector('.data-count');
      display.textContent = `작성 기록 ${count}건`;
      if (!weldSummary) return;
      const merged = diagnosisLink.weldMerge(state);
      display.textContent += ` · 자동 반영 ${merged.accepted.length}건 · 확인 대기/중복 ${count - merged.accepted.length}건`;
      const results = new Map(merged.linked.map(entry => [entry.record,entry]));
      for (const [index,row] of source().entries()) {
        const message = rows.children[index]?.querySelector('.record-message');
        if (!message) continue;
        const entry = results.get(row);
        const messages = entry ? [entry.status + (entry.result ? ` · 불량률 ${(entry.result.rejects / entry.result.inspected * 100).toLocaleString('ko-KR',{maximumFractionDigits:3})}%` : '')] : [];
        if (['개선 전','개선 후'].includes(row.phase) && !String(row.improvementId || '').trim()) messages.push('개선효과 대기 · 개선과제 ID 입력');
        const hasJoint = String(row.jointInspected ?? '').trim() || String(row.jointRejects ?? '').trim();
        if (hasJoint && !(String(row.jointInspected ?? '').trim() && String(row.jointRejects ?? '').trim() && Number.isSafeInteger(Number(row.jointInspected)) && Number.isSafeInteger(Number(row.jointRejects)) && Number(row.jointInspected)>0 && Number(row.jointRejects)>=0 && Number(row.jointRejects)<=Number(row.jointInspected))) messages.push('접합부 지표 대기 · 실제 검사 접합부수와 불합격수 확인');
        message.textContent=messages.join(' / ');
      }
    }
    function renderRows() {
      rows.replaceChildren();
      for (const [index,row] of source().entries()) {
        const details = document.createElement('details'); details.className = 'data-entry'; details.open = index === source().length - 1;
        const summary = document.createElement('summary'); const title = document.createElement('span'); summary.append(title);
        const fields = document.createElement('div'); fields.className = 'data-fields';
        const message = document.createElement('p'); message.className = 'record-message';
        function updateRow() {
          const identity = row.product || row.worker || row.asset || row.id || row.code || '';
          title.textContent = `기록 ${index + 1}${identity ? ' · ' + identity : ''}${filled(row) ? '' : ' · 미입력'}`;
          updateCounts();
        }
        for (const definition of form.fields) {
          fields.append(makeField(definition,row[definition[0]],(key,value) => { row[key] = value; if (weldSummary && filled(row) && !row._linkId) row._linkId = diagnosisLink.fieldId(); updateRow(); }));
        }
        const controls = document.createElement('div'); controls.className = 'field-controls';
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary-button'; remove.textContent = '이 기록 삭제';
        remove.addEventListener('click',() => {
          if (filled(row) && !window.confirm('이 자료수집 기록을 삭제하시겠습니까?')) return;
          source().splice(index,1); if (!source().length) source().push({}); save(); renderRows();
        });
        controls.append(remove); details.append(summary,fields,message,controls); rows.append(details); updateRow();
      }
    }
    card.querySelector('[data-add]').addEventListener('click',() => { source().push({}); save(); renderRows(); rows.lastElementChild.querySelector('input,select,textarea').focus({preventScroll:true}); rows.lastElementChild.scrollIntoView({block:'nearest'}); });
    card.querySelector('[data-template]').addEventListener('click',() => downloadCsv(`녹원_${form.title.replace(' ','_')}_빈양식`,[headers]));
    card.querySelector('[data-export]').addEventListener('click',() => {
      const results = weldSummary ? new Map(diagnosisLink.weldMerge(state).linked.map(entry => [entry.record,entry.status])) : new Map();
      const values = source().filter(filled).map(row => [...form.fields.map(([key]) => row[key] ?? ''), ...(weldSummary ? [row._linkId || '',results.get(row) || ''] : [])]);
      downloadCsv(`녹원_${form.title.replace(' ','_')}_${state.visit.date || '미정'}`,[[...headers, ...(weldSummary ? [diagnosisLink.recordIdHeader,'반영상태'] : [])],...values]);
    });
    parent.append(card); renderRows();
  }
  function renderSection(section) {
    const overview = document.createElement('a'); overview.className = 'proposal-overview-card'; overview.href = '#' + section.id;
    overview.innerHTML = `<span>제안 ${section.no} · ${section.checks.length}개 체크리스트 / ${section.forms.length}종 양식</span><strong>${section.title}</strong><p>${section.subtitle}</p><div class="progress-track" aria-hidden="true"><div id="meter-${section.id}"></div></div><small id="overview-${section.id}"></small>`;
    byId('field-overview').append(overview);
    const root = document.createElement('section'); root.className = 'plan-section field-section'; root.id = section.id;
    root.innerHTML = `<h2><span>${section.no}</span> ${section.title}</h2><p>${section.subtitle}</p><p class="field-procedure">${section.path}</p><h3>세부 현장진단 체크리스트</h3><div class="field-summary" id="summary-${section.id}">${Object.keys(statuses).map(status => `<span data-status="${status}"></span>`).join('')}</div><p class="analysis-caption" id="evidence-${section.id}"></p><div class="field-controls"><label>점검상태 보기 <select data-filter><option value="all">전체 항목</option><option value="open">미점검·개선·자료 요청</option>${Object.entries(statuses).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}</select></label><button type="button" class="secondary-button" data-check-export>체크리스트 CSV 저장</button><button type="button" class="secondary-button" data-section-print>이 분야 인쇄 / PDF</button><a href="${section.analysis}">${section.analysisLabel}</a></div><div data-checklist></div><h3>현장 자료수집 양식</h3><div data-forms></div>`;
    const list = root.querySelector('[data-checklist]'), filter = root.querySelector('[data-filter]');
    function applyFilter() {
      for (const row of list.querySelectorAll('.field-check')) {
        const status = statusFor(row.dataset.checkId);
        row.hidden = filter.value !== 'all' && (filter.value === 'open' ? ['ok','na'].includes(status) : filter.value !== status);
      }
      for (const group of list.querySelectorAll('.field-group')) group.hidden = !group.querySelector('.field-check:not([hidden])');
    }
    const groups = new Map();
    for (const [id,group,title,criteria,source] of section.checks) {
      if (!groups.has(group)) {
        const groupNode = document.createElement('div'); groupNode.className = 'field-group';
        const headline = document.createElement('h4'); headline.textContent = group; groupNode.append(headline); list.append(groupNode); groups.set(group,groupNode);
      }
      const row = document.createElement('article'); row.className = 'field-check'; row.dataset.checkId = id;
      row.innerHTML = `<div class="field-check-copy"><h5><span>${id}</span>${title}</h5><p>${criteria}</p><p class="check-source">자료 · ${source}</p></div>`;
      const entry = state.checks[id] || (state.checks[id] = {});
      const owner = document.createElement('div'); owner.className = 'check-owner';
      for (const definition of checkFields) {
        const key = definition[0];
        const field = makeField(definition,entry[key],(key,value) => { entry[key] = value; updateProgress(); if (key === 'status') applyFilter(); },key === 'status' ? 'pending' : '');
        (key === 'owner' || key === 'due' ? owner : row).append(field);
      }
      row.append(owner); groups.get(group).append(row);
    }
    filter.addEventListener('change',applyFilter);
    root.querySelector('[data-check-export]').addEventListener('click',() => exportChecklist([section]));
    root.querySelector('[data-section-print]').addEventListener('click',() => { document.body.dataset.printSection = section.id; window.print(); });
    for (const form of section.forms) renderForm(form, root.querySelector('[data-forms]'));
    byId('field-sections').append(root);
  }
  for (const definition of fieldDiagnosis.visitFields) {
    byId('visit-fields').append(makeField(definition,state.visit[definition[0]],(key,value) => {state.visit[key] = value;}));
  }
  for (const section of fieldDiagnosis.sections) renderSection(section);
  updateProgress();
  byId('all-checks-export').addEventListener('click',() => exportChecklist(fieldDiagnosis.sections));
  document.querySelector('[data-print-all]').addEventListener('click',() => { delete document.body.dataset.printSection; window.print(); });
  let printState;
  window.addEventListener('beforeprint',() => {
    printState = [...document.querySelectorAll('.data-entry')].map(details => [details,details.open]);
    for (const [details] of printState) details.open = true;
  });
  window.addEventListener('afterprint',() => {
    for (const [details,open] of printState || []) details.open = open;
    printState = undefined; delete document.body.dataset.printSection;
  });
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
