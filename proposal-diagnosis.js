const proposalDiagnosis = (() => {
  const byId = id => document.getElementById(id);
  const { rows, text, checkStatuses, baseKey } = diagnosisLink;
  const count = value => Number(value).toLocaleString('ko-KR',{maximumFractionDigits:3});
  const pct = (failed,total) => total ? `${count(failed / total * 100)}%` : '미입력';
  const join = (...values) => values.map(text).filter(Boolean).join(' · ');
  const show = (id,value) => { byId(id).textContent = value; };
  const checks = new Map(fieldDiagnosis.sections.flatMap(section => section.checks.map(([id,,title]) => [id,title])));
  const causeChecks = { shield:['W10','W11','W12'], consumables:['W04','W05','W06'], crack:['W03','W04','W07','W12','W13'], fitup:['W07','W08','W09'], procedure:['W08','W09','W12','W15'], leak:['W03','W13','W14'], data:['W01','W02','W03','W14','W15','W16'] };
  const readinessChecks = { level:['S01'], application:['S02'], systems:['S03','S04','S08','S09'], defect:['W02','W03','W13','W14','S06','S11'], equipment:['S05','S06','S07'], people:['P01','P02','P13','P14'], supplier:['S07','S10','S12'], budget:['S02','S11','S13'] };
  const skills = ['도면·WPS','자재·소모재','조립·가접','수동 TIG','로봇·자동 TIG','검사·불량','실적·이력','교육·개선'];
  const evaluated = value => ['1','2','3','4'].includes(text(value));
  const dated = date => /^\d{4}-\d{2}-\d{2}$/u.test(text(date));

  function metricCards(id,items) {
    const root = byId(id); root.replaceChildren();
    for (const [label,value] of items) { const card=document.createElement('div'), title=document.createElement('span'), number=document.createElement('strong'); title.textContent=label; number.textContent=value; card.append(title,number); root.append(card); }
  }
  function renderTable(id,headers,records,empty,options = {}) {
    const root = byId(id); root.replaceChildren();
    if (!records.length) { const message=document.createElement('p'); message.className='analysis-empty'; message.textContent=empty; root.append(message); return; }
    const wrap=document.createElement('div'); wrap.className='plan-table-wrap linked-table-wrap';
    const table=document.createElement('table'); table.className='plan-table linked-table';
    const head=document.createElement('thead'), header=document.createElement('tr');
    for (const label of headers) { const cell=document.createElement('th'); cell.scope='col'; cell.textContent=label; header.append(cell); }
    head.append(header); table.append(head);
    const body=document.createElement('tbody');
    for (const record of records) {
      const row=document.createElement('tr');
      for (const [index,value] of record.entries()) {
        const cell=document.createElement('td'); cell.textContent=text(value) || '—';
        if (index === options.statusColumn) { cell.className = /자동 반영|대조 완료|목표 도달/.test(text(value)) ? 'link-ok' : 'link-pending'; }
        row.append(cell);
      }
      body.append(row);
    }
    table.append(body); wrap.append(table); root.append(wrap);
  }
  function recordedChecks(snapshot,ids) {
    return ids.flatMap(id => { const entry=snapshot.checks?.[id] || {}; const status=entry.status || 'pending'; return status !== 'pending' || [entry.evidence,entry.action,entry.owner,entry.due].some(text) ? [[id,checks.get(id),checkStatuses[status] || status,entry.evidence,entry.action,join(entry.owner,entry.due)]] : []; });
  }
  function checkTable(id,snapshot,section) {
    renderTable(id,['점검번호','점검항목','진단 판정','확인 결과·증빙','후속 조치','담당·기한'],recordedChecks(snapshot,section.checks.map(([id])=>id)),'현장에 기록된 점검 결과가 이곳에 표시됩니다.');
  }
  function renderEvidence(container,ids,snapshot,related = []) {
    container.querySelector('.linked-evidence')?.remove();
    const records=recordedChecks(snapshot,ids);
    const node=document.createElement('div'); node.className='linked-evidence';
    const heading=document.createElement('strong'); heading.textContent=`현장진단 연결 근거 · ${records.length}/${ids.length}개 기록`; node.append(heading);
    if (records.length) {
      const list=document.createElement('ul');
      for (const [id,title,status,evidence,action,owner] of records) { const li=document.createElement('li'); li.textContent=join(`${id} ${title} (${status})`,evidence,action && `후속 ${action}`,owner); list.append(li); }
      node.append(list);
    }
    if (related.length) {
      const detail=document.createElement('p'); detail.textContent=`관련 접합부 조사 ${related.length}건 · ${related.map(record=>join(record.point || record.id || record.product,record.category,record.hypothesis || record.proof)).join(' / ')}`; node.append(detail);
    }
    const link=document.createElement('a'); link.href='field-diagnosis.html?v=weld-examples-01#'+(ids[0].startsWith('W')?'welding':ids[0].startsWith('P')?'workforce':'factory'); link.textContent='현장 원본 확인'; node.append(link); container.append(node);
  }
  function weldRows(snapshot,merged) {
    const headers=['기록','일자 / 품번 / LOT·납품 묶음','모재·방식·자세','작업자 / 설비','습도·풍속·보관','검사 기준·구분','검사수 / 불합격수','불량률','기공 / 크랙 / 누설','개선과제·전후','반영상태'];
    const data=merged.linked.map(({record,index,result,status})=>[index+1,join(record.date,record.product,record.lot,record.deliveryBundle),join(record.material,record.method,record.position),join(record.operator,record.equipment),join(text(record.humidity)&&`${record.humidity}%`,text(record.wind)&&`${record.wind}m/s`,record.storage),record.inspectionBasis,join(record.inspected,record.rejects),result ? pct(result.rejects,result.inspected):'',join(record.porosity,record.crack,record.leak),join(record.improvementId,record.phase),status]);
    show('linked-weld-total',`${merged.linked.length}건`); show('linked-weld-included',`${merged.accepted.length}건`); show('linked-weld-held',`${merged.linked.length-merged.accepted.length}건`); show('linked-weld-manual',`${merged.manualStatus.size}건`);
    renderTable('linked-weld-rows',headers,data,'현장진단 01-A 용접·검사 실적 집계표에 입력하면 이곳에 자동 표시됩니다.',{statusColumn:10});
    checkTable('linked-weld-checks',snapshot,fieldDiagnosis.sections[0]);
    const conflict=[...merged.manualStatus.values()].filter(status=>status.includes('수량 차이')||status.includes('충돌')).length;
    show('linked-weld-overlap',merged.manualStatus.size ? `직접 입력/CSV 중복 후보 ${merged.manualStatus.size}건을 합산에서 제외했습니다.${conflict ? ` 수량 차이 또는 충돌 ${conflict}건의 원본을 대조하세요.` : ''} 직접 입력 원본은 보관되어 있습니다.`:'현장 자료와 직접 입력 기록의 중복 여부를 자동 확인합니다.');
    const definition=fieldDiagnosis.sections[0].forms[0].fields;
    return [[...definition.map(([,label])=>label),diagnosisLink.recordIdHeader,'반영상태'],...merged.linked.map(({record,status})=>[...definition.map(([key])=>record[key]??''),record._linkId||'',status])];
  }
  function traceRows(snapshot,merged) {
    const records=rows(snapshot,'weld-trace');
    const results=records.map(record=>{
      const key=baseKey(record);
      const matches=key ? merged.accepted.filter(({record:group})=>baseKey(group)===key && (!text(record.operatorCode)||text(group.operator)===text(record.operatorCode)) && (!text(record.equipmentCode)||text(group.equipment)===text(record.equipmentCode))) : [];
      const status=!key?'검사일·품번·LOT 확인':matches.length===1?'집계 후보 1건':matches.length>1?'복수 집계 후보 · 조건 확인':'연계 집계 미확인';
      return {record,matches,status};
    });
    const matched=results.filter(item=>item.matches.length===1).length;
    show('linked-trace-total',`${records.length}건`);show('linked-trace-failed',`${records.filter(record=>record.result==='불합격').length}건`);show('linked-trace-matched',`${matched}건`);show('linked-trace-pending',`${records.length-matched}건`);
    renderTable('linked-trace-rows',['검사일·품번·LOT','제품/접합부','판정·결함','작업·설비·환경','검사·원인 가설 근거','조치·재시험','집계 대조'],results.map(({record,status})=>[join(record.date,record.product,record.lot,record.id),record.point,join(record.result,record.category,record.type),join(record.material,record.process,record.operatorCode,record.operator,record.equipmentCode,record.equipment,record.input,record.environment),join(record.proof,record.hypothesis),join(record.action,record.owner),status]),'현장진단 01-B 개별 용접 접합부·불량 추적표에 입력하면 자동 표시됩니다.',{statusColumn:6});
    for (const [id,ids] of Object.entries(causeChecks)) {
      const container=document.querySelector(`[data-cause-id="${id}"]`); if (!container) continue;
      const category={shield:'기공',consumables:'기공',crack:'크랙',leak:'누설'}[id];
      const related=category ? records.filter(record=>record.category===category || record.category==='복합') : [];
      renderEvidence(container,ids,snapshot,related);
    }
    const definition=fieldDiagnosis.sections[0].forms[1].fields;
    return [[...definition.map(([,label])=>label),'집계 대조 상태','집계 후보 수'],...results.map(({record,status,matches})=>[...definition.map(([key])=>record[key]??''),status,matches.length])];
  }
  function skillRows(snapshot) {
    const roster=rows(snapshot,'worker-roster'), observations=rows(snapshot,'worker-observation');
    const workers=[...new Set([...roster,...observations].map(row=>text(row.worker)).filter(Boolean))].sort();
    const groups=new Map(), invalid=[], originalResults=new Map();
    for (const row of observations) {
      const reviewValid=dated(row.reviewDate) && dated(row.date) && row.reviewDate>=row.date && evaluated(row.reviewLevel);
      const record={...row, original:row, effectiveDate:reviewValid?row.reviewDate:row.date, effectiveLevel:reviewValid?row.reviewLevel:row.level};
      if (!text(row.worker)||!skills.includes(row.skill)||!dated(record.effectiveDate)) { invalid.push(record); originalResults.set(row,'작업자 코드·역량·평가일 확인'); continue; }
      const key=JSON.stringify([text(row.worker),row.skill]);const group=groups.get(key)||[];group.push(record);groups.set(key,group);
    }
    const latest=new Map();
    for (const [key,group] of groups) {
      const date=group.map(row=>row.effectiveDate).sort().at(-1), current=group.filter(row=>row.effectiveDate===date);
      const levels=new Set(current.map(row=>join(row.target,row.effectiveLevel)));
      const row=current[0];let status='목표·평가 확인';
      if(levels.size>1)status='동일일 평가 충돌';
      else if(row.target==='미해당'||row.effectiveLevel==='미해당')status='미해당';
      else if(evaluated(row.target)&&evaluated(row.effectiveLevel))status=Number(row.effectiveLevel)<Number(row.target)?'교육 필요':'목표 도달';
      latest.set(key,{...row,status});
      for (const item of group) originalResults.set(item.original,item.effectiveDate===date ? status : '이전 관찰 이력');
    }
    const decisions=[...latest.values()];
    const compared=decisions.filter(row=>['교육 필요','목표 도달'].includes(row.status));const gaps=compared.filter(row=>row.status==='교육 필요');
    metricCards('linked-skill-metrics',[['작업자 코드',`${workers.length}명`],['관찰 기록',`${observations.length}건`],['목표 비교 가능',`${compared.length}개`],['목표 미달',`${gaps.length}개`]]);
    const summaries=workers.map(worker=>[worker, ...skills.map(skill=>{const row=latest.get(JSON.stringify([worker,skill]));return row ? join(`${row.effectiveLevel||'미평가'}/${row.target||'미확인'}`,row.status) : '미평가';}), gaps.filter(row=>text(row.worker)===worker).length+'개']);
    renderTable('linked-skill-results',['작업자 코드',...skills,'교육 필요'],summaries,'작업자 직무 또는 역량 관찰 자료를 저장하면 자동 표시됩니다.');
    renderTable('linked-roster',['확인일 / 작업자','직무·교대','작업명·승인범위','자격·설비·경험','교육/대체업무·근거'],roster.map(row=>[join(row.date,row.worker),join(row.role,row.shift),join(row.task,row.material),join(row.qualification,row.equipment,row.experience),join(row.training,row.backup,row.proof)]),'현장 직무·승인범위 조사자료가 없습니다.');
    const obsRows=[...decisions,...invalid.map(row=>({...row,status:'작업자 코드·역량·평가일 확인'}))].map(row=>[row.worker,row.skill,join(row.role,row.product,row.condition),row.effectiveDate,join(row.effectiveLevel,row.target),row.status,join(row.evidence,row.assessor),join(row.gap,row.mentor,row.due,row.review)]);
    const obsHeaders=['작업자','역량','직무·관찰 조건','최근 평가일','평가 / 목표','판정','평가 근거','교육·재평가'];
    renderTable('linked-observations',obsHeaders,obsRows,'현장 역량 관찰기록이 없습니다.',{statusColumn:5});
    checkTable('linked-skill-checks',snapshot,fieldDiagnosis.sections[1]);
    // Keep every original observation in the export; the table above identifies the latest evaluation per worker and skill.
    const form=fieldDiagnosis.sections[1].forms[1].fields;
    return [[...form.map(([,label])=>label),'최근 평가 집계 상태'],...observations.map(row=>[...form.map(([key])=>row[key]??''),originalResults.get(row) || '평가 정보 확인'])];
  }
  function factoryRows(snapshot,merged) {
    const assets=rows(snapshot,'factory-assets'), requirements=rows(snapshot,'factory-requirements');
    const inspected=merged.valid.reduce((sum,row)=>sum+row.inspected,0), rejects=merged.valid.reduce((sum,row)=>sum+row.rejects,0);
    const entered=recordedChecks(snapshot,fieldDiagnosis.sections[2].checks.map(([id])=>id)).length;
    metricCards('linked-factory-metrics',[['설비·시스템 조사',`${assets.length}건`],['요구기능·KPI 조사',`${requirements.length}건`],['사업 진단 기록',`${entered}/13건`],['용접 제품 불량률',inspected?`${pct(rejects,inspected)} (${count(rejects)}/${count(inspected)})`:'미입력']]);
    const assetRows=assets.map(row=>[join(row.date,row.asset),join(row.process,row.model),row.current,join(row.signals,row.link,row.identifier),join(row.proof,row.constraints),join(row.owner,row.followup)]);
    const reqRows=requirements.map(row=>[join(row.date,row.code,row.process),row.asis,join(row.tobe,row.priority),join(row.kpi,row.baseline,row.target),join(row.data,row.poc,row.cost),row.owner]);
    renderTable('linked-assets',['조사일·설비','공정·모델','현행 기능','수집 신호·연계키','근거·제약','담당·후속조치'],assetRows,'현장진단 03-A 설비·시스템 조사자료가 없습니다.');
    renderTable('linked-requirements',['협의일·개선ID·공정','AS-IS 요구','TO-BE·우선순위','KPI·기준값·목표','데이터·PoC·사업비','담당·기한'],reqRows,'현장진단 03-B 개선 요구·KPI 조사자료가 없습니다.');
    for (const [id,ids] of Object.entries(readinessChecks)) {const container=document.querySelector(`[data-readiness-id="${id}"]`);if(container)renderEvidence(container,ids,snapshot);}
    return [['구분','일자·ID·공정','현행/모델','개선/활용','데이터/KPI','증빙/검증','담당·후속조치'],...assetRows.map(row=>['설비·시스템',...row]),...reqRows.map(row=>['개선 요구·KPI',...row]),...recordedChecks(snapshot,fieldDiagnosis.sections[2].checks.map(([id])=>id)).map(([id,title,status,evidence,action,owner])=>['진단 체크리스트',id,title,status,evidence,action,owner]),['용접불량 연계 기준값','','','',inspected?`${pct(rejects,inspected)} (${rejects}/${inspected}개)`:'미입력','','']];
  }
  function overview(snapshot,merged) {
    const visit=snapshot.visit||{};
    show('linked-visit',snapshot.error?'현장진단 저장자료를 읽을 수 없습니다. 저장 상태를 확인하세요.':join(visit.date,visit.round,visit.area,visit.period)||'현장진단 페이지에서 실제 자료를 입력하면 자동 연계됩니다.');
    const root=byId('linked-overview');root.replaceChildren();
    const items=[['01 용접불량개선',`실적 ${merged.accepted.length}건 자동 반영 · 접합부 ${rows(snapshot,'weld-trace').length}건`,'#linked-weld'],['02 인력역량분석',`직무 ${rows(snapshot,'worker-roster').length}건 · 역량 관찰 ${rows(snapshot,'worker-observation').length}건`,'#linked-skills'],['03 스마트공장사업 연계',`설비 ${rows(snapshot,'factory-assets').length}건 · 요구기능 ${rows(snapshot,'factory-requirements').length}건`,'#linked-factory']];
    for (const [title,value,href]of items){const a=document.createElement('a'),heading=document.createElement('strong'),detail=document.createElement('span');a.href=href;heading.textContent=title;detail.textContent=value;a.append(heading,detail);root.append(a);}
  }
  return { overview,weldRows,traceRows,skillRows,factoryRows };
})();
