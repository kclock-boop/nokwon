const weldDocumentExamples = (() => {
  // A fictional continuation of the existing EX-S01 / EX-S02 / EX-A03 analysis examples.
  const improvementId='EX-NW-W01';
  const baseline=proposalExamples.defects.map((row,index)=>({...row,inspected:Number(row.inspected),rejects:Number(row.rejects),inspectionBasis:row.product==='EX-S01'?'EX-QI-S01 최초검사 기준':row.product==='EX-S02'?'EX-QI-S02 최초검사 기준':'EX-QI-A03 시제품 검사 기준',deliveryBundle:`EX-B${String(index+1).padStart(2,'0')}`,pointClass:row.product==='EX-S01'?'소형 1포인트(기업 기준 확인)':'미확인',improvementId:row.product==='EX-S01'?improvementId:'',phase:row.product==='EX-S01'?'개선 전':'일반 관찰'}));
  const after=[
    {date:'2027-01-04',lot:'EX-L09',operator:'EX-W01',humidity:'46',wind:'0.1',rejects:2,porosity:'1',crack:'0',leak:'1'},
    {date:'2027-01-05',lot:'EX-L10',operator:'EX-W01',humidity:'68',wind:'0.2',rejects:3,porosity:'2',crack:'0',leak:'1'},
    {date:'2027-01-06',lot:'EX-L11',operator:'EX-W02',humidity:'49',wind:'0.1',rejects:3,porosity:'2',crack:'0',leak:'1'},
    {date:'2027-01-07',lot:'EX-L12',operator:'EX-W02',humidity:'71',wind:'0.2',rejects:4,porosity:'2',crack:'1',leak:'1'},
  ].map((row,index)=>({...baseline[0],...row,storage:'기준 준수',deliveryBundle:`EX-B${String(index+9).padStart(2,'0')}`,phase:'개선 후',appliedAction:'[가상] 2027-01-03 승인 절차 내 환경·가스 점검 및 재료 보관/불출 체크를 묶어 시범 적용했다고 가정'}));
  const records=[...baseline,...after];
  const snapshot={visit:{date:'2026-12-30',round:'2회차 현장진단 가정',area:'배관 조립·수동/로봇 TIG'},forms:{'weld-trace':[
    {date:'2026-12-21',product:'EX-S01',lot:'EX-L02',point:'EX-P02/J01',result:'불합격',category:'기공',proof:'가상 검사성적 EX-Q02 · 위치 기록 예시'},
    {date:'2026-12-22',product:'EX-S01',lot:'EX-L04',point:'EX-P04/J01',result:'불합격',category:'기공',proof:'가상 검사성적 EX-Q04 · 재작업 이력 대조'},
    {date:'2026-12-24',product:'EX-A03 시제품',lot:'EX-L08',point:'EX-A08/J02',result:'불합격',category:'크랙',proof:'가상 시제품 검사 EX-Q08 · 발견 위치/시점 확인 요청'},
  ]},checks:{
    W05:{status:'issue',evidence:'가상 관찰: EX-C01 보관·불출 확인란 누락 가정'},
    W07:{status:'request',evidence:'가상 관찰: 품목별 지그 및 자세 기준 대조자료 요청'},
    W08:{status:'request',evidence:'가상 관찰: 수동 TIG 및 로봇 운영 승인 작업범위 확인 요청'},
    W10:{status:'issue',evidence:'가상 관찰: TIG 공급계통 점검표를 제품 LOT와 함께 확인할 필요'},
    W11:{status:'issue',evidence:'가상 관찰: EX-S01 환경 실측값과 검사일·작업자 기록 연결 필요'},
    W12:{status:'request',evidence:'가상 관찰: WPS·프로그램 참조 개정번호 자료 요청'},
    W14:{status:'issue',evidence:'가상 관찰: 최초 검사와 재시험의 접합부 식별번호 대조 필요'},
    W15:{status:'request',evidence:'가상 관찰: 동일 품목·작업자 비교 시 습도와 풍속, 보관 상태가 함께 변함'},
  }};
  const causes={shield:{status:'testing',proof:'EX-S01 조건별 5/200개 대 17/200개 비교. 습도·풍속·재료 보관상태가 함께 변하여 개별 원인 검증 필요.',action:'환경 실측·보호가스 공급 점검·보관기록 확인을 승인 절차와 대조하는 묶음 개선 시범(가정).',owner:'생산기술·품질·설비(가상 배정)'},consumables:{status:'testing',proof:'EX-C01 보관 확인란 누락 가정. 동일 재료 LOT·표면 상태 자료 대조 필요.',action:'강재·알루미늄별 소모재 관리·불출·표면 준비 체크리스트 보완(안).'},crack:{status:'pending',proof:'EX-A03 시제품의 크랙 4건과 EX-S01 크랙 2건을 재질별로 분리해 위치·발견시점을 확인할 계획.'}};
  const draft={
    sopMeta:{number:'EX-NW-SOP-WELD-01',revision:'예시 Rev.0',date:'2026-12-30',department:'생산·품질(역할 가정)',writer:'컨설팅팀 / 생산담당(예시)',reviewer:'품질·설비·안전 담당(예시)',approver:'미승인 · 기업 승인 담당 확인 예정',scope:'강재 유압 배관 EX-S01 수동 TIG 시범 우선 / 반복 배관 EX-S02 로봇 TIG 및 알루미늄 EX-A03 시제품은 별도 승인 범위 확인'},
    planMeta:{number:'EX-NW-PLAN-WELD-01',date:'2026-12-30',department:'생산·품질·설비(역할 가정)',writer:'컨설팅팀 / 품질담당(예시)',reviewer:'생산·품질 책임자(예시)',approver:'미승인 · 기업 경영진 협의 예정',start:'2026-12-30',end:'2027-01-15'},
    standards:{wps:'EX-WPS-S, EX-WPS-R, EX-WPS-A (가상 참조번호). 고객/품목별 실제 승인 WPS와 개정번호, 적용 재질·두께·위치·방식은 현장 품질 책임자가 대조 후 기입.',qualification:'EX-W01·W02(수동/조립), EX-W03(로봇), EX-W04(시제품 작업 역할 예시). 실제 용접사 자격/승인 목록과 담당 범위 확인 필요.',material:'EX-C01 강재 수동 TIG, EX-C02 로봇 TIG, EX-C03 알루미늄 시제품 소모재(코드 가정). 실제 승인 보관·불출·표면 준비 기준과 자재 LOT 기록 대조. 허용 수치 및 보관조건은 기업 기준 확인.',environment:'예시 측정값(습도 45~74%, 풍속 0.1~0.9m/s)은 현상 비교용. 작업 위치·시각·기기 및 가스/설비 점검 기록을 연결하고 승인 환경·가스 기준은 기업이 확인.',inspection:'예시 EX-QI-S01(최초검사), EX-Q02·EX-Q04 성적 참조. 실제 품목별 승인 검사/판정사양, 접합부별 결함 위치, 재작업 승인·재시험 성적서 확인.',safety:'실제 위험성평가·화기작업 및 로봇 안전절차의 문서번호, 위험 확인·환기/보호구·설비점검 책임을 기업 안전담당과 협의. 승인 전 변경 작업 미실시.'},
    steps:{
      '01':{status:'보완 필요',reference:'예시 생산·품질: EX-S01 작업지시 EX-L02와 도면·WPS 참조 대조. 적용 작업범위 및 승인서 원본 번호 확인 예정.'},
      '02':{status:'보완 필요',reference:'예시 설비·안전: EX-M01 환경·가스·안전 점검 기록을 작성일/측정위치와 연결. EX-L02·EX-L04의 동시 변수 차이 자료 확보.'},
      '03':{status:'보완 필요',reference:'예시 자재: EX-C01 보관/불출 체크란 누락 가정. 강재·Al 재질별 준비·보관 절차와 성적서 확인.'},
      '04':{status:'미검토',reference:'예시 조립: 소형 EX-S01 및 반복 EX-S02를 구분하고 지그·접합부 위치·가접 기준 및 생산 포인트 정의 확인 예정.'},
      '05':{status:'보완 필요',reference:'예시 생산: EX-W01·EX-W02 작업일지에 작업자 코드, WPS·설비·작업자세 및 환경 실측값 연결. EX-W03 로봇 프로그램 변경·승인 기준 별도 확인.'},
      '06':{status:'보완 필요',reference:'예시 품질: EX-Q02·EX-Q04 기공 위치 및 누설 결과 대조, EX-A03 크랙 발견시점 자료 요청. 최초검사/재시험을 구분해 기록.'},
      '07':{status:'보완 필요',reference:'예시 생산관리: EX-P02/J01→EX-L02→EX-B02의 납품 묶음 추적, 외주 인수 자료와 출고 승인 기록 확인.'},
      '08':{status:'보완 필요',reference:'예시 컨설팅팀: EX-NW-W01 묶음 개선 시범 전후 같은 EX-S01의 검사 분모와 검사기준 대조. 평가·교육·개정 후 기업 검토.'},
    },
    sopReview:{training:'2027-01-03(가정) 대표 품목 표준작업 및 환경·재료 기록 교육을 시범 시행하려는 일정. 교육 담당·참석 및 실제 승인 자료는 기업 협의 후 기록.',approval:'가상 SOP 초안. 실제 WPS·검사사양·위험성평가·작업자 자격과 단계별 적용 조건 확인 후 품질/생산/안전 검토 및 개정·배포 여부 결정.'},
    tasks:{
      shield:{id:improvementId,owner:'생산기술·설비 담당 / 품질 협조(가정)',start:'2026-12-30',due:'2027-01-08',action:'EX-S01을 우선 선정. 용접 위치별 환경 측정·가스 공급 점검, 재료 보관·불출 확인과 LOT 연결을 2027-01-03 시범 적용했다고 가정. 비교군 차이가 복합적이어서 개별 원인은 추가 검증.',metric:'제품 최초검사 불량률 3% 이하를 협의 목표로 가정. 동일 품번·재질·자세·검사 기준의 전후 400개씩, 기공/누설 유형 및 재작업 이력 추적.',target:'3',status:'효과 검증',verification:'가상 비교: 전후 각각 4 LOT, 400개. EX-L01~04 / EX-L09~12의 환경·재료 관리 체크리스트 및 성적서 확인을 가정. 기업 승인 및 반복 검증은 향후 과제.'},
      consumables:{id:'EX-NW-W02',owner:'자재관리·품질 담당(가정)',start:'2026-12-30',due:'2027-01-06',action:'강재·알루미늄 소모재 보관/불출 및 표면 준비 체크항목을 구분하고 EX-C01 LOT 기록의 누락 부분을 대조. EX-NW-W01의 묶음 시범과 연계.',metric:'모재·소모재 식별 및 보관/불출 확인란 기록 누락 0건(가정 목표), 재질별 기공 추적. 독립적인 불량률 효과는 추가 비교.',target:'',status:'진행 중',verification:'EX-C01/02/03의 가상 보관·불출 관리표와 재질/LOT 검사결과를 대조할 예정. 환경과 재료 개선의 개별 기여도 확인 필요.'},
      crack:{id:'EX-NW-W03',owner:'품질·용접 담당(가정)',start:'2026-12-30',due:'2027-01-12',action:'EX-A03 Al 시제품 크랙 4건 및 EX-S01 강재 크랙 2건의 위치·발견시점, 모재, 접합형상, 승인 WPS·치구 기록을 재질별로 분리해 확인. 용접 전문가와 조치 승인 범위 검토.',metric:'크랙 발생 LOT 및 위치·재질·발견시각 기록 대조 완료, 재검사 근거 확보. 목표 수치는 원인 검증 후 협의.',target:'',status:'협의 전',verification:'가상 EX-Q08 검사자료 요청. 크랙 원인/조치 미확정, 독립 시범계획 협의 예정.'},
      fitup:{id:'EX-NW-W04',owner:'생산기술·조립 담당(가정)',start:'2027-01-04',due:'2027-01-12',action:'EX-S01 수동 TIG, EX-S02 로봇 TIG 대표 품목별 조립·가접·지그·자세 차이를 관찰. 기존 지그 활용 및 반자동/포지셔너 후보를 승인된 대표 품목 조건에서 검토.',metric:'대표 품목별 셋업·작업시간, 최초검사 결과, 접합부 식별 및 승인 치수 체크기록. 포인트 환산 기준은 기업 확인.',target:'',status:'실행 예정',verification:'가상 공정도 및 지그 대조표 작성 예정. 시범 검증과 도면 기준 확인 후 적용범위 협의.'},
      procedure:{id:'EX-NW-W05',owner:'생산 책임·숙련 지도·품질(가정)',start:'2027-01-03',due:'2027-01-15',action:'EX-W01/W02의 작업범위 및 도면·지그·실적 기록 역량, EX-W03 로봇/자동 TIG 프로그램 인계 및 검사 기록 능력을 관찰하고 표준작업 및 이력관리 교육 후 재평가.',metric:'실적·이력 기록 및 해당 직무 목표수준 3 달성(가정 예시). 실제 제품별 품질·작업 난이도를 함께 확인하며 작업자별 불량률 단순 비교는 보류.',target:'',status:'실행 예정',verification:'가상 교육계획 EX-E01 및 이전 작업자 역량평가 예시 활용. 실제 자격·평가자·동일 기준 재평가 기록 확인 후 완료 여부 판정.'},
      leak:{id:'EX-NW-W06',owner:'품질 검사·생산 담당(가정)',start:'2027-01-04',due:'2027-01-10',action:'EX-Q02·EX-Q04에 대한 누설 위치를 접합부 J01·LOT·최초 검사/부적합·재시험 성적서와 대조. 기공·크랙 등 결함 유형과 검사 불합격 결과를 구분해 기록.',metric:'최초 검사에서 누설 관련 건수/제품 분모 및 재시험 연결, 추적 가능한 성적서·접합부 기록 완결률 100%(가정 목표).',target:'',status:'진행 중',verification:'EX-NW-W01 가상 전후 누설 유형 건수도 함께 비교하되, 독립 개선 과제 효과는 실제 추적·원인 검증 후 확정.'},
      data:{id:'EX-NW-W07',owner:'생산관리·품질·전산 담당(가정)',start:'2026-12-30',due:'2027-01-15',action:'품번·LOT·제품/접합부·납품 묶음 식별자를 작업·검사·재시험 기록과 연결하고, 검사 제품수·실제 접합부 수·기업 포인트 기준을 각각 정의. 데이터 수집 및 제조AI/기존 TIG 연계 후보 검토.',metric:'대표 품번 이력 대조 및 최초검사 분모/결함 분류 완결성 100%(가정 목표). 설비 출력·검사기록 및 공급사 시범 검증 요건 정리.',target:'',status:'진행 중',verification:'가상 EX-P02/J01→EX-L02→EX-B02의 추적식별자 예시. 2027년 제조AI·스마트공장 연계 범위 및 공식 지원요건은 기업과 별도 협의.'},
    },
    planReview:{decision:'가상 EX-NW-W01에서 묶음 개선 후 3.0%의 목표 도달 관측을 가정. 단일 원인 확정 및 타 품목 효과 확대는 품질 담당 검증과 기업 승인 필요.',followup:'2027-01-15(가정) 추가 LOT의 동일 검사 기준 재측정, 안전·품질 승인, 작업자 교육·SOP 개정 검토. 강재·Al 및 로봇 TIG는 각각 적용 범위와 실측 확인.'},
  };
  function context(){const settings={humidity:60,wind:0.5,minimum:30};const result=weldDecision.analyze(baseline,snapshot,causes,settings);return {records,analysisRecords:baseline,snapshot,causes,result,settings,improvementId,effect:weldDecision.analyzeEffect(records,improvementId)};}
  return {draft,context,baseline,after};
})();
