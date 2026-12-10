import { PhysicsConcept } from "./types";

export const CONCEPTS: PhysicsConcept[] = [
  {
    id: "planck-quantum",
    year: "1900",
    titleKo: "에너지 양자화 & 플랑크 상수",
    titleEn: "Energy Quantization (E = hν)",
    formula: "E = hν",
    personIds: ["planck"],
    significance: "흑체 복사 '자외선 파국' 해결 및 양자 시대의 개막",
    detail:
      "고전 전자기학으로 흑체 복사 스펙트럼을 계산하면 고주파에서 에너지가 발산하는 모순이 생겼다. 플랑크는 에너지가 연속이 아니라 hν 단위의 불연속 '양자'로만 방출·흡수된다고 가정해 관측을 완벽히 재현했다.",
  },
  {
    id: "photoelectric",
    year: "1905",
    titleKo: "광양자 가설과 광전효과",
    titleEn: "Light Quanta & Photoelectric Effect",
    formula: "K_max = hν − φ",
    personIds: ["einstein"],
    significance: "양자화가 수학적 기교가 아니라 빛의 물리적 실체임을 선언",
    detail:
      "아인슈타인은 빛 자체가 에너지 덩어리(광자)로 이동한다고 제안해, 빛의 밝기가 아니라 진동수에 따라 금속에서 전자가 튀어나오는 광전효과를 명쾌히 설명했다.",
  },
  {
    id: "bohr-atom",
    year: "1913",
    titleKo: "보어의 양자화 원자 모형",
    titleEn: "Bohr Model & Correspondence Principle",
    formula: "L = nℏ",
    personIds: ["bohr", "rutherford", "sommerfeld"],
    significance: "최초의 수소 원자 양자 모형 구축 및 스펙트럼 선 설명",
    detail:
      "러더퍼드의 핵 모형에서 전자가 핵으로 추락하지 않는 이유를 설명하기 위해, 보어는 전자가 특정 정상 궤도에서만 돌며 궤도 간 도약(양자 도약) 시에만 빛을 방출한다고 가정했다. 조머펠트가 타원 궤도와 미세구조로 정교화했다.",
  },
  {
    id: "matter-waves",
    year: "1924",
    titleKo: "드 브로이 물질파 & 보스-아인슈타인 통계",
    titleEn: "Matter Waves & Bose-Einstein Statistics",
    formula: "λ = h / p",
    personIds: ["de_broglie", "bose", "einstein"],
    significance: "파동-입자 이중성의 보편화 및 보손 통계 정립",
    detail:
      "드 브로이는 빛뿐 아니라 전자 같은 물질도 파동성을 띤다고 제안했고, 같은 해 보스와 아인슈타인은 광자처럼 같은 양자 상태에 여러 입자가 겹칠 수 있는 보손 통계를 확립했다.",
  },
  {
    id: "exclusion-spin",
    year: "1925",
    titleKo: "파울리 배타 원리 & 전자 스핀",
    titleEn: "Pauli Exclusion Principle & Electron Spin",
    personIds: ["pauli", "stern", "uhlenbeck"],
    significance: "원자 전자껍질 구조와 원소 주기율표의 완전한 이론적 해명",
    detail:
      "파울리는 두 전자가 동일한 양자 상태를 공유할 수 없다는 배타 원리를 제시했고, 울렌벡과 구드스미트가 네 번째 양자수인 전자 '스핀'을 도입하면서 슈테른-게를라흐 실험과 주기율표의 수수께끼가 완전히 풀렸다.",
  },
  {
    id: "matrix-mechanics",
    year: "1925",
    titleKo: "행렬역학 & 정준 교환 관계 (3인 논문)",
    titleEn: "Matrix Mechanics (Dreimännerarbeit)",
    formula: "pq − qp = −iℏ",
    personIds: ["heisenberg", "born", "jordan"],
    significance: "최초의 일관된 양자역학 체계 탄생",
    detail:
      "하이젠베르크가 헬골란트 섬에서 관측 가능한 스펙트럼 전이량만으로 계산 체계를 세우자, 괴팅엔의 보른과 요르단이 이것이 행렬 대수임을 간파하고 위치와 운동량의 비가환성(pq − qp = −iℏ)을 정식화했다.",
  },
  {
    id: "wave-mechanics",
    year: "1926",
    titleKo: "슈뢰딩거 파동방정식 & 보른 확률 해석",
    titleEn: "Schrödinger Equation & Born Rule",
    formula: "iℏ ∂ψ/∂t = Ĥψ,  P = |ψ|²",
    personIds: ["schrodinger", "born"],
    significance: "파동함수 ψ의 동역학 정립 및 확률적 세계관의 도입",
    detail:
      "취리히의 슈뢰딩거가 물질파를 기술하는 미분방정식을 세워 행렬역학과의 수학적 동등성을 증명했고, 괴팅엔의 보른은 파동함수의 절댓값 제곱 |ψ|²이 입자를 발견할 '확률 밀도'라고 해석하며 고전 결정론과 결별했다.",
  },
  {
    id: "uncertainty-copenhagen",
    year: "1927",
    titleKo: "불확정성 원리 & 상보성 (코펜하겐 해석)",
    titleEn: "Uncertainty Principle & Complementarity",
    formula: "Δx · Δp ≥ ℏ / 2",
    personIds: ["heisenberg", "bohr", "kramers", "klein"],
    significance: "측정 한계의 원리적 규명과 코펜하겐 해석의 완성",
    detail:
      "코펜하겐에서 하이젠베르크는 입자의 위치와 운동량을 동시에 임의의 정밀도로 알 수 없음을 보였고, 보어는 입자성과 파동성이 상호 배타적이면서도 상보적이라는 상보성 원리로 양자역학의 표준 해석을 세웠다.",
  },
  {
    id: "dirac-equation",
    year: "1928",
    titleKo: "디랙 방정식 & 반물질 예측",
    titleEn: "Dirac Equation & Antimatter",
    formula: "(iγ^μ ∂_μ − m)ψ = 0",
    personIds: ["dirac"],
    significance: "양자역학과 특수상대성이론의 결합, 전자 스핀과 양전자 예측",
    detail:
      "케임브리지의 폴 디랙은 특수상대성이론과 양자역학을 아름답게 통합한 방정식을 유도해 전자 스핀을 자연스럽게 도출했으며, 인류 최초로 반입자(양전자)의 존재를 예측했다.",
  },
  {
    id: "hilbert-math",
    year: "1932",
    titleKo: "힐베르트 공간 수학적 정식화 & 대칭성",
    titleEn: "Mathematical Foundations of QM",
    personIds: ["von_neumann", "wigner", "weyl"],
    significance: "양자역학의 엄밀한 공리화 및 군론(대칭성) 도입",
    detail:
      "폰 노이만은 양자역학을 힐베르트 공간 위의 자기수반 연산자 이론으로 완벽히 공리화했고, 바일과 위그너는 군론을 통해 물리 법칙의 대칭성과 보존 법칙의 깊은 연결을 확립했다.",
  },
  {
    id: "epr-paradox",
    year: "1935",
    titleKo: "EPR 역설 & 양자 얽힘",
    titleEn: "EPR Paradox & Entanglement",
    personIds: ["einstein", "bohr", "schrodinger"],
    significance: "양자역학의 국소 실재론 도전과 '얽힘' 개념의 탄생",
    detail:
      "아인슈타인·포돌스키·로젠은 멀리 떨어진 두 입자가 즉각 영향을 주고받는 듯한 모순을 들어 양자역학의 불완전성을 공격했고, 슈뢰딩거는 이를 '얽힘(Verschränkung)'과 고양이 사고실험으로 날카롭게 부각했다.",
  },
  {
    id: "nuclear-fission",
    year: "1938–1945",
    titleKo: "우라늄 핵분열 발견 & 원자 시대의 도래",
    titleEn: "Nuclear Fission & Atomic Age",
    personIds: ["hahn", "meitner", "fermi", "oppenheimer", "heisenberg", "weizsacker"],
    significance: "핵에너지 해방과 과학자의 윤리적 책임이라는 시대적 화두",
    detail:
      "베를린의 오토 한이 우라늄에서 바륨을 검출하고 스톡홀름 망명 중이던 리제 마이트너가 이를 핵분열로 이론 해석했다. 이 발견은 페르미의 시카고 원자로와 오펜하이머의 맨해튼 프로젝트, 독일 우라늄 클럽으로 이어지며 20세기 역사를 뒤바꿨다.",
  },
  {
    id: "qed-renormalization",
    year: "1947–1949",
    titleKo: "양자전기역학(QED) & 재규격화",
    titleEn: "Quantum Electrodynamics & Feynman Diagrams",
    personIds: ["feynman", "schwinger", "tomonaga", "bethe"],
    significance: "무한대 발산 문제를 해결한 인류 역사상 가장 정밀한 물리 이론",
    detail:
      "전후 셸터 아일랜드 회의를 기점으로 도모나가·슈윙거·파인만이 전자와 광자의 상호작용에서 나타나는 무한대 발산을 재규격화로 해결하고 파인만 도형이라는 혁신적 계산 언어를 열었다.",
  },
  {
    id: "bell-interpretations",
    year: "1952–1964",
    titleKo: "숨은 변수 · 다세계 해석 & 벨 부등식",
    titleEn: "Bohmian Mechanics, Many-Worlds & Bell's Theorem",
    personIds: ["bohm", "everett", "bell"],
    significance: "코펜하겐 해석에 대한 대안 모색과 EPR 논쟁의 실험적 검증 가능화",
    detail:
      "데이비드 봄의 비국소적 파일럿 파동 이론(1952), 휴 에버렛의 다세계 해석(1957)에 이어, CERN의 존 스튜어트 벨이 1964년 '벨 부등식'을 증명함으로써 보어-아인슈타인의 철학 논쟁을 실험실에서 판가름할 수 있는 물리학 문제로 전환했다.",
  },
];
