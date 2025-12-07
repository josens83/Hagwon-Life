import { useState } from 'react';
import { useGame } from '../../store/GameContext';
import { Card, CardHeader, CardBody } from '../common/Card';
import { Button } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';
import { Modal } from '../common/Modal';
import {
  formatMoney,
  getGradeDisplay,
  getScoreChangeColor,
  getSatisfactionStars,
  generateRandomStudent,
  generateId,
} from '../../utils/helpers';
import { SUBJECTS } from '../../data/constants';
import type { Student } from '../../types/game';

export function StudentList() {
  const { state, dispatch } = useGame();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showRecruitModal, setShowRecruitModal] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Omit<Student, 'id'>[]>([]);

  const handleRecruit = () => {
    // 3명의 랜덤 학생 후보 생성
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
    setShowRecruitModal(false);
  };

  const handleRemoveStudent = (studentId: string) => {
    if (confirm('정말 이 학생을 내보내시겠습니까?')) {
      dispatch({ type: 'REMOVE_STUDENT', payload: studentId });
      setSelectedStudent(null);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">
          👨‍🎓 학생 관리
          <span className="ml-2 text-sm font-normal text-gray-500">
            ({state.students.length}/{state.maxStudents})
          </span>
        </h2>
        <Button
          size="sm"
          onClick={handleRecruit}
          disabled={state.students.length >= state.maxStudents}
        >
          + 모집
        </Button>
      </CardHeader>

      <CardBody className="overflow-y-auto max-h-96">
        {state.students.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📚</div>
            <p>아직 등록된 학생이 없습니다.</p>
            <p className="text-sm">학생을 모집해보세요!</p>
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
                    <div className="font-semibold text-gray-800">
                      🎓 {student.name}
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
                    <span className="text-red-500 font-medium">⚠️ 이탈 위험</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>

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
              <div className="stat-box">
                <div className="text-sm text-gray-500">학년</div>
                <div className="font-bold">{getGradeDisplay(selectedStudent.grade)}</div>
              </div>
              <div className="stat-box">
                <div className="text-sm text-gray-500">과목</div>
                <div className="font-bold">
                  {SUBJECTS[selectedStudent.subject].emoji} {SUBJECTS[selectedStudent.subject].name}
                </div>
              </div>
              <div className="stat-box">
                <div className="text-sm text-gray-500">현재 성적</div>
                <div className="font-bold text-xl">{selectedStudent.currentScore}점</div>
                <div className={`text-sm ${getScoreChangeColor(selectedStudent.lastScoreChange)}`}>
                  {selectedStudent.lastScoreChange > 0 ? '▲' : selectedStudent.lastScoreChange < 0 ? '▼' : '−'} {Math.abs(selectedStudent.lastScoreChange)}
                </div>
              </div>
              <div className="stat-box">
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
                onClick={() => handleRemoveStudent(selectedStudent.id)}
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

      {/* 학생 모집 모달 */}
      <Modal
        isOpen={showRecruitModal}
        onClose={() => setShowRecruitModal(false)}
        title="📢 학생 모집"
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
                  <div className="font-semibold text-gray-800">
                    🎓 {student.name}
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
            🔄 다른 학생 보기
          </Button>
        </div>
      </Modal>
    </Card>
  );
}
