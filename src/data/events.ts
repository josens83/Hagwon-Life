import type { GameEvent } from '../types/game';

export const GAME_EVENTS: GameEvent[] = [
  // 긍정적 이벤트
  {
    id: 'student_top_grade',
    type: 'positive',
    title: '전교 1등 달성!',
    description: '담당 학생이 전교 1등을 달성했습니다! 학부모들 사이에서 입소문이 퍼지고 있습니다.',
    effects: {
      money: 0,
      reputation: 15,
      stress: -10,
      studentChange: 0,
      instructorSatisfaction: 0,
    },
    probability: 0.03,
    isOneTime: false,
  },
  {
    id: 'parent_referral_chain',
    type: 'positive',
    title: '학부모 연쇄 소개',
    description: '만족한 학부모님이 지인들에게 학원을 추천해주셨습니다. 3명의 신규 문의가 들어왔습니다!',
    effects: {
      money: 0,
      reputation: 10,
      stress: 5,
      studentChange: 3,
      instructorSatisfaction: 0,
    },
    probability: 0.05,
    isOneTime: false,
  },
  {
    id: 'local_newspaper',
    type: 'positive',
    title: '지역 신문 취재',
    description: '지역 신문에서 우수 교육기관으로 취재 요청이 왔습니다. 기사가 실리면 인지도가 상승합니다.',
    effects: {
      money: 0,
      reputation: 20,
      stress: 10,
      studentChange: 0,
      instructorSatisfaction: 0,
    },
    probability: 0.02,
    isOneTime: true,
  },
  {
    id: 'competitor_closed',
    type: 'positive',
    title: '경쟁 학원 폐업',
    description: '근처 경쟁 학원이 문을 닫았습니다. 해당 학원 학생들이 새 학원을 찾고 있습니다.',
    effects: {
      money: 0,
      reputation: 5,
      stress: 0,
      studentChange: 5,
      instructorSatisfaction: 0,
    },
    probability: 0.02,
    isOneTime: false,
  },
  {
    id: 'star_instructor_apply',
    type: 'positive',
    title: '스타 강사 지원',
    description: '유명 강사가 합류 의사를 밝혔습니다! 높은 연봉을 요구하지만 학생 유입에 큰 도움이 됩니다.',
    effects: {
      money: 0,
      reputation: 5,
      stress: 0,
      studentChange: 0,
      instructorSatisfaction: 10,
    },
    stage: ['academy', 'expansion'],
    probability: 0.03,
    isOneTime: false,
  },

  // 부정적 이벤트
  {
    id: 'student_accident',
    type: 'negative',
    title: '학생 사고 발생',
    description: '학원 내에서 학생이 다치는 사고가 발생했습니다. 학부모가 책임을 묻고 있습니다.',
    effects: {
      money: -1000000,
      reputation: -15,
      stress: 30,
      studentChange: -1,
      instructorSatisfaction: -10,
    },
    probability: 0.02,
    isOneTime: false,
  },
  {
    id: 'sns_bad_review',
    type: 'negative',
    title: 'SNS 악성 리뷰',
    description: '불만을 품은 학부모가 SNS에 악성 리뷰를 올렸습니다. 빠른 대응이 필요합니다.',
    effects: {
      money: 0,
      reputation: -10,
      stress: 20,
      studentChange: 0,
      instructorSatisfaction: -5,
    },
    probability: 0.05,
    isOneTime: false,
  },
  {
    id: 'instructor_sudden_quit',
    type: 'negative',
    title: '강사 갑작스러운 퇴사',
    description: '주요 강사가 갑자기 퇴사를 통보했습니다. 당장 대체 강사를 구해야 합니다.',
    effects: {
      money: 0,
      reputation: -5,
      stress: 40,
      studentChange: -2,
      instructorSatisfaction: -15,
    },
    stage: ['academy', 'expansion'],
    probability: 0.04,
    isOneTime: false,
  },
  {
    id: 'tax_audit',
    type: 'negative',
    title: '세무조사 통보',
    description: '세무서에서 세무조사 통보가 왔습니다. 철저한 준비가 필요합니다.',
    effects: {
      money: -500000,
      reputation: 0,
      stress: 35,
      studentChange: 0,
      instructorSatisfaction: 0,
    },
    probability: 0.02,
    isOneTime: false,
  },
  {
    id: 'competitor_marketing',
    type: 'negative',
    title: '경쟁 학원 공격적 마케팅',
    description: '경쟁 학원이 대규모 할인 행사를 시작했습니다. 학생들이 동요하고 있습니다.',
    effects: {
      money: 0,
      reputation: -5,
      stress: 15,
      studentChange: -1,
      instructorSatisfaction: 0,
    },
    probability: 0.06,
    isOneTime: false,
  },
  {
    id: 'pandemic',
    type: 'negative',
    title: '감염병 확산',
    description: '감염병이 확산되어 학원 운영에 차질이 생겼습니다. 비대면 전환을 고려해야 합니다.',
    effects: {
      money: -300000,
      reputation: 0,
      stress: 25,
      studentChange: -3,
      instructorSatisfaction: -10,
    },
    probability: 0.01,
    isOneTime: true,
  },
  {
    id: 'building_renovation',
    type: 'negative',
    title: '건물 재건축 통보',
    description: '건물주가 재건축 계획을 통보했습니다. 6개월 내 새 장소를 찾아야 합니다.',
    effects: {
      money: -2000000,
      reputation: -5,
      stress: 50,
      studentChange: 0,
      instructorSatisfaction: -20,
    },
    stage: ['studyRoom', 'academy', 'expansion'],
    probability: 0.01,
    isOneTime: true,
  },
  {
    id: 'minimum_wage_increase',
    type: 'negative',
    title: '최저임금 인상',
    description: '최저임금이 대폭 인상되었습니다. 인건비 부담이 늘어납니다.',
    effects: {
      money: 0,
      reputation: 0,
      stress: 10,
      studentChange: 0,
      instructorSatisfaction: 5,
    },
    stage: ['academy', 'expansion'],
    probability: 0.05,
    isOneTime: true,
  },

  // 선택 이벤트
  {
    id: 'refund_request',
    type: 'choice',
    title: '학부모 환불 요청',
    description: '한 달 다닌 학생의 학부모가 전액 환불을 요구합니다. 어떻게 하시겠습니까?',
    choices: [
      {
        id: 'full_refund',
        text: '전액 환불 (평판 상승)',
        effects: {
          money: -300000,
          reputation: 5,
          stress: 5,
          studentChange: -1,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'partial_refund',
        text: '규정대로 일부만 환불',
        effects: {
          money: -150000,
          reputation: 0,
          stress: 10,
          studentChange: -1,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'no_refund',
        text: '환불 거부 (분쟁 위험)',
        effects: {
          money: 0,
          reputation: -10,
          stress: 25,
          studentChange: -1,
          instructorSatisfaction: 0,
        },
      },
    ],
    probability: 0.05,
    isOneTime: false,
  },
  {
    id: 'star_instructor_offer',
    type: 'choice',
    title: '스타 강사 스카우트 제안',
    description: '유명 강사가 연봉 8천만원에 합류 의사를 밝혔습니다.',
    choices: [
      {
        id: 'hire',
        text: '채용 (높은 인건비, 학생 유입)',
        effects: {
          money: -80000000,
          reputation: 15,
          stress: 10,
          studentChange: 10,
          instructorSatisfaction: 5,
        },
      },
      {
        id: 'negotiate',
        text: '연봉 협상 시도',
        effects: {
          money: -60000000,
          reputation: 10,
          stress: 15,
          studentChange: 5,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'reject',
        text: '거절',
        effects: {
          money: 0,
          reputation: 0,
          stress: 0,
          studentChange: 0,
          instructorSatisfaction: -5,
        },
      },
    ],
    stage: ['academy', 'expansion'],
    probability: 0.02,
    isOneTime: false,
  },
  {
    id: 'franchise_offer',
    type: 'choice',
    title: '프랜차이즈 제안',
    description: '대형 교육 기업에서 인수 제안이 왔습니다. 어떻게 하시겠습니까?',
    choices: [
      {
        id: 'accept',
        text: '수락 (엔딩 분기)',
        effects: {
          money: 500000000,
          reputation: 0,
          stress: -50,
          studentChange: 0,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'reject',
        text: '거절 (독립 운영)',
        effects: {
          money: 0,
          reputation: 10,
          stress: 10,
          studentChange: 0,
          instructorSatisfaction: 10,
        },
      },
      {
        id: 'partnership',
        text: '협력만 제안 (파트너십)',
        effects: {
          money: 100000000,
          reputation: 5,
          stress: 5,
          studentChange: 5,
          instructorSatisfaction: 5,
        },
      },
    ],
    stage: ['expansion'],
    probability: 0.01,
    isOneTime: true,
  },
  {
    id: 'parent_complain',
    type: 'choice',
    title: '학부모 항의 방문',
    description: '성적이 오르지 않는다며 학부모가 항의 방문했습니다.',
    choices: [
      {
        id: 'apologize',
        text: '사과하고 추가 관리 약속',
        effects: {
          money: 0,
          reputation: 0,
          stress: 15,
          studentChange: 0,
          instructorSatisfaction: -5,
        },
      },
      {
        id: 'explain',
        text: '학생 상황을 차분히 설명',
        effects: {
          money: 0,
          reputation: 3,
          stress: 10,
          studentChange: 0,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'dismiss',
        text: '무시하고 넘어감',
        effects: {
          money: 0,
          reputation: -8,
          stress: 5,
          studentChange: -1,
          instructorSatisfaction: 0,
        },
      },
    ],
    probability: 0.08,
    isOneTime: false,
  },
  {
    id: 'illegal_academy_report',
    type: 'choice',
    title: '불법 학원 신고 위험',
    description: '학생 수가 9명을 초과했습니다. 정식 학원 등록이 필요합니다.',
    choices: [
      {
        id: 'register',
        text: '학원 등록 진행 (비용 발생)',
        effects: {
          money: -5000000,
          reputation: 10,
          stress: 20,
          studentChange: 0,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'reduce',
        text: '학생 수 줄이기',
        effects: {
          money: 0,
          reputation: 0,
          stress: 10,
          studentChange: -3,
          instructorSatisfaction: 0,
        },
      },
      {
        id: 'risk',
        text: '위험 감수하고 계속',
        effects: {
          money: 0,
          reputation: -5,
          stress: 30,
          studentChange: 0,
          instructorSatisfaction: 0,
        },
      },
    ],
    stage: ['studyRoom'],
    probability: 0.1,
    isOneTime: true,
  },
];

// 스테이지별 이벤트 필터링
export function getAvailableEvents(stage: string, eventHistory: string[]): GameEvent[] {
  return GAME_EVENTS.filter(event => {
    // 이미 발생한 1회성 이벤트 제외
    if (event.isOneTime && eventHistory.includes(event.id)) {
      return false;
    }
    // 스테이지 제한 확인
    if (event.stage && !event.stage.includes(stage as any)) {
      return false;
    }
    return true;
  });
}

// 랜덤 이벤트 선택
export function selectRandomEvent(
  stage: string,
  eventHistory: string[]
): GameEvent | null {
  const availableEvents = getAvailableEvents(stage, eventHistory);

  for (const event of availableEvents) {
    if (Math.random() < event.probability) {
      return event;
    }
  }

  return null;
}
