// 게임 스테이지 정의
export type GameStage = 'privateTutor' | 'studyRoom' | 'academy' | 'expansion';

// 학년 타입
export type Grade =
  | 'elementary1' | 'elementary2' | 'elementary3' | 'elementary4' | 'elementary5' | 'elementary6'
  | 'middle1' | 'middle2' | 'middle3'
  | 'high1' | 'high2' | 'high3';

// 과목 타입
export type Subject = 'korean' | 'english' | 'math' | 'science' | 'social' | 'history';

// 학부모 유형
export type ParentType = 'highExpectation' | 'neglectful' | 'reasonable' | 'complainer';

// 학생 인터페이스
export interface Student {
  id: string;
  name: string;
  grade: Grade;
  subject: Subject;
  currentScore: number;        // 현재 성적 (0-100)
  previousScore: number;       // 이전 성적
  potential: number;           // 잠재력 (0-100)
  attitude: number;            // 학습 태도 (0-100)
  parentType: ParentType;
  parentSatisfaction: number;  // 학부모 만족도 (0-100)
  tuitionPaid: boolean;        // 수강료 납부 여부
  tuitionAmount: number;       // 수강료 금액
  monthsEnrolled: number;      // 등록 개월수
  dropoutRisk: number;         // 이탈 위험도 (0-100)
  lastScoreChange: number;     // 마지막 성적 변화
  enrolledDate: GameDate;      // 등록일
}

// 강사 인터페이스
export interface Instructor {
  id: string;
  name: string;
  subjects: Subject[];
  experience: number;          // 경력 (년)
  teachingSkill: number;       // 교수 역량 (0-100)
  popularity: number;          // 인기도 (0-100)
  salary: number;              // 월급
  satisfaction: number;        // 만족도 (0-100)
  loyalty: number;             // 충성도 (0-100)
  studentCapacity: number;     // 담당 가능 학생수
  assignedStudents: string[];  // 담당 학생 ID 목록
}

// 강의 콘텐츠 타입
export type ContentType = 'note' | 'textbook' | 'video' | 'workbook' | 'conceptCard';

// 강의 콘텐츠 인터페이스
export interface LectureContent {
  id: string;
  title: string;
  subject: Subject;
  targetGrades: Grade[];
  type: ContentType;
  quality: number;             // 품질 (0-100)
  productionCost: number;
  productionTime: number;      // 필요 시간 (시간)
  completionRate: number;      // 완성도 (0-100%)
  salesEnabled: boolean;
  salesPrice: number;
  totalSales: number;
  createdDate: GameDate;
}

// 제작 중인 콘텐츠
export interface ContentInProgress {
  type: ContentType;
  subject: Subject;
  hoursWorked: number;         // 투자한 시간
  totalHoursNeeded: number;    // 필요한 총 시간
  progress: number;            // 진행률 (0-100)
  quality: number;             // 예상 품질
  startTurn: number;           // 시작한 턴
}

// 수업 준비 레벨
export type PreparationLevel = 'none' | 'basic' | 'thorough' | 'perfect';

// 수업 준비 정보
export interface LessonPreparation {
  timeInvested: number;
  preparationQuality: number;
  materialsUsed: string[];
  customContent: boolean;
  level: PreparationLevel;
}

// 게임 날짜
export interface GameDate {
  year: number;
  month: number;
  week: number;
}

// 시설 타입
export type FacilityType =
  | 'classroom' | 'restroom' | 'fireEquipment' | 'hvac'
  | 'studyRoom' | 'counselingRoom' | 'lounge' | 'snackBar';

// 시설 인터페이스
export interface Facility {
  type: FacilityType;
  level: number;               // 시설 등급 (1-5)
  condition: number;           // 상태 (0-100)
  capacity: number;            // 수용 인원
  maintenanceCost: number;     // 월 유지비
}

// 마케팅 채널
export type MarketingChannel =
  | 'flyer' | 'referral' | 'naverCafe' | 'instagram'
  | 'blog' | 'youtube' | 'busAd';

// 마케팅 캠페인
export interface MarketingCampaign {
  id: string;
  channel: MarketingChannel;
  cost: number;
  duration: number;            // 주 단위
  effectiveness: number;       // 효과 (0-100)
  startDate: GameDate;
  isActive: boolean;
}

// 경쟁 학원
export interface CompetitorAcademy {
  id: string;
  name: string;
  reputation: number;
  studentCount: number;
  priceLevel: 'low' | 'mid' | 'high';
  specialty: Subject;
  marketingIntensity: number;
  aggressiveness: number;
}

// 이벤트 타입
export type EventType = 'positive' | 'negative' | 'choice';

// 이벤트 선택지
export interface EventChoice {
  id: string;
  text: string;
  effects: Partial<EventEffects>;
}

// 이벤트 효과
export interface EventEffects {
  money: number;
  reputation: number;
  stress: number;
  studentChange: number;
  instructorSatisfaction: number;
}

// 게임 이벤트
export interface GameEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  choices?: EventChoice[];
  effects?: EventEffects;
  stage?: GameStage[];         // 발생 가능 스테이지
  probability: number;         // 발생 확률
  isOneTime: boolean;          // 1회성 이벤트 여부
  triggered?: boolean;         // 이미 발생했는지
}

// 플레이어 스탯
export interface PlayerStats {
  teachingSkill: number;       // 교수 역량
  charisma: number;            // 카리스마
  management: number;          // 경영 능력
  marketing: number;           // 마케팅 감각
  networking: number;          // 네트워킹
  stressManagement: number;    // 스트레스 관리
}

// 스킬 트리 노드
export interface SkillNode {
  id: string;
  name: string;
  description: string;
  category: 'education' | 'management' | 'marketing';
  cost: number;                // 스킬 포인트
  prerequisite?: string[];     // 선행 스킬 ID
  unlocked: boolean;
  effect: Partial<PlayerStats>;
}

// 재정 기록
export interface FinancialRecord {
  date: GameDate;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
}

// 세금 정보
export interface TaxInfo {
  incomeThisYear: number;
  expenseThisYear: number;
  taxDue: number;
  lastFiledYear: number;
  penalties: number;
}

// 엔딩 타입
export type EndingType =
  | 'regionTop' | 'entrepreneur' | 'starInstructor' | 'franchise'  // 성공
  | 'bankruptcy' | 'burnout' | 'closure' | 'legalIssue';           // 실패

// 업적
export interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: string;
  unlocked: boolean;
  unlockedDate?: GameDate;
  reward?: number;             // 보상 (게임 내 화폐)
}

// 게임 설정
export interface GameSettings {
  soundEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  autoSave: boolean;
  language: 'ko' | 'en';
  difficulty: 'easy' | 'normal' | 'hard';
}

// 유저 정보 (유료 서비스)
export interface UserAccount {
  id: string;
  email: string;
  displayName: string;
  isPremium: boolean;
  premiumExpiry?: Date;
  createdAt: Date;
  lastLogin: Date;
  totalPlayTime: number;
  achievements: string[];
}

// 게임 상태
export interface GameState {
  // 메타 정보
  isPlaying: boolean;
  isPaused: boolean;
  gameSpeed: 1 | 2 | 3;

  // 시간
  currentDate: GameDate;
  turnNumber: number;

  // 스테이지
  stage: GameStage;
  stageProgress: number;       // 다음 스테이지 진행도 (0-100)

  // 재정
  money: number;
  monthlyIncome: number;
  monthlyExpense: number;
  financialHistory: FinancialRecord[];
  taxInfo: TaxInfo;

  // 플레이어
  playerName: string;
  playerStats: PlayerStats;
  skills: SkillNode[];
  skillPoints: number;
  stress: number;              // 스트레스 (0-100)
  reputation: number;          // 평판 (0-100)

  // 학생
  students: Student[];
  maxStudents: number;

  // 강사 (Stage 3+)
  instructors: Instructor[];

  // 콘텐츠
  contents: LectureContent[];
  contentInProgress: ContentInProgress | null;
  totalContentSales: number;
  currentPreparation: LessonPreparation;
  weeklyTimeAvailable: number;
  weeklyTimeUsed: number;

  // 시설
  facilities: Facility[];
  rentCost: number;
  location: string;

  // 마케팅
  marketingCampaigns: MarketingCampaign[];
  wordOfMouth: number;         // 입소문 점수 (0-100)

  // 경쟁
  competitors: CompetitorAcademy[];
  marketShare: number;

  // 이벤트
  currentEvent: GameEvent | null;
  eventHistory: string[];      // 발생한 이벤트 ID

  // 게임 로그
  gameLog: GameLogEntry[];

  // 업적
  achievements: Achievement[];

  // 설정
  settings: GameSettings;
}

// 게임 로그 엔트리
export interface GameLogEntry {
  id: string;
  turnNumber: number;
  type: 'info' | 'success' | 'warning' | 'event' | 'money';
  message: string;
  timestamp: GameDate;
}

// 저장 데이터
export interface SaveData {
  id: string;
  name: string;
  savedAt: Date;
  playTime: number;
  gameState: GameState;
  thumbnail?: string;
}
