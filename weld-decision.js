const weldDecision = (() => {
  const text = diagnosisLink.text;
  const validNumber = (value,min,max=Infinity) => text(value) !== '' && Number.isFinite(Number(value)) && Number(value)>=min && Number(value)<=max;
  const validCount = (value,min=0) => validNumber(value,min) && Number.isSafeInteger(Number(value));
  const dateValid = value => /^\d{4}-\d{2}-\d{2}$/u.test(text(value));
  const sum = (rows,key) => rows.reduce((total,row)=>total+Number(row[key]||0),0);
  const rate = (failed,total) => total ? failed/total*100 : 0;
  const fmt = value => Number(value).toLocaleString('ko-KR',{maximumFractionDigits:3});
  const pct = value => `${fmt(value)}%`;
  const pp = value => `${value>0?'+':''}${fmt(value)}%p`;
  const join = (...values) => values.map(text).filter(Boolean).join(' · ');
  const totals = rows => ({ inspected:sum(rows,'inspected'), rejects:sum(rows,'rejects'), records:rows.length, lots:new Set(rows.filter(row=>diagnosisLink.baseKey(row)).map(row=>JSON.stringify([row.product,row.lot]))).size });
  const stats = rows => {const value=totals(rows);return {...value,rate:rate(value.rejects,value.inspected)};};
  const types = [['porosity','기공',['shield','consumables']],['crack','크랙',['crack']],['leak','누설',['leak']],['other','기타',['data']]];
  const causes = {
    shield:{name:'보호가스·작업환경 점검',checks:['W10','W11'],action:'용접 위치별 환경 실측과 보호가스 공급계통 점검을 작업 전 표준절차에 반영합니다. 승인 기준에 따른 점검·조치 후 대표 품목을 재검사합니다.',metric:'기공·누설 발생건수, 제품 불량률, 용접 위치별 환경 기록'},
    consumables:{name:'모재 표면·소모재 관리',checks:['W04','W05','W06'],action:'강재·알루미늄별 승인 기준 및 소모재 식별·보관·불출·표면 준비를 점검표로 정리합니다. 소재/LOT 이력과 동일 품목 검사 결과를 대조합니다.',metric:'재질·소모재 LOT별 기공 건수, 보관·불출 기록 완결성'},
    crack:{name:'크랙 발생 위치·절차 검증',checks:['W03','W04','W07','W12','W13'],action:'크랙 위치·발견시점과 모재, WPS, 조립·가접·치구 이력을 수집합니다. 품질 책임자와 자격을 갖춘 전문가가 검토한 승인 개선안을 재검증합니다.',metric:'크랙 반복 LOT 수, 승인 검사 결과 및 재작업 이력'},
    fitup:{name:'용접 자세·조립/가접·지그 개선',checks:['W07','W08','W09'],action:'소형·대형 배관과 접합부 위치, 승인 맞춤·가접 기준을 확인하고 지그/포지셔너 또는 부분자동화 적용 후보를 대표 품목으로 검증합니다.',metric:'동일 품목의 검사 접합부 불량률, 셋업 및 작업시간, 품질 승인'},
    procedure:{name:'작업자·설비·용접절차 개선',checks:['W08','W09','W12','W15'],action:'같은 품번·모재·자세·설비 조건에서 작업자별 차이를 대조하고 승인 작업범위와 표준절차 준수, 교차교육 및 로봇·자동 TIG 활용을 검토합니다.',metric:'동일 조건 제품 불량률, 작업자별 목표역량·재평가 결과'},
    leak:{name:'누설 검사·재시험 역추적',checks:['W03','W13','W14'],action:'누설 위치와 승인 검사기준·성적서, 제품/접합부번호, 재작업·재시험 이력을 연결하여 결함 위치 및 반복성을 검증합니다.',metric:'최초검사 누설 불합격 건수, 재시험 이력, 접합부 연결률'},
    data:{name:'LOT·납품 묶음·포인트 및 집계 기준 정비',checks:['W01','W02','W03','W14','W15','W16'],action:'작업지시·재료 LOT·제품·접합부·납품 묶음 식별번호를 대조하고 최초 검사 제품수와 접합부 수, 생산 포인트 정의를 기업과 확정합니다.',metric:'근거 연결률, 유형·검사 분모 기록 완결성, 중복/누락 집계'},
  };
  const factorDefs = [
    ['humidity','상대습도','shield'],['wind','풍속','shield'],['operator','작업자 코드','procedure'],['material','모재(강재·알루미늄 등)','consumables'],['storage','소모재 보관상태','consumables'],['consumable','소모재 LOT','consumables'],['method','용접방식','procedure'],['equipment','설비','procedure'],['position','작업 구분·용접 자세','fitup'],['pointClass','용접 포인트 구분','fitup'],['wps','WPS·프로그램','procedure'],['shift','교대·시간대','procedure'],
  ];
  function factorValue(row,key,settings) {
    const value=row[key];
    if(key==='humidity'||key==='wind') {
      if(!validNumber(value,0,key==='humidity'?100:Infinity))return '';
      const limit=key==='humidity'?settings.humidity:settings.wind, unit=key==='humidity'?'%':'m/s';
      return Number(value)>=limit?`${limit}${unit} 이상`:`${limit}${unit} 미만`;
    }
    const label=text(value);
    return label && !['미확인','미기재','미측정','미해당'].includes(label) ? label : '';
  }
  function controlKey(row,factor,settings) {
    const control=['product','material','method','position','equipment','wps','inspectionBasis','operator','humidity','wind','storage'].filter(key=>key!==factor);
    const values=control.map(key=>factorValue(row,key,settings));
    const optional=['shift','consumable','pointClass','improvementId','phase'].filter(key=>key!==factor).map(key=>factorValue(row,key,settings)||'미기재');
    return values.every(Boolean)?JSON.stringify([...values,...optional]):'';
  }
  function collectBy(rows,getKey) {
    const groups=new Map();
    for(const row of rows){const key=getKey(row);if(!key)continue;const group=groups.get(key)||[];group.push(row);groups.set(key,group);}
    return groups;
  }
  function matchedPair(a,b,controlsA,controlsB,minimum) {
    const keys=[...controlsA.keys()].filter(key=>controlsB.has(key));
    if(!keys.length)return null;
    const left=keys.flatMap(key=>controlsA.get(key)),right=keys.flatMap(key=>controlsB.get(key));
    const sa=stats(left),sb=stats(right);let weightedA=0,weightedB=0,total=0;
    for(const key of keys){const x=stats(controlsA.get(key)),y=stats(controlsB.get(key)),weight=x.inspected+y.inspected;weightedA+=x.rate*weight;weightedB+=y.rate*weight;total+=weight;}
    const ar=weightedA/total,br=weightedB/total;
    const high=ar>=br?{label:a,stats:sa,adjusted:ar}:{label:b,stats:sb,adjusted:br};
    const low=ar>=br?{label:b,stats:sb,adjusted:br}:{label:a,stats:sa,adjusted:ar};
    return {high,low,gap:Math.abs(ar-br),strata:keys.length,adequate:sa.inspected>=minimum&&sb.inspected>=minimum&&sa.lots>=2&&sb.lots>=2};
  }
  function analyzeFactor(records,definition,settings) {
    const [key,label,cause]=definition,groups=collectBy(records,row=>factorValue(row,key,settings));
    const values=[...groups].map(([name,rows])=>({label:name,stats:stats(rows),controls:collectBy(rows,row=>controlKey(row,key,settings))})).sort((a,b)=>b.stats.rate-a.stats.rate||b.stats.inspected-a.stats.inspected);
    let matched=null;
    for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){
      const a=values[i],b=values[j],pair=matchedPair(a.label,b.label,a.controls,b.controls,settings.minimum);
      if(pair && (!matched || Number(pair.adequate)>Number(matched.adequate) || (pair.adequate===matched.adequate && pair.gap>matched.gap)))matched=pair;
    }
    const raw=values.length>=2?{high:values[0],low:values.at(-1),gap:values[0].stats.rate-values.at(-1).stats.rate}:null;
    return {key,label,cause,values,raw,matched,covered:[...groups.values()].flat().length,missing:records.length-[...groups.values()].flat().length};
  }
  function defectRepeat(records,snapshot) {
    const traces=diagnosisLink.rows(snapshot,'weld-trace');
    const events=types.map(([key,label,cause])=>{
      const found=records.filter(row=>validCount(row[key])&&Number(row[key])>0);
      const repeats=new Set(found.filter(row=>diagnosisLink.baseKey(row)).map(row=>JSON.stringify([row.product,row.lot])));
      const dates=new Set(found.map(row=>text(row.date)).filter(dateValid));
      return {key,label,cause,events:sum(found,key),lots:repeats.size,dates:dates.size,classified:records.filter(row=>validCount(row[key])).length,trace:traces.filter(row=>row.category===label&&row.result==='불합격').length};
    });
    const total=events.reduce((n,row)=>n+row.events,0);
    return events.map(row=>({...row,share:rate(row.events,total)})).sort((a,b)=>b.events-a.events);
  }
  function makeActions(snapshot,causeState,repeats,factors,records) {
    const result=[];
    for(const [id,definition] of Object.entries(causes)){
      const proof=causeState[id]||{},issue=definition.checks.filter(key=>snapshot.checks?.[key]?.status==='issue');
      const verified=proof.status==='verified'&&text(proof.proof);
      const defects=repeats.filter(row=>row.events&&row.cause.includes(id));
      const controlled=factors.filter(row=>row.cause===id&&row.matched?.gap>0).sort((a,b)=>Number(b.matched.adequate)-Number(a.matched.adequate)||b.matched.gap-a.matched.gap);
      const exploratory=factors.filter(row=>row.cause===id&&row.raw?.gap>0&&!row.matched?.adequate).sort((a,b)=>b.raw.gap-a.raw.gap);
      const controlledPair=controlled[0]?.matched;
      const strong=controlledPair?.adequate;
      const repeated=defects.some(row=>row.lots>=2);
      const evidence=[];
      if(verified)evidence.push(`검증표 근거: ${proof.proof}`);
      if(issue.length)evidence.push(`현장 개선 필요 ${issue.map(key=>join(key,snapshot.checks[key].evidence)).join(' / ')}`);
      if(defects.length)evidence.push(defects.map(row=>`${row.label} ${row.events}건 · ${row.lots}개 품번-LOT`).join(' / '));
      if(controlledPair)evidence.push(`${controlled[0].label} 동일 기록조건 ${fmt(controlledPair.gap)}%p 차이 (${controlledPair.strata}개 조건 · ${controlledPair.adequate?'표본 기준 충족':'추가 표본 필요'})`);
      else if(exploratory.length)evidence.push(`${exploratory[0].label} 단순 층별 ${fmt(exploratory[0].raw.gap)}%p 차이 · 비교 조건 보완`);
      const incomplete=id==='data'&&records.some(row=>!text(row.inspectionBasis)||!text(row.deliveryBundle)||!text(row.position)||!types.slice(0,3).every(([key])=>validCount(row[key])));
      if(incomplete)evidence.push('검사 기준·납품 묶음·자세 또는 결함유형 기록 보완 필요');
      if(!evidence.length)continue;
      const tier=verified?0:issue.length||strong?1:repeated?2:defects.length||controlledPair?3:4;
      const state=verified?'검증 근거 입력 · 담당자 판정':tier<=1?'우선 검증·현장 조치 협의':tier===2?'반복 불량 우선 추적':'추가 자료·조건 비교';
      result.push({id,name:definition.name,tier,state,evidence:evidence.join('\n'),action:definition.action,metric:definition.metric,events:defects.reduce((n,row)=>n+row.events,0),gap:controlledPair?.gap||0});
    }
    return result.sort((a,b)=>a.tier-b.tier||b.events-a.events||b.gap-a.gap);
  }
  function effectKey(row) {
    const keys=['product','material','position','inspectionBasis'];
    const values=keys.map(key=>factorValue(row,key,{}));
    return values.every(Boolean)?JSON.stringify(values):'';
  }
  const jointValid = row => validCount(row.jointInspected,1)&&validCount(row.jointRejects)&&Number(row.jointRejects)<=Number(row.jointInspected);
  function analyzeEffect(records,id) {
    const tagged=records.filter(row=>text(row.improvementId)===id && ['개선 전','개선 후'].includes(row.phase));
    const before=tagged.filter(row=>row.phase==='개선 전'),after=tagged.filter(row=>row.phase==='개선 후');
    const beforeGroups=collectBy(before,effectKey),afterGroups=collectBy(after,effectKey),pairs=[],held=[];
    for(const key of new Set([...beforeGroups.keys(),...afterGroups.keys()])){
      const b=beforeGroups.get(key)||[],a=afterGroups.get(key)||[];
      const label=JSON.parse(key).join(' · ');
      if(!a.length||!b.length){held.push([label,b.length,a.length,'개선 전·후 동일 조건 모두 필요']);continue;}
      const beforeDates=b.map(row=>text(row.date)).sort(), afterDates=a.map(row=>text(row.date)).sort();
      if(![...beforeDates,...afterDates].every(dateValid)||beforeDates.at(-1)>=afterDates[0]){held.push([label,b.length,a.length,'개선 전후 날짜 중복 또는 순서 확인']);continue;}
      const bs=stats(b),as=stats(a), diffs=['method','equipment','wps','operator','pointClass','storage'].filter(field=>JSON.stringify([...new Set(b.map(row=>text(row[field])))].sort())!==JSON.stringify([...new Set(a.map(row=>text(row[field])))].sort()));
      pairs.push({key,label,before:b,after:a,bs,as,delta:bs.rate-as.rate,diffs,beforeDates,afterDates});
    }
    const matchedBefore=pairs.flatMap(pair=>pair.before),matchedAfter=pairs.flatMap(pair=>pair.after);
    const bs=stats(matchedBefore),as=stats(matchedAfter);
    const standardizedAfter=bs.inspected?pairs.reduce((total,pair)=>total+pair.as.rate*pair.bs.inspected,0)/bs.inspected:null;
    const jointPairs=pairs.filter(pair=>[...pair.before,...pair.after].every(jointValid));
    const jointBefore=jointPairs.flatMap(pair=>pair.before),jointAfter=jointPairs.flatMap(pair=>pair.after);
    const joints=jointPairs.length?{before:{inspected:sum(jointBefore,'jointInspected'),rejects:sum(jointBefore,'jointRejects')},after:{inspected:sum(jointAfter,'jointInspected'),rejects:sum(jointAfter,'jointRejects')},pairs:jointPairs.length}:null;
    const defectEffects=types.map(([key,label])=>{const usable=pairs.filter(pair=>[...pair.before,...pair.after].every(row=>validCount(row[key])));const b=usable.flatMap(pair=>pair.before),a=usable.flatMap(pair=>pair.after);return {label,pairs:usable.length,bEvents:sum(b,key),aEvents:sum(a,key),bRate:rate(sum(b,key),sum(b,'inspected')),aRate:rate(sum(a,key),sum(a,'inspected'))};});
    return {before,after,pairs,held,missing:tagged.filter(row=>!effectKey(row)).length,bs,as,standardizedAfter,delta:standardizedAfter===null?null:bs.rate-standardizedAfter,relative:standardizedAfter===null||bs.rate===0?null:(bs.rate-standardizedAfter)/bs.rate*100,joints,defectEffects};
  }
  function analyze(records,snapshot,causeState,settings) {
    const repeats=defectRepeat(records,snapshot),factors=factorDefs.map(definition=>analyzeFactor(records,definition,settings));
    return {repeats,factors,actions:makeActions(snapshot,causeState,repeats,factors,records),stats:stats(records),ids:[...new Set(records.map(row=>text(row.improvementId)).filter(Boolean))].sort()};
  }
  return { analyze,analyzeEffect,stats,rate,fmt,pct,pp,join,validCount,validNumber,jointValid };
})();
