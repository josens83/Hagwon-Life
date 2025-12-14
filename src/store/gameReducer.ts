import type {
  GameState,
  Student,
  Instructor,
  LectureContent,
  ContentInProgress,
  MarketingCampaign,
  GameEvent,
  PreparationLevel,
  FinancialRecord,
  EventChoice,
  GameSettings,
  PlayerStats,
  GameLogEntry,
  ContentType,
  Subject,
} from '../types/game';
import { STAGES, PREPARATION_LEVELS, GAME_BALANCE, CONTENT_TYPES } from '../data/constants';

// 액션 타입 정의
export type GameAction =
  | { type: 'START_NEW_GAME'; payload: { playerName: string } }
  | { type: 'LOAD_GAME'; payload: GameState }
  | { type: 'ADVANCE_WEEK' }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'SET_GAME_SPEED'; payload: 1 | 2 | 3 }
  // 학생 관련
  | { type: 'ADD_STUDENT'; payload: Student }
  | { type: 'REMOVE_STUDENT'; payload: string }
  | { type: 'UPDATE_STUDENT'; payload: { id: string; updates: Partial<Student> } }
  // 강사 관련
  | { type: 'HIRE_INSTRUCTOR'; payload: Instructor }
  | { type: 'FIRE_INSTRUCTOR'; payload: string }
  | { type: 'UPDATE_INSTRUCTOR'; payload: { id: string; updates: Partial<Instructor> } }
  // 재정 관련
  | { type: 'ADD_MONEY'; payload: { amount: number; category: string; description: string } }
  | { type: 'SPEND_MONEY'; payload: { amount: number; category: string; description: string } }
  | { type: 'PAY_TAXES' }
  // 수업/콘텐츠 관련
  | { type: 'SET_PREPARATION_LEVEL'; payload: PreparationLevel }
  | { type: 'CREATE_CONTENT'; payload: LectureContent }
  | { type: 'UPDATE_CONTENT_PROGRESS'; payload: { id: string; progress: number } }
  | { type: 'SELL_CONTENT'; payload: { id: string; quantity: number } }
  | { type: 'START_CONTENT_CREATION'; payload: { type: ContentType; subject: Subject } }
  | { type: 'WORK_ON_CONTENT'; payload: { hours: number } }
  | { type: 'COMPLETE_CONTENT' }
  | { type: 'ADD_CONTENT_SALES'; payload: { amount: number } }
  // 마케팅 관련
  | { type: 'START_CAMPAIGN'; payload: MarketingCampaign }
  | { type: 'END_CAMPAIGN'; payload: string }
  // 이벤트 관련
  | { type: 'TRIGGER_EVENT'; payload: GameEvent }
  | { type: 'RESOLVE_EVENT'; payload: EventChoice | null }
  | { type: 'DISMISS_EVENT' }
  // 플레이어 관련
  | { type: 'UPDATE_STATS'; payload: Partial<PlayerStats> }
  | { type: 'UNLOCK_SKILL'; payload: string }
  | { type: 'ADD_STRESS'; payload: number }
  | { type: 'REDUCE_STRESS'; payload: number }
  // 스테이지 관련
  | { type: 'UPGRADE_STAGE' }
  // 설정 관련
  | { type: 'UPDATE_SETTINGS'; payload: Partial<GameSettings> }
  // 로그 관련
  | { type: 'ADD_LOG'; payload: Omit<GameLogEntry, 'id' | 'turnNumber' | 'timestamp'> };

// 초기 상태 생성 함수
export function createInitialState(playerName: string): GameState {
  return {
    isPlaying: true,
    isPaused: false,
    gameSpeed: 1,
    currentDate: { year: 2024, month: 3, week: 1 },
    turnNumber: 0,
    stage: 'privateTutor',
    stageProgress: 0,
    money: 500000, // 초기 자금 50만원
    monthlyIncome: 0,
    monthlyExpense: 0,
    financialHistory: [],
    taxInfo: {
      incomeThisYear: 0,
      expenseThisYear: 0,
      taxDue: 0,
      lastFiledYear: 2023,
      penalties: 0,
    },
    playerName,
    playerStats: {
      teachingSkill: 50,
      charisma: 50,
      management: 30,
      marketing: 30,
      networking: 30,
      stressManagement: 50,
    },
    skills: [],
    skillPoints: 0,
    stress: 0,
    reputation: 30,
    students: [],
    maxStudents: STAGES.privateTutor.maxStudents,
    instructors: [],
    contents: [],
    contentInProgress: null,
    totalContentSales: 0,
    currentPreparation: {
      timeInvested: 0,
      preparationQuality: 0,
      materialsUsed: [],
      customContent: false,
      level: 'basic',
    },
    weeklyTimeAvailable: STAGES.privateTutor.weeklyTime,
    weeklyTimeUsed: 0,
    facilities: [],
    rentCost: 0,
    location: '',
    marketingCampaigns: [],
    wordOfMouth: 20,
    competitors: [],
    marketShare: 0,
    currentEvent: null,
    eventHistory: [],
    gameLog: [
      {
        id: 'log_0',
        turnNumber: 0,
        type: 'info',
        message: '과외 강사로서의 새로운 시작입니다. 학생을 모집해보세요!',
        timestamp: { year: 2024, month: 3, week: 1 },
      },
    ],
    achievements: [],
    settings: {
      soundEnabled: true,
      musicVolume: 50,
      sfxVolume: 70,
      autoSave: true,
      language: 'ko',
      difficulty: 'normal',
    },
  };
}

// 리듀서 함수
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_NEW_GAME':
      return createInitialState(action.payload.playerName);

    case 'LOAD_GAME':
      return { ...action.payload, isPlaying: true };

    case 'ADVANCE_WEEK': {
      const newDate = advanceDate(state.currentDate);
      const isNewMonth = newDate.week === 1;

      let newState = {
        ...state,
        currentDate: newDate,
        turnNumber: state.turnNumber + 1,
        weeklyTimeUsed: 0,
      };

      // 주간 처리
      newState = processWeeklyUpdates(newState);

      // 월간 처리 (새 달이 시작될 때)
      if (isNewMonth) {
        newState = processMonthlyUpdates(newState);
      }

      // 스트레스 자연 회복
      newState.stress = Math.max(0, newState.stress - GAME_BALANCE.STRESS_RECOVERY_PER_WEEK);

      return newState;
    }

    case 'PAUSE_GAME':
      return { ...state, isPaused: true };

    case 'RESUME_GAME':
      return { ...state, isPaused: false };

    case 'SET_GAME_SPEED':
      return { ...state, gameSpeed: action.payload };

    // 학생 관련
    case 'ADD_STUDENT':
      if (state.students.length >= state.maxStudents) {
        return state;
      }
      return {
        ...state,
        students: [...state.students, action.payload],
        stress: state.stress + GAME_BALANCE.STRESS_PER_STUDENT,
      };

    case 'REMOVE_STUDENT':
      return {
        ...state,
        students: state.students.filter(s => s.id !== action.payload),
      };

    case 'UPDATE_STUDENT':
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.id ? { ...s, ...action.payload.updates } : s
        ),
      };

    // 강사 관련
    case 'HIRE_INSTRUCTOR':
      return {
        ...state,
        instructors: [...state.instructors, action.payload],
      };

    case 'FIRE_INSTRUCTOR':
      return {
        ...state,
        instructors: state.instructors.filter(i => i.id !== action.payload),
      };

    case 'UPDATE_INSTRUCTOR':
      return {
        ...state,
        instructors: state.instructors.map(i =>
          i.id === action.payload.id ? { ...i, ...action.payload.updates } : i
        ),
      };

    // 재정 관련
    case 'ADD_MONEY': {
      const record: FinancialRecord = {
        date: state.currentDate,
        type: 'income',
        category: action.payload.category,
        amount: action.payload.amount,
        description: action.payload.description,
      };
      return {
        ...state,
        money: state.money + action.payload.amount,
        monthlyIncome: state.monthlyIncome + action.payload.amount,
        financialHistory: [...state.financialHistory, record],
        taxInfo: {
          ...state.taxInfo,
          incomeThisYear: state.taxInfo.incomeThisYear + action.payload.amount,
        },
      };
    }

    case 'SPEND_MONEY': {
      const record: FinancialRecord = {
        date: state.currentDate,
        type: 'expense',
        category: action.payload.category,
        amount: action.payload.amount,
        description: action.payload.description,
      };
      return {
        ...state,
        money: state.money - action.payload.amount,
        monthlyExpense: state.monthlyExpense + action.payload.amount,
        financialHistory: [...state.financialHistory, record],
        taxInfo: {
          ...state.taxInfo,
          expenseThisYear: state.taxInfo.expenseThisYear + action.payload.amount,
        },
      };
    }

    case 'PAY_TAXES':
      return {
        ...state,
        money: state.money - state.taxInfo.taxDue - state.taxInfo.penalties,
        taxInfo: {
          ...state.taxInfo,
          lastFiledYear: state.currentDate.year,
          taxDue: 0,
          penalties: 0,
          incomeThisYear: 0,
          expenseThisYear: 0,
        },
      };

    // 수업/콘텐츠 관련
    case 'SET_PREPARATION_LEVEL': {
      const level = PREPARATION_LEVELS[action.payload];
      return {
        ...state,
        currentPreparation: {
          ...state.currentPreparation,
          level: action.payload,
          timeInvested: level.timeRequired,
          preparationQuality: 50 + level.qualityBonus,
        },
      };
    }

    case 'CREATE_CONTENT':
      return {
        ...state,
        contents: [...state.contents, action.payload],
      };

    case 'UPDATE_CONTENT_PROGRESS':
      return {
        ...state,
        contents: state.contents.map(c =>
          c.id === action.payload.id
            ? { ...c, completionRate: Math.min(100, action.payload.progress) }
            : c
        ),
      };

    case 'SELL_CONTENT':
      return {
        ...state,
        contents: state.contents.map(c =>
          c.id === action.payload.id
            ? { ...c, totalSales: c.totalSales + action.payload.quantity }
            : c
        ),
      };

    case 'START_CONTENT_CREATION': {
      if (state.contentInProgress) return state;

      const contentTypeInfo = CONTENT_TYPES[action.payload.type];
      const newContentInProgress: ContentInProgress = {
        type: action.payload.type,
        subject: action.payload.subject,
        hoursWorked: 0,
        totalHoursNeeded: contentTypeInfo.productionTime,
        progress: 0,
        quality: 50,
        startTurn: state.turnNumber,
      };

      return {
        ...state,
        contentInProgress: newContentInProgress,
        money: state.money - contentTypeInfo.productionCost,
      };
    }

    case 'WORK_ON_CONTENT': {
      if (!state.contentInProgress) return state;

      const newHoursWorked = state.contentInProgress.hoursWorked + action.payload.hours;
      const newProgress = Math.min(100, (newHoursWorked / state.contentInProgress.totalHoursNeeded) * 100);
      const qualityBonus = (state.playerStats.teachingSkill / 100) * 20;

      return {
        ...state,
        contentInProgress: {
          ...state.contentInProgress,
          hoursWorked: newHoursWorked,
          progress: newProgress,
          quality: Math.min(100, 50 + qualityBonus + (newProgress / 10)),
        },
      };
    }

    case 'COMPLETE_CONTENT': {
      if (!state.contentInProgress || state.contentInProgress.progress < 100) return state;

      const contentTypeInfo = CONTENT_TYPES[state.contentInProgress.type];
      const newContent: LectureContent = {
        id: `content_${Date.now()}`,
        title: `${contentTypeInfo.name} - ${state.contentInProgress.subject}`,
        subject: state.contentInProgress.subject,
        targetGrades: ['middle1', 'middle2', 'middle3'],
        type: state.contentInProgress.type,
        quality: Math.round(state.contentInProgress.quality),
        productionCost: contentTypeInfo.productionCost,
        productionTime: contentTypeInfo.productionTime,
        completionRate: 100,
        salesEnabled: true,
        salesPrice: contentTypeInfo.salesPrice,
        totalSales: 0,
        createdDate: state.currentDate,
      };

      return {
        ...state,
        contentInProgress: null,
        contents: [...state.contents, newContent],
      };
    }

    case 'ADD_CONTENT_SALES':
      return {
        ...state,
        totalContentSales: state.totalContentSales + action.payload.amount,
        money: state.money + action.payload.amount,
      };

    // 마케팅 관련
    case 'START_CAMPAIGN':
      return {
        ...state,
        marketingCampaigns: [...state.marketingCampaigns, action.payload],
        money: state.money - action.payload.cost,
      };

    case 'END_CAMPAIGN':
      return {
        ...state,
        marketingCampaigns: state.marketingCampaigns.filter(c => c.id !== action.payload),
      };

    // 이벤트 관련
    case 'TRIGGER_EVENT':
      return {
        ...state,
        currentEvent: action.payload,
        isPaused: true,
      };

    case 'RESOLVE_EVENT': {
      if (!state.currentEvent) return state;

      let newState = { ...state };

      if (action.payload && action.payload.effects) {
        const effects = action.payload.effects;
        newState.money += effects.money || 0;
        newState.reputation += effects.reputation || 0;
        newState.stress += effects.stress || 0;
      } else if (state.currentEvent.effects) {
        const effects = state.currentEvent.effects;
        newState.money += effects.money || 0;
        newState.reputation += effects.reputation || 0;
        newState.stress += effects.stress || 0;
      }

      return {
        ...newState,
        currentEvent: null,
        eventHistory: [...state.eventHistory, state.currentEvent.id],
        isPaused: false,
      };
    }

    case 'DISMISS_EVENT':
      return {
        ...state,
        currentEvent: null,
        isPaused: false,
      };

    // 플레이어 관련
    case 'UPDATE_STATS':
      return {
        ...state,
        playerStats: { ...state.playerStats, ...action.payload },
      };

    case 'UNLOCK_SKILL': {
      const skill = state.skills.find(s => s.id === action.payload);
      if (!skill || skill.unlocked || state.skillPoints < skill.cost) {
        return state;
      }
      return {
        ...state,
        skillPoints: state.skillPoints - skill.cost,
        skills: state.skills.map(s =>
          s.id === action.payload ? { ...s, unlocked: true } : s
        ),
        playerStats: {
          teachingSkill: state.playerStats.teachingSkill + (skill.effect.teachingSkill || 0),
          charisma: state.playerStats.charisma + (skill.effect.charisma || 0),
          management: state.playerStats.management + (skill.effect.management || 0),
          marketing: state.playerStats.marketing + (skill.effect.marketing || 0),
          networking: state.playerStats.networking + (skill.effect.networking || 0),
          stressManagement: state.playerStats.stressManagement + (skill.effect.stressManagement || 0),
        },
      };
    }

    case 'ADD_STRESS':
      return {
        ...state,
        stress: Math.min(100, state.stress + action.payload),
      };

    case 'REDUCE_STRESS':
      return {
        ...state,
        stress: Math.max(0, state.stress - action.payload),
      };

    // 스테이지 관련
    case 'UPGRADE_STAGE': {
      const stageOrder: Array<GameState['stage']> = ['privateTutor', 'studyRoom', 'academy', 'expansion'];
      const currentIndex = stageOrder.indexOf(state.stage);

      if (currentIndex >= stageOrder.length - 1) {
        return state;
      }

      const nextStage = stageOrder[currentIndex + 1];
      const nextStageInfo = STAGES[nextStage];

      if (state.money < nextStageInfo.requiredMoney) {
        return state;
      }

      return {
        ...state,
        stage: nextStage,
        stageProgress: 0,
        maxStudents: nextStageInfo.maxStudents,
        weeklyTimeAvailable: nextStageInfo.weeklyTime,
        money: state.money - nextStageInfo.requiredMoney,
      };
    }

    // 설정 관련
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    // 로그 관련
    case 'ADD_LOG': {
      const newLog: GameLogEntry = {
        id: `log_${state.gameLog.length}_${Date.now()}`,
        turnNumber: state.turnNumber,
        timestamp: state.currentDate,
        ...action.payload,
      };
      return {
        ...state,
        gameLog: [...state.gameLog, newLog].slice(-50), // 최대 50개만 유지
      };
    }

    default:
      return state;
  }
}

// 헬퍼 함수들
function advanceDate(date: { year: number; month: number; week: number }) {
  let { year, month, week } = date;
  week++;

  if (week > 4) {
    week = 1;
    month++;
  }

  if (month > 12) {
    month = 1;
    year++;
  }

  return { year, month, week };
}

function processWeeklyUpdates(state: GameState): GameState {
  let newState = { ...state };

  // 학생 성적 업데이트
  newState.students = state.students.map(student => {
    const scoreChange = calculateScoreChange(state, student);
    const newScore = Math.max(0, Math.min(100, student.currentScore + scoreChange));

    // 이탈 위험도 계산
    let dropoutRisk = student.dropoutRisk;
    if (scoreChange < 0) {
      dropoutRisk += 5;
    } else if (scoreChange > 5) {
      dropoutRisk -= 3;
    }

    return {
      ...student,
      previousScore: student.currentScore,
      currentScore: newScore,
      lastScoreChange: scoreChange,
      dropoutRisk: Math.max(0, Math.min(100, dropoutRisk)),
    };
  });

  // 마케팅 캠페인 효과 적용
  const activeCampaigns = state.marketingCampaigns.filter(c => c.isActive);
  if (activeCampaigns.length > 0) {
    const marketingEffect = activeCampaigns.reduce((sum, c) => sum + c.effectiveness * 0.1, 0);
    newState.wordOfMouth = Math.min(100, state.wordOfMouth + marketingEffect);
  }

  // 입소문 자연 감소
  newState.wordOfMouth = Math.max(0, newState.wordOfMouth - GAME_BALANCE.WORD_OF_MOUTH_DECAY);

  return newState;
}

function processMonthlyUpdates(state: GameState): GameState {
  let newState = { ...state };

  // 수강료 수입
  const tuitionIncome = state.students
    .filter(s => s.tuitionPaid)
    .reduce((sum, s) => sum + s.tuitionAmount, 0);

  newState.money += tuitionIncome;
  newState.monthlyIncome = tuitionIncome;

  // 월 고정 지출 (월세, 강사 급여 등)
  const rentExpense = state.rentCost;
  const salaryExpense = state.instructors.reduce((sum, i) => sum + i.salary, 0);
  const totalExpense = rentExpense + salaryExpense;

  newState.money -= totalExpense;
  newState.monthlyExpense = totalExpense;

  // 재정 기록
  if (tuitionIncome > 0) {
    newState.financialHistory = [
      ...newState.financialHistory,
      {
        date: state.currentDate,
        type: 'income',
        category: '수강료',
        amount: tuitionIncome,
        description: `${state.students.length}명 수강료`,
      },
    ];
  }

  if (totalExpense > 0) {
    newState.financialHistory = [
      ...newState.financialHistory,
      {
        date: state.currentDate,
        type: 'expense',
        category: '고정지출',
        amount: totalExpense,
        description: `월세 및 급여`,
      },
    ];
  }

  // 학생 등록 기간 증가
  newState.students = newState.students.map(s => ({
    ...s,
    monthsEnrolled: s.monthsEnrolled + 1,
    tuitionPaid: true, // 다음 달 납부 대기로 리셋
  }));

  return newState;
}

function calculateScoreChange(state: GameState, student: Student): number {
  const { playerStats, currentPreparation, instructors } = state;
  const prepLevel = PREPARATION_LEVELS[currentPreparation.level];

  // 담당 강사 찾기
  const assignedInstructor = instructors.find(i => i.assignedStudents.includes(student.id));

  // 교수 역량: 담당 강사가 있으면 강사 역량 사용, 없으면 플레이어 역량 사용
  const teachingSkill = assignedInstructor
    ? assignedInstructor.teachingSkill
    : playerStats.teachingSkill;

  // 기본 공식
  const teachingFactor = (teachingSkill / 100) * 0.3;
  const attitudeFactor = (student.attitude / 100) * 0.3;
  const prepFactor = ((50 + prepLevel.qualityBonus) / 100) * 0.2;
  const potentialFactor = (student.potential / 100) * 0.1;
  const randomFactor = (Math.random() - 0.3) * 0.1; // 약간의 운

  // 강사 인기도 보너스 (담당 강사가 있는 경우)
  const popularityBonus = assignedInstructor
    ? (assignedInstructor.popularity / 100) * 0.05
    : 0;

  const baseChange = (teachingFactor + attitudeFactor + prepFactor + potentialFactor + randomFactor + popularityBonus) * 10;

  // 범위 제한
  return Math.max(
    GAME_BALANCE.MIN_SCORE_CHANGE,
    Math.min(GAME_BALANCE.MAX_SCORE_CHANGE, Math.round(baseChange))
  );
}
