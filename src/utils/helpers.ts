import type { Grade, Student, GameDate, Instructor, Subject } from '../types/game';
import {
  KOREAN_SURNAMES,
  KOREAN_GIVEN_NAMES,
  GRADES,
  GAME_BALANCE,
} from '../data/constants';

// 랜덤 ID 생성
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// 랜덤 한국 이름 생성
export function generateKoreanName(): string {
  const surname = KOREAN_SURNAMES[Math.floor(Math.random() * KOREAN_SURNAMES.length)];
  const givenName = KOREAN_GIVEN_NAMES[Math.floor(Math.random() * KOREAN_GIVEN_NAMES.length)];
  return `${surname}${givenName}`;
}

// 금액 포맷팅 (한국 원화)
export function formatMoney(amount: number): string {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (absAmount >= 100000000) {
    return `${sign}${(absAmount / 100000000).toFixed(1)}억원`;
  } else if (absAmount >= 10000) {
    return `${sign}${(absAmount / 10000).toFixed(0)}만원`;
  } else {
    return `${sign}${absAmount.toLocaleString()}원`;
  }
}

// 날짜 포맷팅
export function formatDate(date: GameDate): string {
  return `${date.year}년 ${date.month}월 ${date.week}주차`;
}

// 날짜를 간단하게 포맷팅
export function formatDateShort(date: GameDate): string {
  return `${date.year}.${date.month.toString().padStart(2, '0')}.W${date.week}`;
}

// 퍼센트 포맷팅
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

// 학년 표시 문자열
export function getGradeDisplay(grade: Grade): string {
  return GRADES[grade].name;
}

// 수강료 계산 (학년 기반)
export function calculateTuition(grade: Grade): number {
  const level = GRADES[grade].level;
  if (level <= 6) {
    return GAME_BALANCE.BASE_TUITION_ELEMENTARY;
  } else if (level <= 9) {
    return GAME_BALANCE.BASE_TUITION_MIDDLE;
  } else {
    return GAME_BALANCE.BASE_TUITION_HIGH;
  }
}

// 학생 잠재력 생성 (학년 기반 가중치)
export function generatePotential(grade: Grade): number {
  const level = GRADES[grade].level;
  // 저학년일수록 잠재력 범위가 넓음
  const baseMin = 30 + (level * 2);
  const baseMax = 90 - (level * 2);
  return Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;
}

// 랜덤 학생 생성
export function generateRandomStudent(
  currentDate: GameDate,
  subjects: Array<'korean' | 'english' | 'math' | 'science' | 'social' | 'history'> = ['korean', 'english', 'math']
): Omit<Student, 'id'> {
  const grades: Grade[] = [
    'elementary4', 'elementary5', 'elementary6',
    'middle1', 'middle2', 'middle3',
    'high1', 'high2',
  ];

  const parentTypes: Array<'highExpectation' | 'neglectful' | 'reasonable' | 'complainer'> = [
    'highExpectation', 'neglectful', 'reasonable', 'reasonable', 'reasonable', 'complainer',
  ];

  const grade = grades[Math.floor(Math.random() * grades.length)];
  const subject = subjects[Math.floor(Math.random() * subjects.length)];
  const potential = generatePotential(grade);
  const currentScore = Math.floor(Math.random() * 40) + 40; // 40-80

  return {
    name: generateKoreanName(),
    grade,
    subject,
    currentScore,
    previousScore: currentScore,
    potential,
    attitude: Math.floor(Math.random() * 40) + 50, // 50-90
    parentType: parentTypes[Math.floor(Math.random() * parentTypes.length)],
    parentSatisfaction: 70,
    tuitionPaid: true,
    tuitionAmount: calculateTuition(grade),
    monthsEnrolled: 0,
    dropoutRisk: 10,
    lastScoreChange: 0,
    enrolledDate: currentDate,
  };
}

// 성적 변화 색상
export function getScoreChangeColor(change: number): string {
  if (change > 5) return 'text-green-600';
  if (change > 0) return 'text-green-500';
  if (change === 0) return 'text-gray-500';
  if (change > -5) return 'text-red-500';
  return 'text-red-600';
}

// 위험도 색상
export function getRiskColor(risk: number): string {
  if (risk < 30) return 'text-green-500';
  if (risk < 60) return 'text-yellow-500';
  if (risk < 80) return 'text-orange-500';
  return 'text-red-500';
}

// 만족도 별표시
export function getSatisfactionStars(satisfaction: number): string {
  const fullStars = Math.floor(satisfaction / 20);
  const halfStar = satisfaction % 20 >= 10 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStar;

  return '★'.repeat(fullStars) + (halfStar ? '☆' : '') + '☆'.repeat(emptyStars);
}

// 진행도 바 색상
export function getProgressBarColor(value: number): string {
  if (value >= 80) return 'bg-green-500';
  if (value >= 60) return 'bg-blue-500';
  if (value >= 40) return 'bg-yellow-500';
  if (value >= 20) return 'bg-orange-500';
  return 'bg-red-500';
}

// 시즌 확인
export function getCurrentSeason(date: GameDate): 'spring' | 'summer' | 'fall' | 'winter' {
  const month = date.month;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'fall';
  return 'winter';
}

// 시험 시즌 확인
export function isExamSeason(date: GameDate): boolean {
  const { month, week } = date;
  // 중간고사: 4월 3-4주, 10월 3-4주
  // 기말고사: 6월 3-4주, 11월 3-4주
  const examPeriods = [
    { month: 4, weeks: [3, 4] },
    { month: 6, weeks: [3, 4] },
    { month: 10, weeks: [3, 4] },
    { month: 11, weeks: [3, 4] },
  ];

  return examPeriods.some(period => period.month === month && period.weeks.includes(week));
}

// 방학 확인
export function isVacation(date: GameDate): boolean {
  const month = date.month;
  return (month === 7 || month === 8) || (month === 12 || month === 1 || month === 2);
}

// 세금 계산
export function calculateTax(income: number, expenses: number): number {
  const taxableIncome = Math.max(0, income - expenses);
  let tax = 0;

  const brackets = [
    { limit: 14000000, rate: 0.06 },
    { limit: 50000000, rate: 0.15 },
    { limit: 88000000, rate: 0.24 },
    { limit: 150000000, rate: 0.35 },
    { limit: 300000000, rate: 0.38 },
    { limit: 500000000, rate: 0.40 },
    { limit: 1000000000, rate: 0.42 },
    { limit: Infinity, rate: 0.45 },
  ];

  let remainingIncome = taxableIncome;
  let previousLimit = 0;

  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;

    const taxableInBracket = Math.min(remainingIncome, bracket.limit - previousLimit);
    tax += taxableInBracket * bracket.rate;
    remainingIncome -= taxableInBracket;
    previousLimit = bracket.limit;
  }

  return Math.round(tax);
}

// 클램프 함수
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// 랜덤 범위 숫자
export function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 랜덤 강사 생성
export function generateRandomInstructor(): Omit<Instructor, 'id'> {
  const allSubjects: Subject[] = ['korean', 'english', 'math', 'science', 'social', 'history'];

  // 1-3개의 과목을 랜덤하게 선택
  const numSubjects = randomBetween(1, 3);
  const shuffled = [...allSubjects].sort(() => Math.random() - 0.5);
  const subjects = shuffled.slice(0, numSubjects);

  // 경력 (0-15년)
  const experience = randomBetween(0, 15);

  // 경력에 따른 기본 스탯 보정
  const expBonus = experience * 2;

  // 교수 역량 (경력 + 랜덤)
  const teachingSkill = clamp(randomBetween(40, 70) + expBonus, 30, 95);

  // 인기도
  const popularity = clamp(randomBetween(30, 60) + Math.floor(expBonus / 2), 20, 90);

  // 급여 계산 (경력과 스킬 기반)
  const baseSalary = 2000000; // 기본 200만원
  const experienceBonus = experience * 100000; // 경력당 10만원
  const skillBonus = (teachingSkill - 50) * 20000; // 스킬 50 기준으로 ±
  const salary = Math.round((baseSalary + experienceBonus + skillBonus) / 10000) * 10000;

  // 담당 가능 학생수 (경력에 따라)
  const studentCapacity = 5 + Math.floor(experience / 3);

  return {
    name: generateKoreanName(),
    subjects,
    experience,
    teachingSkill,
    popularity,
    salary,
    satisfaction: 70,
    loyalty: 50 + randomBetween(0, 30),
    studentCapacity,
    assignedStudents: [],
  };
}
