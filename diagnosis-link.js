const diagnosisLink = (() => {
  const storageKey = 'nokwon:field-diagnosis:01';
  const recordIdHeader = '현장진단 기록 ID';
  const checkStatuses = { pending: '미점검', ok: '확인 완료', issue: '개선 필요', request: '자료 요청', na: '해당 없음' };
  const groupFields = ['date','product','lot','material','method','position','equipment','operator','shift','wps','temperature','humidity','wind','consumable','storage','inspectionBasis','deliveryBundle','pointClass'];
  const quantityFields = ['inspected','rejects','porosity','crack','leak','other'];
  const numericFields = new Set(['temperature','humidity','wind','productionPoints','jointInspected','jointRejects',...quantityFields]);
  const text = value => String(value ?? '').trim();
  const filled = record => Object.entries(record || {}).some(([key,value]) => !key.startsWith('_') && text(value));
  const rows = (snapshot,id) => Array.isArray(snapshot.forms?.[id]) ? snapshot.forms[id].filter(filled) : [];
  const normalized = (key,value) => numericFields.has(key) && text(value) && Number.isFinite(Number(value)) ? String(Number(value)) : text(value);
  const signature = (record,fields) => JSON.stringify(fields.map(key => normalized(key,record[key])));
  const groupKey = record => ['date','product','lot'].every(key => text(record[key])) ? signature(record,groupFields) : '';
  const baseKey = record => ['date','product','lot'].every(key => text(record[key])) ? signature(record,['date','product','lot']) : '';
  function possibleOverlap(left,right) {
    const key = baseKey(left);
    return Boolean(key && key === baseKey(right) && groupFields.every(field => {
      const a = normalized(field,left[field]), b = normalized(field,right[field]);
      return !a || !b || a === b;
    }));
  }
  function validationIssue(record) {
    const validCount = key => text(record[key]) && Number.isSafeInteger(Number(record[key])) && Number(record[key]) >= 0;
    if (!groupKey(record)) return '일자·품번·LOT 확인';
    if (!validCount('inspected') || Number(record.inspected) === 0 || !validCount('rejects')) return '검사 대상 제품수(1개 이상)·불합격 제품수 확인';
    if (Number(record.rejects) > Number(record.inspected)) return '검사수보다 많은 불합격 제품수 확인';
    if (quantityFields.slice(2).some(key => text(record[key]) && !validCount(key))) return '결함 건수는 0 이상 정수로 확인';
    if (Number(record.rejects) === 0 && quantityFields.slice(2).some(key => Number(record[key]) > 0)) return '불합격수 0개·결함 건수 집계 기준 확인';
    if (text(record.humidity) && (!Number.isFinite(Number(record.humidity)) || Number(record.humidity) < 0 || Number(record.humidity) > 100)) return '상대습도 0~100% 값 확인';
    if (text(record.wind) && (!Number.isFinite(Number(record.wind)) || Number(record.wind) < 0)) return '풍속 0 이상 값 확인';
    if (text(record.memo).includes('[가상 예시]')) return '가상 예시 제외';
    return '';
  }
  const fieldId = () => 'FD-' + (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
  function read() {
    try { const snapshot = JSON.parse(localStorage.getItem(storageKey) || '{}'); return { visit: {}, forms: {}, checks: {}, ...snapshot }; }
    catch { return { visit: {}, forms: {}, checks: {}, error: true }; }
  }
  function weldMerge(snapshot,manual = [],validateManual = () => null) {
    const linked = rows(snapshot,'weld-summary').map((record,index) => ({ record, index, key: groupKey(record), status: 'pending', result: null }));
    const groups = new Map();
    for (const row of linked) {
      const issue = validationIssue(row.record);
      if (issue) { row.status = issue; continue; }
      row.result = {...row.record, inspected:Number(row.record.inspected), rejects:Number(row.record.rejects)};
      const group = groups.get(row.key) || []; group.push(row); groups.set(row.key,group);
    }
    const candidates = [];
    for (const group of groups.values()) {
      const values = new Set(group.map(row => signature(row.record,[...quantityFields,'productionPoints','jointInspected','jointRejects','improvementId','phase'])));
      if (values.size > 1) { for (const row of group) row.status = '동일 조건 수량 충돌 · 보류'; continue; }
      group[0].status = '자동 반영'; candidates.push(group[0]);
      for (const row of group.slice(1)) row.status = '동일 집계 중복 제외';
    }
    const ambiguous = new Set();
    const groupRepresentatives = [...groups.values()].map(group => group[0]);
    for (const [index,left] of groupRepresentatives.entries()) {
      for (const right of groupRepresentatives.slice(index + 1)) {
        if (possibleOverlap(left.record,right.record)) { ambiguous.add(left.key); ambiguous.add(right.key); }
      }
    }
    for (const row of linked) if (ambiguous.has(row.key) && row.result) row.status = '동일 LOT 조건 미기재 · 보류';
    const accepted = candidates.filter(row => !ambiguous.has(row.key));
    const linkedIds = new Set(linked.map(row => text(row.record._linkId)).filter(Boolean));
    const manualStatus = new Map(), manualValid = [];
    for (const [index,record] of manual.entries()) {
      const result = validateManual(record); if (!result) continue;
      const overlap = groupRepresentatives.find(row => possibleOverlap(row.record,record));
      if ((text(record._linkId) && linkedIds.has(text(record._linkId))) || overlap) {
        const same = accepted.find(row => row.key === overlap?.key || (record._linkId && row.record._linkId === record._linkId));
        manualStatus.set(index,!same && overlap ? '현장 집계 충돌 · 보류' : same && signature(same.record,quantityFields) !== signature(record,quantityFields) ? '현장 집계 우선 · 수량 차이 확인' : '현장 원본 연계 · 중복 제외');
        continue;
      }
      manualValid.push(result);
    }
    return { linked, accepted, manualStatus, valid: [...manualValid,...accepted.map(row => row.result)], manualCount: manualValid.length };
  }
  return { storageKey, recordIdHeader, checkStatuses, filled, text, rows, read, groupKey, baseKey, fieldId, validationIssue, weldMerge };
})();
