(() => {
  const nav = document.querySelector('.section-nav-inner');
  const picker = document.querySelector('.meeting-picker');
  const second = picker.dataset.meeting === '02';
  const firstPage = hash => (second ? 'index.html' : '') + hash;
  const secondPage = hash => (second ? '' : 'meeting-02.html') + hash;
  const menus = [
    ['컨설팅 회의', [
      ['1차 킥오프', [['전체 안건', firstPage('#agenda')], ['기업소개', firstPage('#company')], ['현장순회', firstPage('#diagnosis')], ['토론 및 Q&A', firstPage('#decisions')]]],
      ['2차 현장진단', [['2차 회의 전체 안건', secondPage('#agenda')], ['1차 후속조치', secondPage('#carry-over')], ['공정 흐름 진단', secondPage('#process-flow')], ['작업지시·LOT 이력 대조', secondPage('#lot-trace')], ['3차 추진계획 협의', secondPage('#decisions')]]],
    ]],
    ['스마트공장 자료실', [
      ['녹원 사업계획서', [['2027년 용접 중심 구축 사업계획서(안)', 'business-plan-2027.html']]],
      ['공공 안내', [['스마트공장 자료실', firstPage('#library')], ['2027년 스마트공장 구축사업', firstPage('#smart-factory-2027')], ['스마트공장 사업관리시스템', 'https://www.smart-factory.kr/'], ['경남테크노파크', 'https://www.gntp.or.kr/biz/smartFactory']]],
    ]],
    ['기업 요청사항', [
      ['3대 제안 현장진단·자료수집', [['전체 체크리스트 및 양식', 'field-diagnosis.html?v=weld-examples-01'], ['01 용접불량개선 진단', 'field-diagnosis.html?v=weld-examples-01#welding'], ['02 인력역량분석 진단', 'field-diagnosis.html?v=weld-examples-01#workforce'], ['03 스마트공장사업 연계 진단', 'field-diagnosis.html?v=weld-examples-01#factory']]],
      ['3대 개선 제안 분석', [['용접 자동분석·개선효과', 'proposal-analysis.html?v=weld-examples-01#weld-auto-analysis'], ['용접작업 표준절차서(SOP)', 'proposal-analysis.html?v=weld-examples-01#weld-sop'], ['용접불량 개선 실행계획서', 'proposal-analysis.html?v=weld-examples-01#weld-action-plan'], ['용접불량개선', 'proposal-analysis.html?v=weld-examples-01#defect-example'], ['용접불량 원인 검증', 'proposal-analysis.html?v=weld-examples-01#cause-verification'], ['작업자별 역량평가 예시', 'proposal-analysis.html?v=weld-examples-01#skill-example'], ['스마트공장사업 연계', 'proposal-analysis.html?v=weld-examples-01#factory-example'], ['3대 제안 종합 분석자료', 'proposal-analysis.html?v=weld-examples-01']]],
      ['용접 문서 작성 예시', [['가상 현장진단 SOP', 'weld-document-examples.html?v=1#weld-sop'], ['가상 개선 실행계획서', 'weld-document-examples.html?v=1#weld-action-plan']]],
      ['AS-IS / TO-BE', [['기업 요청사항 비교표 작성', secondPage('#requirements')], ['용접부문 상세 작성 예시', secondPage('#request-welding')], ['2027년 사업계획서 요청', secondPage('#request-business')], ['2027년 구축 사업계획서(안)', 'business-plan-2027.html']]],
      ['회의 준비', [['신청 목적', firstPage('#purpose')], ['1차 수요기업 준비사항', firstPage('#prep')], ['2차 준비자료', secondPage('#prep')], ['자료 담당자·기한 합의', second ? '#decisions' : firstPage('#decisions')]]],
    ]],
    ['구축 사례', [
      ['적용 예시', [['작업지시 추적과 용접·검사 기록', firstPage('#cases')]]],
      ['공급사 선정', [['국내 공급사 후보 및 평가', firstPage('#suppliers')], ['5~6회차 수행계획', firstPage('#schedule')]]],
    ]],
    ['수행일지', [
      ['회차별 기록', [['1~12회차 수행일지', firstPage('#journals')], ['1회차 일지 작성', firstPage('#journal-01')], ['2회차 일지 작성', firstPage('#journal-02')]]],
      ['기록 기준 및 공급사 선정', [['수행결과(1회차)', firstPage('#results')], ['수행일지와 증빙', firstPage('#records')], ['2회차 수행결과 및 증빙', secondPage('#records')], ['5회차 공급사 선정 착수', firstPage('#journal-05')], ['6회차 적격 검토', firstPage('#journal-06')]]],
    ]],
  ];

  function renderGroup([title, links]) {
    const group = document.createElement('div');
    group.className = 'site-menu-group';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const list = document.createElement('ul');
    for (const [label, href] of links) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      item.append(link);
      list.append(item);
    }
    group.append(heading, list);
    return group;
  }

  function renderMenu([label, groups]) {
    const menu = document.createElement('details');
    menu.className = 'site-menu';
    menu.name = 'consulting-navigation';
    const summary = document.createElement('summary');
    const caption = document.createElement('span');
    caption.textContent = label;
    summary.append(caption);
    const panel = document.createElement('div');
    panel.className = 'site-menu-panel';
    const columns = document.createElement('div');
    columns.className = 'site-menu-columns';
    columns.append(...groups.map(renderGroup));
    panel.append(columns);
    menu.append(summary, panel);
    return menu;
  }

  nav.replaceChildren(...menus.map(renderMenu));

  function updateCurrentMenu() {
    for (const menu of nav.querySelectorAll('.site-menu')) {
      const links = [...menu.querySelectorAll('a[href^="#"]')];
      for (const link of links) {
        if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      const summary = menu.querySelector('summary');
      if (links.some((link) => link.hasAttribute('aria-current'))) summary.setAttribute('aria-current', 'true');
      else summary.removeAttribute('aria-current');
    }
  }

  document.addEventListener('click', (event) => {
    const menu = nav.querySelector('.site-menu[open]');
    const link = event.target.closest('a');
    if (menu && (!menu.contains(event.target) || link)) menu.open = false;
    if (picker.open && (!picker.contains(event.target) || link)) picker.open = false;

    if (!link || !nav.contains(link) || !link.getAttribute('href').startsWith('#')) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goToMeetingSection(link.hash);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const menu = nav.querySelector('.site-menu[open]') || (picker.open ? picker : null);
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });

  window.addEventListener('hashchange', updateCurrentMenu);
  window.addEventListener('meeting-location-change', updateCurrentMenu);
  updateCurrentMenu();
})();
