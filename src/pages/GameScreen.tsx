import { useState, useEffect, useCallback } from 'react';
import { useGame } from '../store/GameContext';
import {
  Users,
  DollarSign,
  TrendingUp,
  Star,
  BookOpen,
  FileText,
  Megaphone,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Info,
  Clock,
  Target,
  Brain,
  Heart,
  Zap,
  Award,
  Play,
  Pause,
  UserPlus,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ProgressBar } from '../components/common/ProgressBar';
import { EventModal } from '../components/game/EventModal';
import { selectRandomEvent } from '../data/events';
import {
  formatMoney,
  formatDate,
  getGradeDisplay,
  getScoreChangeColor,
  getSatisfactionStars,
  generateRandomStudent,
  generateRandomInstructor,
  generateId,
} from '../utils/helpers';
import { STAGES, PREPARATION_LEVELS, SUBJECTS, GAME_BALANCE, CONTENT_TYPES } from '../data/constants';
import type { Student, PreparationLevel, GameLogEntry, ContentType, Subject, Instructor } from '../types/game';

type TabType = 'dashboard' | 'prep' | 'content' | 'students' | 'instructor' | 'finance';

export function GameScreen() {
  const { state, dispatch } = useGame();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [showRecruitModal, setShowRecruitModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [showInstructorModal, setShowInstructorModal] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Omit<Student, 'id'>[]>([]);
  const [availableInstructors, setAvailableInstructors] = useState<Omit<Instructor, 'id'>[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);

  const stageInfo = STAGES[state.stage];

  // 랜덤 이벤트 체크
  const checkRandomEvent = useCallback(() => {
    if (state.currentEvent || state.isPaused) return;

    const event = selectRandomEvent(state.stage, state.eventHistory);
    if (event) {
      dispatch({ type: 'TRIGGER_EVENT', payload: event });
      dispatch({
        type: 'ADD_LOG',
        payload: { type: 'event', message: `이벤트 발생: ${event.title}` },
      });
    }
  }, [state.stage, state.eventHistory, state.currentEvent, state.isPaused, dispatch]);

  // 게임 오버 체크
  const checkGameOver = useCallback(() => {
    if (state.money <= GAME_BALANCE.BANKRUPTCY_THRESHOLD) {
      dispatch({
        type: 'ADD_LOG',
        payload: { type: 'warning', message: '파산 위기! 자금이 바닥났습니다.' },
      });
      return true;
    }

    if (state.stress >= GAME_BALANCE.BURNOUT_THRESHOLD) {
      dispatch({
        type: 'ADD_LOG',
        payload: { type: 'warning', message: '번아웃! 스트레스가 한계에 도달했습니다.' },
      });
      return true;
    }

    return false;
  }, [state.money, state.stress, dispatch]);

  // 턴 변경 시 이벤트 체크
  useEffect(() => {
    if (state.turnNumber > 0) {
      checkGameOver();
      checkRandomEvent();
    }
  }, [state.turnNumber, checkRandomEvent, checkGameOver]);

  // 다음 주 진행
  const handleAdvanceWeek = () => {
    dispatch({ type: 'ADVANCE_WEEK' });
    dispatch({
      type: 'ADD_LOG',
      payload: { type: 'info', message: '새로운 주가 시작되었습니다.' },
    });

    // 학생 성적 변화 로그
    state.students.forEach((student) => {
      if (student.lastScoreChange !== 0) {
        dispatch({
          type: 'ADD_LOG',
          payload: {
            type: student.lastScoreChange > 0 ? 'success' : 'warning',
            message: `${student.name} 성적 ${student.lastScoreChange > 0 ? '+' : ''}${student.lastScoreChange}점`,
          },
        });
      }
    });
  };

  // 학생 모집
  const handleRecruit = () => {
    const candidates = Array.from({ length: 3 }, () =>
      generateRandomStudent(state.currentDate)
    );
    setAvailableStudents(candidates);
    setShowRecruitModal(true);
  };

  const handleAddStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: generateId(),
    };
    dispatch({ type: 'ADD_STUDENT', payload: newStudent });
    dispatch({
      type: 'ADD_LOG',
      payload: { type: 'success', message: `${newStudent.name} 학생이 등록했습니다!` },
    });
    setShowRecruitModal(false);
  };

  // 강사 채용 검색
  const handleSearchInstructors = () => {
    const candidates = Array.from({ length: 3 }, () => generateRandomInstructor());
    setAvailableInstructors(candidates);
    setShowInstructorModal(true);
  };

  // 강사 채용
  const handleHireInstructor = (instructorData: Omit<Instructor, 'id'>) => {
    const newInstructor: Instructor = {
      ...instructorData,
      id: generateId(),
    };
    dispatch({ type: 'HIRE_INSTRUCTOR', payload: newInstructor });
    dispatch({
      type: 'ADD_LOG',
      payload: { type: 'success', message: `${newInstructor.name} 강사를 채용했습니다!` },
    });
    setShowInstructorModal(false);
  };

  // 강사 해고
  const handleFireInstructor = (instructor: Instructor) => {
    if (confirm(`정말 ${instructor.name} 강사를 해고하시겠습니까?`)) {
      dispatch({ type: 'FIRE_INSTRUCTOR', payload: instructor.id });
      dispatch({
        type: 'ADD_LOG',
        payload: { type: 'warning', message: `${instructor.name} 강사가 학원을 떠났습니다.` },
      });
      setSelectedInstructor(null);
    }
  };

  // 수업 준비 레벨 설정
  const handleSetPreparationLevel = (level: PreparationLevel) => {
    dispatch({ type: 'SET_PREPARATION_LEVEL', payload: level });
    const levelInfo = PREPARATION_LEVELS[level];
    dispatch({
      type: 'ADD_LOG',
      payload: { type: 'info', message: `수업 준비: ${levelInfo.name} (+${levelInfo.qualityBonus}% 품질)` },
    });
  };

  // 콘텐츠 제작 시작
  const handleStartContent = (contentType: ContentType) => {
    const subjectKeys = Object.keys(SUBJECTS) as Subject[];
    const randomSubject = subjectKeys[Math.floor(Math.random() * subjectKeys.length)];
    const contentInfo = CONTENT_TYPES[contentType];

    if (state.money < contentInfo.productionCost) {
      dispatch({
        type: 'ADD_LOG',
        payload: { type: 'warning', message: `제작 비용이 부족합니다! (${formatMoney(contentInfo.productionCost)}원 필요)` },
      });
      return;
    }

    dispatch({
      type: 'START_CONTENT_CREATION',
      payload: { type: contentType, subject: randomSubject },
    });
    dispatch({
      type: 'ADD_LOG',
      payload: { type: 'info', message: `${contentInfo.name} 제작을 시작합니다! (-${formatMoney(contentInfo.productionCost)}원)` },
    });
    setShowContentModal(false);
  };

  // 로그 아이콘 가져오기
  const getLogIcon = (type: GameLogEntry['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'event':
        return <Star className="w-4 h-4 text-purple-500" />;
      case 'money':
        return <DollarSign className="w-4 h-4 text-blue-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  // 탭 메뉴
  const tabs = [
    { id: 'dashboard' as TabType, label: '대시보드', icon: TrendingUp },
    { id: 'prep' as TabType, label: '수업준비', icon: BookOpen },
    { id: 'content' as TabType, label: '콘텐츠', icon: FileText },
    { id: 'students' as TabType, label: '학생관리', icon: Users },
    { id: 'instructor' as TabType, label: '강사관리', icon: Briefcase },
    { id: 'finance' as TabType, label: '재정', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 상단 헤더 */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm px-4 py-3 sticky top-0 z-40 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          {/* 날짜 및 턴 */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600" />
              <span className="text-lg font-bold text-primary-600">
                {formatDate(state.currentDate)}
              </span>
            </div>
            <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              Turn {state.turnNumber}
            </div>
          </div>

          {/* 핵심 지표 */}
          <div className="flex items-center gap-4">
            {/* 자금 */}
            <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className={`font-bold ${state.money >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                {formatMoney(state.money)}
              </span>
            </div>

            {/* 학생 */}
            <div className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
              <span className="font-bold text-blue-700">
                {state.students.length}/{state.maxStudents}
              </span>
            </div>

            {/* 평판 */}
            <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600" />
              <span className="font-bold text-yellow-700">{state.reputation}</span>
            </div>

            {/* 스트레스 */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
              state.stress >= 80 ? 'bg-red-50' : state.stress >= 50 ? 'bg-orange-50' : 'bg-gray-50'
            }`}>
              <Heart className={`w-5 h-5 ${
                state.stress >= 80 ? 'text-red-600' : state.stress >= 50 ? 'text-orange-600' : 'text-gray-600'
              }`} />
              <span className={`font-bold ${
                state.stress >= 80 ? 'text-red-700' : state.stress >= 50 ? 'text-orange-700' : 'text-gray-700'
              }`}>
                {state.stress}%
              </span>
            </div>

            {/* 스테이지 */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-primary-50 rounded-lg">
              <Award className="w-5 h-5 text-primary-600" />
              <span className="font-medium text-primary-700">{stageInfo.name}</span>
            </div>
          </div>

          {/* 게임 컨트롤 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => state.isPaused ? dispatch({ type: 'RESUME_GAME' }) : dispatch({ type: 'PAUSE_GAME' })}
              className={`p-2 rounded-lg transition-colors ${
                state.isPaused ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
              } hover:bg-gray-200`}
            >
              {state.isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </button>

            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              {([1, 2, 3] as const).map((speed) => (
                <button
                  key={speed}
                  onClick={() => dispatch({ type: 'SET_GAME_SPEED', payload: speed })}
                  className={`px-2 py-1 text-sm rounded transition-colors ${
                    state.gameSpeed === speed
                      ? 'bg-white shadow text-primary-600 font-bold'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            <Button
              onClick={handleAdvanceWeek}
              disabled={state.isPaused || !!state.currentEvent}
              className="flex items-center gap-2"
            >
              다음 주
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* 탭 네비게이션 */}
      <nav className="bg-white border-b border-gray-200 px-4">
        <div className="max-w-7xl mx-auto flex gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'text-primary-600 border-primary-600 bg-primary-50/50'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 메인 콘텐츠 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽: 메인 콘텐츠 (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* 대시보드 탭 */}
            {activeTab === 'dashboard' && (
              <>
                {/* 빠른 통계 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="!p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <DollarSign className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">월 수입</div>
                        <div className="font-bold text-green-600">+{formatMoney(state.monthlyIncome)}</div>
                      </div>
                    </div>
                  </Card>

                  <Card className="!p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <TrendingUp className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">월 지출</div>
                        <div className="font-bold text-red-600">-{formatMoney(state.monthlyExpense)}</div>
                      </div>
                    </div>
                  </Card>

                  <Card className="!p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Target className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">입소문</div>
                        <div className="font-bold text-blue-600">{state.wordOfMouth}점</div>
                      </div>
                    </div>
                  </Card>

                  <Card className="!p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Brain className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">교수 역량</div>
                        <div className="font-bold text-purple-600">{state.playerStats.teachingSkill}%</div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* 학생 목록 미리보기 */}
                <Card>
                  <CardHeader className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-gray-600" />
                      <h2 className="text-lg font-bold text-gray-800">
                        내 학생
                        <span className="ml-2 text-sm font-normal text-gray-500">
                          ({state.students.length}/{state.maxStudents})
                        </span>
                      </h2>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleRecruit}
                      disabled={state.students.length >= state.maxStudents}
                    >
                      + 모집
                    </Button>
                  </CardHeader>
                  <CardBody>
                    {state.students.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p>아직 등록된 학생이 없습니다.</p>
                        <p className="text-sm">학생을 모집해보세요!</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {state.students.slice(0, 5).map((student) => (
                          <div
                            key={student.id}
                            onClick={() => setSelectedStudent(student)}
                            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors border border-gray-200"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="font-semibold text-gray-800 flex items-center gap-2">
                                  <Users className="w-4 h-4 text-gray-500" />
                                  {student.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {getGradeDisplay(student.grade)} / {SUBJECTS[student.subject].emoji} {SUBJECTS[student.subject].name}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-gray-500">성적</div>
                                <div className="flex items-center gap-1">
                                  <span className="font-bold">{student.currentScore}</span>
                                  {student.lastScoreChange !== 0 && (
                                    <span className={`text-sm ${getScoreChangeColor(student.lastScoreChange)}`}>
                                      ({student.lastScoreChange > 0 ? '+' : ''}{student.lastScoreChange})
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <ProgressBar value={student.currentScore} size="sm" className="mb-2" />
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>학부모 만족도: {getSatisfactionStars(student.parentSatisfaction)}</span>
                              {student.dropoutRisk >= 50 && (
                                <span className="text-red-500 font-medium flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" />
                                  이탈 위험
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                        {state.students.length > 5 && (
                          <button
                            onClick={() => setActiveTab('students')}
                            className="w-full py-2 text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            전체 학생 보기 ({state.students.length}명)
                          </button>
                        )}
                      </div>
                    )}
                  </CardBody>
                </Card>
              </>
            )}

            {/* 수업 준비 탭 */}
            {activeTab === 'prep' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-bold text-gray-800">수업 준비</h2>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">현재 준비 품질</span>
                      <span className="text-lg font-bold text-primary-600">
                        {state.currentPreparation.preparationQuality}%
                      </span>
                    </div>
                    <ProgressBar value={state.currentPreparation.preparationQuality} color="bg-primary-500" />
                  </div>

                  <div className="space-y-3">
                    {(Object.entries(PREPARATION_LEVELS) as [PreparationLevel, typeof PREPARATION_LEVELS[PreparationLevel]][]).map(
                      ([level, info]) => (
                        <div
                          key={level}
                          className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                            state.currentPreparation.level === level
                              ? 'border-primary-400 bg-primary-50'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                          onClick={() => handleSetPreparationLevel(level)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Zap className={`w-5 h-5 ${
                                state.currentPreparation.level === level ? 'text-primary-600' : 'text-gray-400'
                              }`} />
                              <span className="font-bold text-gray-800">{info.name}</span>
                              {state.currentPreparation.level === level && (
                                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                                  선택됨
                                </span>
                              )}
                            </div>
                            <span className="text-sm text-green-600 font-medium">
                              +{info.qualityBonus}% 품질
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">
                            소요 시간: {info.timeRequired}시간 | 비용: {formatMoney(info.cost)}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardBody>
              </Card>
            )}

            {/* 콘텐츠 탭 */}
            {activeTab === 'content' && (
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-bold text-gray-800">강의 콘텐츠</h2>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setShowContentModal(true)}
                    disabled={!!state.contentInProgress}
                  >
                    + 제작하기
                  </Button>
                </CardHeader>
                <CardBody>
                  <p className="text-gray-600 mb-4">
                    강의 콘텐츠를 제작하면 수업 효과가 올라가고, 판매 수익도 얻을 수 있습니다.
                  </p>

                  {/* 제작 중인 콘텐츠 */}
                  {state.contentInProgress && (
                    <div className="bg-indigo-50 rounded-lg p-4 mb-4 border border-indigo-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold flex items-center gap-2 text-indigo-800">
                          <span className="text-2xl">{CONTENT_TYPES[state.contentInProgress.type].emoji}</span>
                          {CONTENT_TYPES[state.contentInProgress.type].name}
                        </h3>
                        <span className="text-indigo-600 text-sm font-medium">제작 중</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {SUBJECTS[state.contentInProgress.subject].emoji} {SUBJECTS[state.contentInProgress.subject].name} ·
                        예상 품질: {Math.round(state.contentInProgress.quality)}점
                      </p>
                      <ProgressBar value={state.contentInProgress.progress} color="bg-indigo-500" />
                      <p className="text-right text-sm text-gray-500 mt-1">
                        {Math.round(state.contentInProgress.progress)}% 완료
                        ({state.contentInProgress.hoursWorked}/{state.contentInProgress.totalHoursNeeded}시간)
                      </p>
                    </div>
                  )}

                  {/* 완성된 콘텐츠 목록 */}
                  <h3 className="font-semibold mb-3 text-gray-700">완성된 콘텐츠</h3>
                  {state.contents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>아직 완성된 콘텐츠가 없습니다.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {state.contents.map((content) => (
                        <div
                          key={content.id}
                          className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{CONTENT_TYPES[content.type].emoji}</span>
                              <div>
                                <p className="font-semibold text-gray-800">{CONTENT_TYPES[content.type].name}</p>
                                <p className="text-sm text-gray-500">
                                  {SUBJECTS[content.subject].emoji} {SUBJECTS[content.subject].name}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-green-600 font-bold">+{CONTENT_TYPES[content.type].qualityBonus}% 효과</p>
                              <p className="text-sm text-gray-500">품질 {content.quality}점</p>
                            </div>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">판매가: {formatMoney(content.salesPrice)}원</span>
                            <span className="text-yellow-600">누적 판매: {content.totalSales}건</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 콘텐츠 수익 요약 */}
                  {state.totalContentSales > 0 && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-green-600 text-sm">총 콘텐츠 판매 수익</p>
                      <p className="text-2xl font-bold text-green-600">{formatMoney(state.totalContentSales)}원</p>
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* 학생 관리 탭 */}
            {activeTab === 'students' && (
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-bold text-gray-800">
                      학생 관리
                      <span className="ml-2 text-sm font-normal text-gray-500">
                        ({state.students.length}/{state.maxStudents})
                      </span>
                    </h2>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleRecruit}
                    disabled={state.students.length >= state.maxStudents}
                  >
                    + 모집
                  </Button>
                </CardHeader>
                <CardBody className="max-h-[600px] overflow-y-auto">
                  {state.students.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>아직 등록된 학생이 없습니다.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {state.students.map((student) => (
                        <div
                          key={student.id}
                          onClick={() => setSelectedStudent(student)}
                          className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors border border-gray-200"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="font-semibold text-gray-800">{student.name}</div>
                              <div className="text-sm text-gray-500">
                                {getGradeDisplay(student.grade)} / {SUBJECTS[student.subject].emoji} {SUBJECTS[student.subject].name}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-lg">{student.currentScore}점</div>
                              {student.lastScoreChange !== 0 && (
                                <span className={`text-sm ${getScoreChangeColor(student.lastScoreChange)}`}>
                                  {student.lastScoreChange > 0 ? '+' : ''}{student.lastScoreChange}
                                </span>
                              )}
                            </div>
                          </div>
                          <ProgressBar value={student.currentScore} size="sm" className="mb-2" />
                          <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
                            <span>잠재력: {student.potential}%</span>
                            <span>태도: {student.attitude}%</span>
                            <span>수강료: {formatMoney(student.tuitionAmount)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* 강사 관리 탭 */}
            {activeTab === 'instructor' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-gray-600" />
                      <h2 className="text-lg font-bold text-gray-800">강사 관리</h2>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {state.instructors.length}명
                      </span>
                    </div>
                    <Button onClick={handleSearchInstructors} size="sm">
                      <UserPlus className="w-4 h-4 mr-1" />
                      강사 채용
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  {state.stage === 'privateTutor' || state.stage === 'studyRoom' ? (
                    <div className="text-center py-8 text-gray-500">
                      <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">강사 채용은 학원 단계부터 가능합니다</p>
                      <p className="text-sm mt-1">스테이지를 진행하여 학원으로 성장하세요!</p>
                    </div>
                  ) : state.instructors.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <UserPlus className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">아직 채용한 강사가 없습니다</p>
                      <p className="text-sm mt-1">강사를 채용하여 더 많은 학생을 관리하세요!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* 강사 통계 */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="p-3 bg-blue-50 rounded-lg text-center">
                          <div className="text-2xl font-bold text-blue-600">{state.instructors.length}</div>
                          <div className="text-xs text-gray-500">총 강사 수</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {state.instructors.reduce((sum, i) => sum + i.assignedStudents.length, 0)}
                          </div>
                          <div className="text-xs text-gray-500">담당 학생 수</div>
                        </div>
                        <div className="p-3 bg-orange-50 rounded-lg text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {formatMoney(state.instructors.reduce((sum, i) => sum + i.salary, 0))}
                          </div>
                          <div className="text-xs text-gray-500">월 인건비</div>
                        </div>
                      </div>

                      {/* 강사 목록 */}
                      <div className="space-y-3">
                        {state.instructors.map((instructor) => (
                          <div
                            key={instructor.id}
                            onClick={() => setSelectedInstructor(instructor)}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <GraduationCap className="w-5 h-5 text-blue-500" />
                                  <span className="font-bold text-gray-800">{instructor.name}</span>
                                  <span className="text-xs text-gray-400">경력 {instructor.experience}년</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {instructor.subjects.map((subj) => (
                                    <span
                                      key={subj}
                                      className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                                    >
                                      {SUBJECTS[subj].emoji} {SUBJECTS[subj].name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium text-gray-600">
                                  월급: {formatMoney(instructor.salary)}
                                </div>
                                <div className="text-xs text-gray-400">
                                  담당: {instructor.assignedStudents.length}/{instructor.studentCapacity}명
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-gray-500">교수 역량</span>
                                  <span className="font-medium">{instructor.teachingSkill}%</span>
                                </div>
                                <ProgressBar value={instructor.teachingSkill} size="sm" color="bg-blue-500" />
                              </div>
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-gray-500">인기도</span>
                                  <span className="font-medium">{instructor.popularity}%</span>
                                </div>
                                <ProgressBar value={instructor.popularity} size="sm" color="bg-pink-500" />
                              </div>
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-gray-500">만족도</span>
                                  <span className="font-medium">{instructor.satisfaction}%</span>
                                </div>
                                <ProgressBar value={instructor.satisfaction} size="sm" color="bg-green-500" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* 재정 탭 */}
            {activeTab === 'finance' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-bold text-gray-800">재정 현황</h2>
                  </div>
                </CardHeader>
                <CardBody>
                  {/* 현재 자금 */}
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <div className="text-sm text-green-600 mb-1">보유 자금</div>
                    <div className={`text-3xl font-bold ${state.money >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatMoney(state.money)}
                    </div>
                  </div>

                  {/* 월간 현황 */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-500">월 수입</div>
                      <div className="text-xl font-bold text-green-600">
                        +{formatMoney(state.monthlyIncome)}
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-500">월 지출</div>
                      <div className="text-xl font-bold text-red-600">
                        -{formatMoney(state.monthlyExpense)}
                      </div>
                    </div>
                  </div>

                  {/* 순이익 */}
                  <div className="p-4 bg-gray-100 rounded-lg mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">월간 순이익</span>
                      <span className={`text-xl font-bold ${
                        state.monthlyIncome - state.monthlyExpense >= 0 ? 'text-blue-600' : 'text-red-600'
                      }`}>
                        {state.monthlyIncome - state.monthlyExpense >= 0 ? '+' : ''}
                        {formatMoney(state.monthlyIncome - state.monthlyExpense)}
                      </span>
                    </div>
                  </div>

                  {/* 최근 거래 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-600 mb-3">최근 거래</h3>
                    {state.financialHistory.length === 0 ? (
                      <div className="text-center py-4 text-gray-400">
                        거래 내역이 없습니다.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {[...state.financialHistory].reverse().slice(0, 5).map((record, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div>
                              <div className="font-medium text-gray-800">{record.description}</div>
                              <div className="text-xs text-gray-500">{record.category}</div>
                            </div>
                            <div className={`font-bold ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                              {record.type === 'income' ? '+' : '-'}{formatMoney(record.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            )}
          </div>

          {/* 오른쪽: 게임 로그 & 성장 단계 (1/3) */}
          <div className="space-y-6">
            {/* 성장 단계 */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-bold text-gray-800">성장 단계</h2>
                </div>
              </CardHeader>
              <CardBody>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-2xl">
                    {state.stage === 'privateTutor' ? '📚' :
                     state.stage === 'studyRoom' ? '🏠' :
                     state.stage === 'academy' ? '🏫' : '🏢'}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-gray-800">{stageInfo.name}</div>
                    <div className="text-sm text-gray-500">{stageInfo.description}</div>
                  </div>
                </div>

                {/* 다음 단계 진행도 */}
                {state.stage !== 'expansion' && (
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-700">다음 단계까지</span>
                    </div>
                    <ProgressBar
                      value={Math.min(100, (state.money / STAGES[
                        state.stage === 'privateTutor' ? 'studyRoom' :
                        state.stage === 'studyRoom' ? 'academy' : 'expansion'
                      ].requiredMoney) * 100)}
                      color="bg-yellow-500"
                      size="lg"
                    />
                    <div className="text-xs text-gray-500 mt-1 text-right">
                      {formatMoney(state.money)} / {formatMoney(STAGES[
                        state.stage === 'privateTutor' ? 'studyRoom' :
                        state.stage === 'studyRoom' ? 'academy' : 'expansion'
                      ].requiredMoney)}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* 게임 로그 */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-bold text-gray-800">활동 로그</h2>
                </div>
              </CardHeader>
              <CardBody className="max-h-80 overflow-y-auto">
                <div className="space-y-2">
                  {[...state.gameLog].reverse().slice(0, 20).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg text-sm"
                    >
                      {getLogIcon(log.type)}
                      <div className="flex-1">
                        <div className="text-gray-700">{log.message}</div>
                        <div className="text-xs text-gray-400">Turn {log.turnNumber}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* 마케팅 */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-bold text-gray-800">마케팅</h2>
                </div>
              </CardHeader>
              <CardBody>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-600">입소문 점수</span>
                  <span className="text-lg font-bold text-primary-600">{state.wordOfMouth}점</span>
                </div>
                <ProgressBar value={state.wordOfMouth} color="bg-primary-500" />
                <p className="text-xs text-gray-500 mt-2">
                  입소문이 높을수록 학생 모집이 쉬워집니다.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </main>

      {/* 이벤트 모달 */}
      <EventModal />

      {/* 학생 모집 모달 */}
      <Modal
        isOpen={showRecruitModal}
        onClose={() => setShowRecruitModal(false)}
        title="학생 모집"
        size="lg"
      >
        <div className="mb-4 text-gray-600">
          상담 신청이 들어온 학생들입니다. 어떤 학생을 받으시겠습니까?
        </div>
        <div className="space-y-3">
          {availableStudents.map((student, index) => (
            <div
              key={index}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-gray-800 flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    {student.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {getGradeDisplay(student.grade)} / {SUBJECTS[student.subject].emoji} {SUBJECTS[student.subject].name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary-600">
                    {formatMoney(student.tuitionAmount)}/월
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm mb-3">
                <div>
                  <span className="text-gray-500">현재 성적:</span>
                  <span className="ml-1 font-medium">{student.currentScore}점</span>
                </div>
                <div>
                  <span className="text-gray-500">잠재력:</span>
                  <span className="ml-1 font-medium">{student.potential}%</span>
                </div>
                <div>
                  <span className="text-gray-500">학습태도:</span>
                  <span className="ml-1 font-medium">{student.attitude}%</span>
                </div>
              </div>

              <Button
                size="sm"
                onClick={() => handleAddStudent(student)}
                className="w-full"
              >
                등록하기
              </Button>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <Button variant="ghost" onClick={handleRecruit}>
            다른 학생 보기
          </Button>
        </div>
      </Modal>

      {/* 학생 상세 모달 */}
      <Modal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent ? `${selectedStudent.name} 상세 정보` : ''}
        size="md"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">학년</div>
                <div className="font-bold">{getGradeDisplay(selectedStudent.grade)}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">과목</div>
                <div className="font-bold">
                  {SUBJECTS[selectedStudent.subject].emoji} {SUBJECTS[selectedStudent.subject].name}
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">현재 성적</div>
                <div className="font-bold text-xl">{selectedStudent.currentScore}점</div>
                <div className={`text-sm ${getScoreChangeColor(selectedStudent.lastScoreChange)}`}>
                  {selectedStudent.lastScoreChange > 0 ? '▲' : selectedStudent.lastScoreChange < 0 ? '▼' : '−'} {Math.abs(selectedStudent.lastScoreChange)}
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">수강료</div>
                <div className="font-bold">{formatMoney(selectedStudent.tuitionAmount)}</div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">잠재력</span>
                  <span className="font-medium">{selectedStudent.potential}%</span>
                </div>
                <ProgressBar value={selectedStudent.potential} color="bg-purple-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">학습 태도</span>
                  <span className="font-medium">{selectedStudent.attitude}%</span>
                </div>
                <ProgressBar value={selectedStudent.attitude} color="bg-blue-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">학부모 만족도</span>
                  <span className="font-medium">{selectedStudent.parentSatisfaction}%</span>
                </div>
                <ProgressBar value={selectedStudent.parentSatisfaction} color="bg-yellow-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">이탈 위험도</span>
                  <span className={`font-medium ${selectedStudent.dropoutRisk >= 50 ? 'text-red-500' : ''}`}>
                    {selectedStudent.dropoutRisk}%
                  </span>
                </div>
                <ProgressBar value={selectedStudent.dropoutRisk} color="bg-red-500" />
              </div>
            </div>

            <div className="text-sm text-gray-500">
              등록 기간: {selectedStudent.monthsEnrolled}개월
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  if (confirm('정말 이 학생을 내보내시겠습니까?')) {
                    dispatch({ type: 'REMOVE_STUDENT', payload: selectedStudent.id });
                    dispatch({
                      type: 'ADD_LOG',
                      payload: { type: 'warning', message: `${selectedStudent.name} 학생이 학원을 떠났습니다.` },
                    });
                    setSelectedStudent(null);
                  }
                }}
                className="flex-1"
              >
                학생 내보내기
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedStudent(null)}
                className="flex-1"
              >
                닫기
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 콘텐츠 제작 모달 */}
      <Modal
        isOpen={showContentModal}
        onClose={() => setShowContentModal(false)}
        title="📚 콘텐츠 제작"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            제작할 콘텐츠 종류를 선택하세요. 콘텐츠는 학생 교육에 사용하거나 판매할 수 있습니다.
          </p>

          {state.contentInProgress && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-700">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-medium">현재 제작 중인 콘텐츠가 있습니다.</span>
              </div>
              <p className="text-sm text-yellow-600 mt-1">
                진행 중인 콘텐츠를 완료한 후 새로운 콘텐츠를 제작할 수 있습니다.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {(Object.keys(CONTENT_TYPES) as ContentType[]).map((type) => {
              const info = CONTENT_TYPES[type];
              const canAfford = state.money >= info.productionCost;
              const hasTimeAvailable = state.weeklyTimeUsed + info.productionTime <= state.weeklyTimeAvailable;
              const isDisabled = !canAfford || !hasTimeAvailable || !!state.contentInProgress;

              return (
                <button
                  key={type}
                  onClick={() => {
                    handleStartContent(type);
                    setShowContentModal(false);
                  }}
                  disabled={isDisabled}
                  className={`p-4 text-left rounded-xl border-2 transition-all ${
                    isDisabled
                      ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                      : 'bg-white border-gray-200 hover:border-primary-400 hover:bg-primary-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">{info.emoji}</span>
                        <span className="font-bold text-gray-800">{info.name}</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">교육 콘텐츠 제작</p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className={`px-2 py-1 rounded ${canAfford ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          💰 {formatMoney(info.productionCost)}
                        </span>
                        <span className={`px-2 py-1 rounded ${hasTimeAvailable ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                          ⏱️ {info.productionTime}시간
                        </span>
                        <span className="px-2 py-1 rounded bg-purple-100 text-purple-700">
                          ⭐ 품질 +{info.qualityBonus}
                        </span>
                        <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                          💵 판매가 {formatMoney(info.salesPrice)}
                        </span>
                      </div>
                    </div>
                    {!isDisabled && (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowContentModal(false)}>
              닫기
            </Button>
          </div>
        </div>
      </Modal>

      {/* 강사 채용 모달 */}
      <Modal
        isOpen={showInstructorModal}
        onClose={() => setShowInstructorModal(false)}
        title="👔 강사 채용"
        size="lg"
      >
        <p className="text-gray-600 text-sm mb-4">
          채용할 강사를 선택하세요. 강사의 역량과 급여를 비교하여 결정하세요.
        </p>
        <div className="space-y-4">
          {availableInstructors.map((instructor, index) => (
            <div
              key={index}
              className="p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-blue-500" />
                    <span className="font-bold text-gray-800">{instructor.name}</span>
                    <span className="text-xs text-gray-400">경력 {instructor.experience}년</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {instructor.subjects.map((subj) => (
                      <span
                        key={subj}
                        className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                      >
                        {SUBJECTS[subj].emoji} {SUBJECTS[subj].name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-orange-600">
                    {formatMoney(instructor.salary)}/월
                  </div>
                  <div className="text-xs text-gray-400">
                    담당 가능: {instructor.studentCapacity}명
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="p-2 bg-gray-50 rounded text-center">
                  <div className="text-xs text-gray-500">교수 역량</div>
                  <div className="font-bold text-blue-600">{instructor.teachingSkill}%</div>
                </div>
                <div className="p-2 bg-gray-50 rounded text-center">
                  <div className="text-xs text-gray-500">인기도</div>
                  <div className="font-bold text-pink-600">{instructor.popularity}%</div>
                </div>
                <div className="p-2 bg-gray-50 rounded text-center">
                  <div className="text-xs text-gray-500">충성도</div>
                  <div className="font-bold text-green-600">{instructor.loyalty}%</div>
                </div>
              </div>

              <Button
                onClick={() => handleHireInstructor(instructor)}
                className="w-full"
                disabled={state.money < instructor.salary}
              >
                {state.money < instructor.salary ? '자금 부족' : '채용하기'}
              </Button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between">
          <Button variant="ghost" onClick={handleSearchInstructors}>
            다른 후보 보기
          </Button>
          <Button variant="secondary" onClick={() => setShowInstructorModal(false)}>
            닫기
          </Button>
        </div>
      </Modal>

      {/* 강사 상세 모달 */}
      <Modal
        isOpen={!!selectedInstructor}
        onClose={() => setSelectedInstructor(null)}
        title={selectedInstructor ? `${selectedInstructor.name} 강사 정보` : ''}
        size="md"
      >
        {selectedInstructor && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-blue-500" />
              </div>
              <div>
                <div className="font-bold text-xl">{selectedInstructor.name}</div>
                <div className="text-gray-500">경력 {selectedInstructor.experience}년</div>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-500 mb-2">담당 과목</div>
              <div className="flex flex-wrap gap-2">
                {selectedInstructor.subjects.map((subj) => (
                  <span
                    key={subj}
                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg"
                  >
                    {SUBJECTS[subj].emoji} {SUBJECTS[subj].name}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">월급</div>
                <div className="font-bold text-lg">{formatMoney(selectedInstructor.salary)}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">담당 학생</div>
                <div className="font-bold text-lg">
                  {selectedInstructor.assignedStudents.length}/{selectedInstructor.studentCapacity}명
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">교수 역량</span>
                  <span className="font-medium">{selectedInstructor.teachingSkill}%</span>
                </div>
                <ProgressBar value={selectedInstructor.teachingSkill} color="bg-blue-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">인기도</span>
                  <span className="font-medium">{selectedInstructor.popularity}%</span>
                </div>
                <ProgressBar value={selectedInstructor.popularity} color="bg-pink-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">만족도</span>
                  <span className="font-medium">{selectedInstructor.satisfaction}%</span>
                </div>
                <ProgressBar value={selectedInstructor.satisfaction} color="bg-green-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">충성도</span>
                  <span className="font-medium">{selectedInstructor.loyalty}%</span>
                </div>
                <ProgressBar value={selectedInstructor.loyalty} color="bg-purple-500" />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleFireInstructor(selectedInstructor)}
                className="flex-1"
              >
                해고하기
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedInstructor(null)}
                className="flex-1"
              >
                닫기
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
