import type { Grade, Subject, GameStage, PreparationLevel, ContentType, MarketingChannel } from '../types/game';

// 학년 정보
export const GRADES: Record<Grade, { name: string; level: number }> = {
  elementary1: { name: '초1', level: 1 },
  elementary2: { name: '초2', level: 2 },
  elementary3: { name: '초3', level: 3 },
  elementary4: { name: '초4', level: 4 },
  elementary5: { name: '초5', level: 5 },
  elementary6: { name: '초6', level: 6 },
  middle1: { name: '중1', level: 7 },
  middle2: { name: '중2', level: 8 },
  middle3: { name: '중3', level: 9 },
  high1: { name: '고1', level: 10 },
  high2: { name: '고2', level: 11 },
  high3: { name: '고3', level: 12 },
};

// 과목 정보
export const SUBJECTS: Record<Subject, { name: string; emoji: string }> = {
  korean: { name: '국어', emoji: '📖' },
  english: { name: '영어', emoji: '🔤' },
  math: { name: '수학', emoji: '🔢' },
  science: { name: '과학', emoji: '🔬' },
  social: { name: '사회', emoji: '🌍' },
  history: { name: '역사', emoji: '📜' },
};

// 스테이지 정보
export const STAGES: Record<GameStage, {
  name: string;
  description: string;
  requiredMoney: number;
  maxStudents: number;
  weeklyTime: number;
}> = {
  privateTutor: {
    name: '개인 과외 강사',
    description: '학생 가정을 방문하여 1:1 과외를 진행합니다.',
    requiredMoney: 0,
    maxStudents: 5,
    weeklyTime: 40,
  },
  studyRoom: {
    name: '공부방 운영',
    description: '작은 공간을 임대하여 소규모 그룹 수업을 진행합니다.',
    requiredMoney: 10000000, // 1천만원
    maxStudents: 9,
    weeklyTime: 50,
  },
  academy: {
    name: '학원 설립',
    description: '정식 학원을 설립하여 다수의 강사와 함께 운영합니다.',
    requiredMoney: 50000000, // 5천만원
    maxStudents: 50,
    weeklyTime: 30,
  },
  expansion: {
    name: '학원 확장',
    description: '분원을 설립하고 브랜드를 확장합니다.',
    requiredMoney: 100000000, // 1억원
    maxStudents: 200,
    weeklyTime: 20,
  },
};

// 수업 준비 레벨 정보
export const PREPARATION_LEVELS: Record<PreparationLevel, {
  name: string;
  timeRequired: number;
  cost: number;
  qualityBonus: number;
  satisfactionBonus: number;
}> = {
  none: {
    name: '무준비',
    timeRequired: 0,
    cost: 0,
    qualityBonus: -20,
    satisfactionBonus: -15,
  },
  basic: {
    name: '기본 준비',
    timeRequired: 2,
    cost: 10000,
    qualityBonus: 0,
    satisfactionBonus: 0,
  },
  thorough: {
    name: '충실한 준비',
    timeRequired: 4,
    cost: 30000,
    qualityBonus: 15,
    satisfactionBonus: 10,
  },
  perfect: {
    name: '완벽한 준비',
    timeRequired: 6,
    cost: 50000,
    qualityBonus: 30,
    satisfactionBonus: 20,
  },
};

// 콘텐츠 타입 정보
export const CONTENT_TYPES: Record<ContentType, {
  name: string;
  emoji: string;
  productionTime: number;
  productionCost: number;
  qualityBonus: number;
  salesPrice: number;
}> = {
  note: {
    name: '요약 노트',
    emoji: '📝',
    productionTime: 5,
    productionCost: 20000,
    qualityBonus: 10,
    salesPrice: 5000,
  },
  textbook: {
    name: '자체 교재',
    emoji: '📚',
    productionTime: 40,
    productionCost: 500000,
    qualityBonus: 25,
    salesPrice: 20000,
  },
  video: {
    name: '강의 영상',
    emoji: '🎬',
    productionTime: 20,
    productionCost: 300000,
    qualityBonus: 20,
    salesPrice: 10000,
  },
  workbook: {
    name: '문제집',
    emoji: '📋',
    productionTime: 30,
    productionCost: 200000,
    qualityBonus: 15,
    salesPrice: 15000,
  },
  conceptCard: {
    name: '개념 카드',
    emoji: '💡',
    productionTime: 10,
    productionCost: 50000,
    qualityBonus: 12,
    salesPrice: 8000,
  },
};

// 마케팅 채널 정보
export const MARKETING_CHANNELS: Record<MarketingChannel, {
  name: string;
  emoji: string;
  baseCost: number;
  effectiveness: number;
  duration: number;
  availableFrom: GameStage;
}> = {
  flyer: {
    name: '전단지',
    emoji: '📄',
    baseCost: 100000,
    effectiveness: 20,
    duration: 2,
    availableFrom: 'privateTutor',
  },
  referral: {
    name: '학부모 소개',
    emoji: '🤝',
    baseCost: 0,
    effectiveness: 80,
    duration: 0,
    availableFrom: 'privateTutor',
  },
  naverCafe: {
    name: '네이버 카페',
    emoji: '☕',
    baseCost: 50000,
    effectiveness: 40,
    duration: 4,
    availableFrom: 'studyRoom',
  },
  instagram: {
    name: '인스타그램',
    emoji: '📸',
    baseCost: 200000,
    effectiveness: 50,
    duration: 4,
    availableFrom: 'studyRoom',
  },
  blog: {
    name: '블로그 체험단',
    emoji: '✏️',
    baseCost: 300000,
    effectiveness: 45,
    duration: 8,
    availableFrom: 'academy',
  },
  youtube: {
    name: '유튜브',
    emoji: '🎥',
    baseCost: 1000000,
    effectiveness: 70,
    duration: 12,
    availableFrom: 'academy',
  },
  busAd: {
    name: '버스 광고',
    emoji: '🚌',
    baseCost: 2000000,
    effectiveness: 55,
    duration: 4,
    availableFrom: 'expansion',
  },
};

// 세금 구간 (종합소득세)
export const TAX_BRACKETS = [
  { min: 0, max: 14000000, rate: 0.06 },
  { min: 14000000, max: 50000000, rate: 0.15 },
  { min: 50000000, max: 88000000, rate: 0.24 },
  { min: 88000000, max: 150000000, rate: 0.35 },
  { min: 150000000, max: 300000000, rate: 0.38 },
  { min: 300000000, max: 500000000, rate: 0.40 },
  { min: 500000000, max: 1000000000, rate: 0.42 },
  { min: 1000000000, max: Infinity, rate: 0.45 },
];

// 4대보험 요율
export const INSURANCE_RATES = {
  nationalPension: 0.045,      // 국민연금 4.5%
  healthInsurance: 0.0349,     // 건강보험 3.49%
  longTermCare: 0.004,         // 장기요양 0.4% (건강보험의 12.27%)
  employmentInsurance: 0.009,  // 고용보험 0.9%
  industrialAccident: 0.007,   // 산재보험 0.7% (업종별 상이)
};

// 이름 생성용 데이터
export const KOREAN_SURNAMES = [
  '김', '이', '박', '최', '정', '강', '조', '윤', '장', '임',
  '한', '오', '서', '신', '권', '황', '안', '송', '류', '전',
];

export const KOREAN_GIVEN_NAMES = [
  '민수', '서연', '지훈', '수아', '도윤', '하은', '예준', '지우',
  '서준', '하윤', '주원', '서현', '지민', '채원', '현우', '지아',
  '민준', '서영', '우진', '하린', '준서', '유나', '건우', '소율',
];

// 학원 이름 생성용
export const ACADEMY_PREFIXES = [
  '명문', '탑', '수석', '엘리트', '퍼스트', '스마트', '드림', '빅',
  '스타', '로열', '프리미엄', '골드', '플래티넘', '챔피언',
];

export const ACADEMY_SUFFIXES = [
  '학원', '아카데미', '스터디', '에듀', '클래스', '러닝센터',
];

// 게임 밸런스 상수
export const GAME_BALANCE = {
  // 시간
  WEEKS_PER_YEAR: 52,

  // 과외비/수강료 기준
  BASE_TUITION_ELEMENTARY: 200000,
  BASE_TUITION_MIDDLE: 300000,
  BASE_TUITION_HIGH: 400000,

  // 성적 변화
  MIN_SCORE_CHANGE: -10,
  MAX_SCORE_CHANGE: 15,

  // 스트레스
  STRESS_PER_STUDENT: 2,
  STRESS_RECOVERY_PER_WEEK: 5,
  BURNOUT_THRESHOLD: 100,

  // 평판
  REPUTATION_GAIN_PER_SUCCESS: 3,
  REPUTATION_LOSS_PER_FAILURE: 5,

  // 이탈
  DROPOUT_THRESHOLD: 70,

  // 입소문
  WORD_OF_MOUTH_DECAY: 2,

  // 파산
  BANKRUPTCY_THRESHOLD: -10000000,
};

// 시즌 정보
export const SEASONS = {
  SPRING_SEMESTER_START: { month: 3, week: 1 },
  FALL_SEMESTER_START: { month: 9, week: 1 },
  SUMMER_VACATION: { month: 7, week: 3 },
  WINTER_VACATION: { month: 12, week: 3 },
  MIDTERM_EXAM: [{ month: 4, week: 3 }, { month: 10, week: 3 }],
  FINAL_EXAM: [{ month: 6, week: 3 }, { month: 11, week: 3 }],
  TAX_SEASON: { month: 5, week: 1 },
};
