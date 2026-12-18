(() => {
  const key = 'nokwon:business-plan:2027:01';
  const kpis = [
    ['defect', '용접 불량률', '용접 불량 제품수 ÷ 용접 검사 대상 제품수 × 100', '%', 'decrease', 30, '대표 품목·동일 검사 기준'],
    ['productivity', '양품 생산성', '용접 양품 생산량 ÷ 실제 용접 및 준비 투입 인시', '개/인시', 'increase', 15, '동일 품목·작업 범위'],
    ['setup', '셋업·치구 교체시간', '품목 전환부터 초품 제작 준비 완료까지 소요시간의 평균', '분/회', 'decrease', 20, '동일 유형 품목 전환'],
    ['rework', '용접 재작업시간', '용접 재작업 시간 ÷ 용접 생산수량 × 100', '분/100개', 'decrease', 20, '동일 품목·측정 기간'],
    ['trace', '용접·검사 이력 연결률', '필요한 용접·검사 이력이 연결된 제품수 ÷ 대상 제품수 × 100', '%', 'absolute', 95, '시범 적용 대상 품목'],
  ];
  const budget = [
    ['software', 'SW 구축', '생산·용접·품질(QMS) 현장 맞춤 기능 및 기존 시스템 연계', 55000],
    ['data', '설비 데이터', '기존 TIG·벤딩기 데이터 수집, 게이트웨이·네트워크·현장 단말/식별장비', 35000],
    ['fixture', '용접공정 보완', '조립 지그·포지셔너·자동용접 프로그램 및 기존 설비 연계 보완', 55000],
    ['inspection', '검사·품질 연계', '유공압·내시경·외관 검사 결과 수집 및 성적서 연계, 필요한 검사기·치구 보완', 25000],
    ['analysis', '분석·검증', '품질이력·불량 분석, 시범 품목 검증 및 데이터·AI 적용성 검토', 15000],
    ['integration', '설치·교육·검수', '통합 설치·시험, 표준 문서·현장교육 및 안정화(편성 잔여분 포함)', 12913],
  ];
  const kpiRows = document.getElementById('kpi-rows');
  const budgetRows = document.getElementById('budget-rows');
  const impactCharts = {};
  const unitText = type => type === 'decrease' ? '% 상대 감소' : type === 'increase' ? '% 상대 증가' : '% 이상';

  for (const [id, name, formula, unit, type, target, condition] of kpis) {
    const row = document.createElement('tr');
    row.innerHTML = `<th>${name}</th><td>${formula}<small>측정 조건 · ${condition}</small></td><td><label class="value-field"><input type="number" min="0" ${unit === '%' ? 'max="100"' : ''} step="any" inputmode="decimal" data-plan-field="${id}-baseline" aria-label="${name} 현행 기준값" placeholder="미측정"><span>${unit}</span><span class="plan-print-value" data-plan-print></span></label></td><td><label class="value-field"><input type="number" min="0" ${type === 'increase' ? 'max="1000"' : 'max="100"'} step="any" inputmode="decimal" data-plan-field="${id}-goal" aria-label="${name} 목표" value="${target}"><span>${unitText(type)}</span><span class="plan-print-value" data-plan-print></span></label></td><td><output id="${id}-target">기준값 확인 필요</output></td>`;
    kpiRows.append(row);
    const chart = document.createElement('article');
    chart.className = 'impact-card';
    chart.dataset.kpi = id;
    chart.innerHTML = `<div class="impact-card-heading"><h4>${name}</h4><strong data-impact-goal></strong></div>
      <div class="impact-bar-row"><span class="impact-bar-label">AS-IS</span><div class="impact-track" data-impact-before-track aria-hidden="true"><div class="impact-bar impact-before" data-impact-before-bar></div></div><span class="impact-value" data-impact-before-value></span></div>
      <div class="impact-bar-row"><span class="impact-bar-label">TO-BE</span><div class="impact-track" data-impact-after-track aria-hidden="true"><div class="impact-bar impact-after" data-impact-after-bar></div></div><span class="impact-value" data-impact-after-value></span></div>
      <p class="impact-actual" data-impact-actual></p>`;
    impactCharts[id] = chart;
    document.getElementById(type === 'absolute' ? 'impact-absolute' : 'impact-relative').append(chart);
  }

  for (const [id, category, description, amount] of budget) {
    const row = document.createElement('tr');
    row.innerHTML = `<th>${category}</th><td>${description}</td><td><label class="value-field"><input type="number" min="0" step="1" inputmode="numeric" data-plan-field="${id}-budget" aria-label="${category} 예산 천원" value="${amount}"><span class="plan-print-value" data-plan-print></span></label></td>`;
    budgetRows.append(row);
  }
  for (const [description, id, amount] of [['지정 회계법인 정산수수료(총액 기준)', 'budget-accounting', 637], ['스마트공장 기술교육비', 'budget-education', 1000], ['기술임치비', 'budget-escrow', 450]]) {
    const row = document.createElement('tr');
    row.innerHTML = `<th>필수 기타비용</th><td>${description}</td><td><output id="${id}">${amount.toLocaleString('ko-KR')}</output></td>`;
    budgetRows.append(row);
  }

  const fields = [...document.querySelectorAll('[data-plan-field]')];
  const findField = name => fields.find(field => field.dataset.planField === name);
  const format = value => Number(value).toLocaleString('ko-KR', { maximumFractionDigits: 2 });

  function storageFailed() {
    document.getElementById('plan-storage').textContent = '브라우저 자동 저장이 불가능합니다. 작성 내용을 인쇄 또는 PDF로 저장하세요.';
  }

  function numeric(name) {
    const input = findField(name);
    const valid = input.value !== '' && input.validity.valid && Number.isFinite(input.valueAsNumber);
    input.setAttribute('aria-invalid', String(input.value !== '' && !valid));
    return valid ? input.valueAsNumber : null;
  }

  function updateKpi() {
    const results = [];
    for (const [id, , , unit, type] of kpis) {
      const baseline = numeric(id + '-baseline');
      const goal = numeric(id + '-goal');
      const target = document.getElementById(id + '-target');
      if (goal === null) target.textContent = '목표 확인 필요';
      else if (type === 'absolute') target.textContent = format(goal) + '% 이상';
      else if (baseline === null) target.textContent = '기준값 확인 필요';
      else if (baseline === 0) target.textContent = '기준값 0 · 목표 협의';
      else {
        const factor = type === 'decrease' ? 1 - goal / 100 : 1 + goal / 100;
        target.textContent = format(baseline * factor) + ' ' + unit;
      }
      if (id === 'defect') document.getElementById('cover-kpi').textContent = goal === null ? '불량률 목표 협의' : '불량률 ' + format(goal) + '%↓';
      results.push({ id, unit, type, baseline, goal });
    }
    updateImpact(results);
  }

  function updateImpact(results) {
    const index = result => result.goal === null ? null : 100 + (result.type === 'decrease' ? -result.goal : result.goal);
    const relativeMax = Math.ceil(Math.max(100, ...results.filter(result => result.type !== 'absolute').map(result => index(result) ?? 0)) / 10) * 10;
    document.getElementById('impact-scale').textContent = '공통 지수 축 0~' + format(relativeMax);

    for (const result of results) {
      const { id, unit, type, baseline, goal } = result;
      const chart = impactCharts[id];
      const absolute = type === 'absolute';
      const before = absolute ? baseline : 100;
      const after = absolute ? goal : index(result);
      const max = absolute ? 100 : relativeMax;
      const label = value => value === null ? '미정' : format(value) + (absolute ? '%' : '');
      for (const [name, value] of [['before', before], ['after', after]]) {
        const track = chart.querySelector(`[data-impact-${name}-track]`);
        const bar = chart.querySelector(`[data-impact-${name}-bar]`);
        track.classList.toggle('impact-unknown', value === null);
        bar.style.width = value === null ? '0%' : `${value / max * 100}%`;
        chart.querySelector(`[data-impact-${name}-value]`).textContent = value === null && name === 'before' ? '미측정' : label(value);
      }
      chart.querySelector('[data-impact-goal]').textContent = goal === null ? '목표 협의' : absolute ? format(goal) + '% 이상' : format(goal) + (type === 'decrease' ? '% 감소' : '% 향상');
      let actual;
      if (baseline === null) actual = absolute ? '현행 연결률 미측정 · 목표 연결률은 협의안' : '현행 미측정 · 기준 100의 비교용 목표 지수';
      else if (absolute) actual = '입력 기준값 ' + format(baseline) + '% → 목표 ' + (goal === null ? '협의 필요' : format(goal) + '% 이상');
      else if (baseline === 0) actual = '입력 기준값 0 ' + unit + ' · 상대 개선 목표 재협의';
      else actual = '입력 기준값 ' + format(baseline) + ' ' + unit + ' → 목표 ' + (after === null ? '협의 필요' : format(baseline * after / 100) + ' ' + unit);
      chart.querySelector('[data-impact-actual]').textContent = actual;
    }
  }

  function updateBudget() {
    const amounts = budget.map(([id]) => numeric(id + '-budget'));
    const totals = ['budget-accounting', 'budget-total', 'budget-government', 'budget-company', 'budget-summary', 'cover-budget'];
    if (amounts.some(value => value === null)) {
      totals.forEach(id => { document.getElementById(id).textContent = '금액 확인'; });
      return;
    }
    const base = amounts.reduce((sum, value) => sum + value, 0) + 1000 + 450;
    const tiers = [[50000, 455], [200000, 637], [400000, 910], [Infinity, 1182]];
    const [, fee] = tiers.find(([limit, amount]) => base + amount <= limit);
    const total = base + fee;
    const government = Math.min(Math.floor(total * 0.6), 200000);
    const company = total - government;
    document.getElementById('budget-accounting').textContent = format(fee);
    document.getElementById('budget-total').textContent = format(total);
    document.getElementById('budget-government').textContent = format(government);
    document.getElementById('budget-company').textContent = format(company);
    document.getElementById('budget-summary').textContent = format(total);
    document.getElementById('cover-budget').textContent = format(total / 100000) + '억원';
  }

  function update() {
    updateKpi();
    updateBudget();
    for (const field of fields) {
      const mirror = field.parentElement.querySelector('[data-plan-print]');
      mirror.textContent = field.value !== '' ? field.value : '미기재';
    }
  }

  function restore() {
    try {
      const record = JSON.parse(localStorage.getItem(key) || '{}') || {};
      for (const field of fields) {
        const stored = record[field.dataset.planField];
        if (typeof stored === 'string') field.value = stored;
        else field.value = field.defaultValue;
      }
    } catch {
      storageFailed();
    }
    update();
  }

  for (const field of fields) {
    field.addEventListener('input', () => {
      try {
        const record = Object.fromEntries(fields.map(input => [input.dataset.planField, input.value]));
        localStorage.setItem(key, JSON.stringify(record));
      } catch {
        storageFailed();
      }
      update();
    });
  }
  document.getElementById('plan-print').addEventListener('click', () => window.print());
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', event => { if (event.key === null || event.key === key) restore(); });
})();
