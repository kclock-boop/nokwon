const items = [...document.querySelectorAll('.agenda-item')];
const agendaGroup = 'meeting-agenda';
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const search = document.querySelector('#agenda-search');
const jump = document.querySelector('#agenda-jump');
const count = document.querySelector('#agenda-count');
const noResults = document.querySelector('#no-results');
const searchIndex = items.map((item) => item.textContent.toLocaleLowerCase('ko-KR').normalize('NFC'));

function filterAgenda() {
  const terms = search.value.trim().toLocaleLowerCase('ko-KR').normalize('NFC').split(/\s+/).filter(Boolean);
  let visible = 0;
  items.forEach((item, index) => {
    const matches = terms.every((term) => searchIndex[index].includes(term));
    item.hidden = !matches;
    visible += Number(matches);
  });
  count.textContent = terms.length ? `검색 결과 ${visible}개` : `${items.length}개 안건`;
  noResults.hidden = visible > 0;
}

function openAgenda(id, focus = false) {
  const target = document.getElementById(id);
  const item = target?.closest('.agenda-item');
  if (!item) return;
  if (item.hidden) {
    search.value = '';
    filterAgenda();
  }
  item.open = true;
  if (focus) item.querySelector('summary').focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}

function goToMeetingSection(hash) {
  const id = hash.slice(1);
  const target = document.getElementById(id);
  if (!target) return;

  if (location.hash !== hash) {
    history.pushState(null, '', hash);
    window.dispatchEvent(new Event('meeting-location-change'));
  }
  if (target.closest('.agenda-item')) {
    openAgenda(id, true);
  } else {
    target.scrollIntoView({ block: 'start' });
  }
}

items.forEach((item) => {
  item.open = false;
  item.setAttribute('name', agendaGroup);

  item.querySelector('summary').addEventListener('click', () => {
    if (item.open) return;
    requestAnimationFrame(() => {
      if (!item.open || item.hidden) return;
      item.scrollIntoView({
        block: 'start',
        behavior: motionPreference.matches ? 'auto' : 'smooth',
      });
    });
  });
});
document.querySelector('.toolbar').hidden = false;
search.addEventListener('input', filterAgenda);
jump.addEventListener('change', () => {
  const target = jump.value;
  jump.value = '';
  if (!target) return;
  goToMeetingSection(`#${target}`);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  const target = link.hash.slice(1);
  if (!document.getElementById(target)?.closest('.agenda-item')) return;
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!link.getAttribute('href').startsWith('#')) return;
    event.preventDefault();
    goToMeetingSection(link.hash);
  });
});

let printState;
window.addEventListener('beforeprint', () => {
  if (printState) return;
  printState = items.map((item) => ({ open: item.open, hidden: item.hidden }));
  items.forEach((item) => {
    item.removeAttribute('name');
    item.hidden = false;
    item.open = true;
  });
});
window.addEventListener('afterprint', () => {
  if (!printState) return;
  items.forEach((item, index) => {
    item.open = printState[index].open;
    item.hidden = printState[index].hidden;
    item.setAttribute('name', agendaGroup);
  });
  printState = undefined;
});
document.querySelector('#print').addEventListener('click', () => window.print());
window.addEventListener('hashchange', () => openAgenda(location.hash.slice(1)));
filterAgenda();
openAgenda(location.hash.slice(1));

function setupMeetingChecklist() {
  const round = document.querySelector('.meeting-picker')?.dataset.meeting;
  if (!round) return;

  const keyPrefix = 'nokwon:meeting-checks:' + round + ':';
  const checklist = [...document.querySelectorAll('.agenda-callout input[data-check-key]')].map((checkbox) => ({
    checkbox,
    key: keyPrefix + checkbox.dataset.checkKey,
  }));

  const progress = document.querySelector('#agenda-progress');
  const progressBar = document.querySelector('#agenda-progress-bar');

  function updateChecklistProgress() {
    if (!progress) return;
    const completed = checklist.filter(({ checkbox }) => checkbox.checked).length;
    progress.textContent = '확인 완료 ' + completed + '/' + checklist.length;
    if (progressBar) {
      progressBar.max = checklist.length || 1;
      progressBar.value = completed;
    }
    const progressGroup = progress.parentElement;
    progressGroup.classList.toggle('is-complete', completed > 0 && completed === checklist.length);
    progressGroup.hidden = false;
  }

  function restoreChecks() {
    try {
      for (const { checkbox, key } of checklist) {
        checkbox.checked = localStorage.getItem(key) === '1';
      }
    } catch {
      // The checklist still works on the current page if storage is unavailable.
    }
    updateChecklistProgress();
  }

  for (const { checkbox, key } of checklist) {
    checkbox.addEventListener('change', () => {
      updateChecklistProgress();
      try {
        localStorage.setItem(key, checkbox.checked ? '1' : '0');
      } catch {
        // Leave the current check state in place.
      }
    });
  }

  restoreChecks();
  window.addEventListener('pageshow', restoreChecks);
}

setupMeetingChecklist();

function setupDiagnosisChecklist() {
  const root = document.querySelector('#diagnosis-checklist');
  const round = document.querySelector('.meeting-picker')?.dataset.meeting;
  if (!root || !round) return;

  const prefix = 'nokwon:field-diagnosis:' + round + ':';
  const fields = [...root.querySelectorAll('[data-diagnosis-key]')];
  const checks = fields.filter((field) => field.type === 'checkbox');
  const stages = [...root.querySelectorAll('[data-diagnosis-stage]')].map((stage) => ({
    stage,
    checks: [...stage.querySelectorAll('input[type="checkbox"]')],
    output: stage.querySelector('[data-diagnosis-count]'),
  }));
  const progressGroup = root.querySelector('#diagnosis-progress-group');
  const progressText = root.querySelector('#diagnosis-progress-text');
  const progressBar = root.querySelector('#diagnosis-progress-bar');
  const storageStatus = root.querySelector('#diagnosis-storage-status');
  const guidance = storageStatus.textContent;

  function updateProgress() {
    const completed = checks.filter((field) => field.checked).length;
    progressText.textContent = completed + ' / ' + checks.length + ' 확인';
    progressBar.max = checks.length || 1;
    progressBar.value = completed;
    for (const { stage, checks: stageChecks, output } of stages) {
      const count = stageChecks.filter((field) => field.checked).length;
      output.textContent = count + ' / ' + stageChecks.length;
      stage.classList.toggle('is-complete', count === stageChecks.length);
      output.hidden = false;
    }
    progressGroup.hidden = false;
  }

  function syncPrintValue(field) {
    const mirror = field.parentElement.querySelector('[data-diagnosis-print]');
    if (mirror) mirror.textContent = field.value.trim() || '미기재';
  }

  function setStorageStatus(available) {
    const message = available
      ? '입력한 내용은 이 브라우저에 자동 저장됩니다.'
      : '브라우저 저장을 사용할 수 없어 현재 화면에만 기록됩니다.';
    const status = guidance + ' ' + message;
    if (storageStatus.textContent !== status) storageStatus.textContent = status;
  }

  function restoreFields() {
    try {
      for (const field of fields) {
        const stored = localStorage.getItem(prefix + field.dataset.diagnosisKey);
        if (field.type === 'checkbox') {
          field.checked = stored === null ? field.defaultChecked : stored === '1';
        } else if (field.tagName === 'SELECT') {
          field.value = stored ?? '';
        } else {
          field.value = stored ?? field.defaultValue;
        }
      }
      setStorageStatus(true);
    } catch {
      setStorageStatus(false);
    }
    fields.forEach(syncPrintValue);
    updateProgress();
  }

  for (const field of fields) {
    const isCheckbox = field.type === 'checkbox';
    const eventName = isCheckbox || field.tagName === 'SELECT' ? 'change' : 'input';
    field.addEventListener(eventName, () => {
      if (isCheckbox) updateProgress();
      syncPrintValue(field);
      try {
        const value = isCheckbox ? (field.checked ? '1' : '0') : field.value;
        localStorage.setItem(prefix + field.dataset.diagnosisKey, value);
        setStorageStatus(true);
      } catch {
        setStorageStatus(false);
      }
    });
  }

  root.classList.add('is-interactive');
  restoreFields();
  window.addEventListener('pageshow', restoreFields);
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key.startsWith(prefix)) restoreFields();
  });
}

setupDiagnosisChecklist();


const carol = document.querySelector('#christmas-audio');
const carolPlay = document.querySelector('#carol-play');
const carolError = document.querySelector('#carol-error');

if (carol && carolPlay && carolError) {
  function updateCarolButton() {
    carolPlay.textContent = carol.paused ? '캐럴 재생' : '캐럴 일시정지';
  }

  for (const event of ['play', 'pause', 'ended']) {
    carol.addEventListener(event, updateCarolButton);
  }

  carolPlay.addEventListener('click', async () => {
    carolError.hidden = true;
    if (!carol.paused) {
      carol.pause();
      return;
    }
    try {
      await carol.play();
    } catch (error) {
      if (error.name !== 'AbortError') carolError.hidden = false;
    }
  });

  carol.hidden = true;
  carolPlay.hidden = false;
}

const christmasCard = document.querySelector('#christmas-card');
const fireplaceButton = document.querySelector('#fireplace-motion');

if (christmasCard && fireplaceButton) {
  function setFireplaceMotion(playing) {
    christmasCard.dataset.motion = playing ? 'playing' : 'paused';
    fireplaceButton.textContent = playing ? '화면 일시정지' : '화면 재생';
  }

  fireplaceButton.addEventListener('click', () => {
    setFireplaceMotion(christmasCard.dataset.motion !== 'playing');
  });
  motionPreference.addEventListener('change', (event) => setFireplaceMotion(!event.matches));
  setFireplaceMotion(!motionPreference.matches);
  fireplaceButton.hidden = false;
}
