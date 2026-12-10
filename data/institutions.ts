import { InstitutionColumn, RegionGroup, TimeEra } from "./types";

export const REGIONS: RegionGroup[] = [
  {
    id: "german",
    nameKo: "독일 · 중부유럽권",
    nameEn: "German-speaking Europe",
    colorVar: "var(--region-german)",
    description: "양자역학의 발상지이자 하이젠베르크의 삶과 고뇌가 펼쳐진 중심 무대",
  },
  {
    id: "europe",
    nameKo: "유럽 기타권",
    nameEn: "Northern, Western & Eastern Europe",
    colorVar: "var(--region-europe)",
    description: "코펜하겐 해석의 성지, 케임브리지, 솔베이 회의·CERN, 그리고 소련 학파",
  },
  {
    id: "north_america",
    nameKo: "북미권",
    nameEn: "North America",
    colorVar: "var(--region-north-america)",
    description: "1933년 이후 유럽 과학자들의 대망명지이자 맨해튼 프로젝트·전후 QED의 무대",
  },
  {
    id: "asia",
    nameKo: "아시아 · 글로벌",
    nameEn: "Asia & Global",
    colorVar: "var(--region-asia)",
    description: "일본(도쿄·교토)·인도 학파와 1929년 세계 순방, 남미·이스라엘 망명지",
  },
];

export const INSTITUTIONS: InstitutionColumn[] = [
  {
    id: "munich",
    regionId: "german",
    shortName: "뮌헨",
    nameKo: "뮌헨 (LMU · MPI)",
    subLabel: "조머펠트 학파 · 청년운동 · 전후 MPI",
    description:
      "아놀드 조머펠트가 하이젠베르크·파울리·베테를 길러낸 이론물리학의 산실이자, 하이젠베르크의 유년·청년기 및 말년(1958~) 막스플랑크 물리연구소의 무대입니다.",
  },
  {
    id: "gottingen",
    regionId: "german",
    shortName: "괴팅엔",
    nameKo: "괴팅엔 (괴팅엔대 · MPI)",
    subLabel: "보른 학파 · 3인 논문 · 전후 재건",
    description:
      "막스 보른·힐베르트·프랑크 아래 행렬역학(1925)이 정립되었고 오펜하이머·폰 노이만·디랙이 거쳐 간 수학·물리학의 메카입니다. 전후 1946–58년 막스플랑크 연구소와 1957년 18인 선언의 무대이기도 합니다.",
  },
  {
    id: "berlin",
    regionId: "german",
    shortName: "베를린",
    nameKo: "베를린 (베를린대 · KWI)",
    subLabel: "플랑크 · 아인슈타인 · 핵분열",
    description:
      "플랑크가 양자 가설을 발표하고 아인슈타인·라우에·슈뢰딩거·오토 한·리제 마이트너가 활약한 독일 물리학의 심장부였으나, 1933년 나치 집권 후 급격히 해체되었습니다.",
  },
  {
    id: "leipzig_germany",
    regionId: "german",
    shortName: "라이프치히·독일",
    nameKo: "라이프치히 · 독일 기타",
    subLabel: "라이프치히대 · 함부르크 · 하이거로흐 · 본",
    description:
      "하이젠베르크가 26세에 최연소 정교수로 부임해(1927–42) 훈트·블로흐·바이체커·오일러와 학파를 이룬 곳이며, 그레테 헤르만과의 칸트 논쟁, 함부르크(슈테른·파울리), 전후 본(아데나워)을 포괄합니다.",
  },
  {
    id: "zurich_vienna",
    regionId: "german",
    shortName: "취리히·빈",
    nameKo: "취리히 · 빈 (ETH · 취리히대)",
    subLabel: "슈뢰딩거 파동역학 · 파울리",
    description:
      "아인슈타인의 청년기, 슈뢰딩거가 파동방정식(1926)을 세운 취리히대, 그리고 볼프강 파울리가 30년간 ‘물리학의 양심’으로 군림한 ETH 취리히가 자리한 중립 지대입니다.",
  },
  {
    id: "copenhagen",
    regionId: "europe",
    shortName: "코펜하겐",
    nameKo: "코펜하겐 (보어 연구소)",
    subLabel: "코펜하겐 해석 · 상보성 · 1941 회동",
    description:
      "1921년 닐스 보어가 설립한 이론물리연구소. 하이젠베르크·파울리·디랙·크라머르스·클라인·란다우·가모프 등 전 세계 젊은 물리학자들이 순례한 ‘양자역학의 성지’입니다.",
  },
  {
    id: "uk",
    regionId: "europe",
    shortName: "영국 · 팜 홀",
    nameKo: "영국 (케임브리지 · 에든버러 · 팜 홀)",
    subLabel: "러더퍼드 · 디랙 · 망명지 · 1945 팜 홀",
    description:
      "러더퍼드와 디랙의 케임브리지, 나치 박해를 피해 건너온 보른(에든버러)·파이얼스·슈뢰딩거의 안식처이자, 1945년 독일 핵물리학자 10인이 억류된 팜 홀이 위치한 곳입니다.",
  },
  {
    id: "western_europe",
    regionId: "europe",
    shortName: "서·북유럽 · CERN",
    nameKo: "서·북유럽 & CERN",
    subLabel: "파리 · 라이덴 · 로마 · 스톡홀름 · 브뤼셀",
    description:
      "드 브로이(파리), 에렌페스트·울렌벡(라이덴), 페르미(로마), 마이트너(스톡홀름), 솔베이 회의(브뤼셀), 그리고 전후 유럽 공동연구의 상징 CERN(존 벨)을 아우릅니다.",
  },
  {
    id: "ussr",
    regionId: "europe",
    shortName: "소련",
    nameKo: "소련 (모스크바 · 하르키우)",
    subLabel: "란다우 학파 · 가모프 초기",
    description:
      "코펜하겐 유학을 마치고 돌아간 레프 란다우가 강력한 이론물리학파를 구축하고, 조지 가모프가 초기 알파 붕괴 양자 터널링 이론을 개척한 무대입니다.",
  },
  {
    id: "princeton",
    regionId: "north_america",
    shortName: "프린스턴",
    nameKo: "프린스턴 (IAS · 프린스턴대)",
    subLabel: "아인슈타인 · 폰 노이만 · 오펜하이머",
    description:
      "1933년 이후 아인슈타인·폰 노이만·바일·위그너·파울리가 집결한 망명 지성의 요새이며, 전후 오펜하이머가 소장을 맡아 다이슨·봄·에버렛 등 다음 세대를 연결했습니다.",
  },
  {
    id: "us_east_midwest",
    regionId: "north_america",
    shortName: "미 동·중부",
    nameKo: "미국 동·중부 (시카고·하버드·코넬)",
    subLabel: "페르미 원자로 · 슈윙거 · 베테",
    description:
      "엔리코 페르미가 최초의 원자로(CP-1)를 가동한 시카고대, 슈윙거의 컬럼비아·하버드, 베테와 파인만의 코넬대, 1929년 하이젠베르크가 방문한 미국 실용주의 학계의 중심입니다.",
  },
  {
    id: "us_west",
    regionId: "north_america",
    shortName: "미 서부",
    nameKo: "미국 서부 (버클리 · 칼텍 · 스탠퍼드)",
    subLabel: "오펜하이머 학파 · 파인만 · 블로흐",
    description:
      "오펜하이머가 미국 최초의 독자적 이론물리학파를 세운 버클리, 전후 리처드 파인만이 활약한 칼텍, 펠릭스 블로흐의 스탠퍼드가 자리한 태평양 연안 거점입니다.",
  },
  {
    id: "los_alamos",
    regionId: "north_america",
    shortName: "로스앨러모스",
    nameKo: "로스앨러모스 (맨해튼)",
    subLabel: "1943–1945 원자폭탄 개발 집결지",
    description:
      "제2차 세계대전 중 오펜하이머 지휘 아래 페르미·폰 노이만·베테·파인만·파이얼스·보어(방문) 등 유럽 망명파와 미국 천재들이 한곳에 집결한 역사적 전환점입니다.",
  },
  {
    id: "asia_global",
    regionId: "asia",
    shortName: "아시아 · 글로벌",
    nameKo: "아시아 · 글로벌 (도쿄·교토·인도 등)",
    subLabel: "도모나가 · 유카와 · 보스 · 봄 망명기",
    description:
      "전시 고립 속에서도 QED 재규격화를 독자 완성한 도모나가(도쿄), 중간자 이론의 유카와(교토), 보스 통계의 보스(다카/콜카타), 그리고 1929년 하이젠베르크·디랙의 아시아 여정입니다.",
  },
];

export const TIME_ERAS: TimeEra[] = [
  {
    id: "era-old-quantum",
    label: "Ⅰ. 고전 양자론 전사",
    subtitle: "에너지 양자화와 보어 원자 모형",
    startYear: 1900,
    endYear: 1918,
  },
  {
    id: "era-golden-age",
    label: "Ⅱ. 청년기와 양자역학 혁명",
    subtitle: "《부분과 전체》 1~10장 · 뮌헨–괴팅엔–코펜하겐 삼각 순환",
    startYear: 1919,
    endYear: 1932,
  },
  {
    id: "era-exile-war",
    label: "Ⅲ. 나치 집권, 대서양 망명과 전쟁",
    subtitle: "《부분과 전체》 11~16장 초 · 우라늄 클럽 vs 맨해튼 프로젝트",
    startYear: 1933,
    endYear: 1945,
  },
  {
    id: "era-postwar",
    label: "Ⅳ. 전후 재건, QED와 철학적 성찰",
    subtitle: "《부분과 전체》 16~20장 · 막스플랑크 연구소 · QED · 벨 부등식",
    startYear: 1946,
    endYear: 1975,
  },
];
