import { useState } from 'react';
import { useGame } from '../../store/GameContext';
import { Card, CardHeader, CardBody } from '../common/Card';
import { Modal } from '../common/Modal';
import { formatMoney, formatDateShort } from '../../utils/helpers';

export function FinancePanel() {
  const { state } = useGame();
  const [showHistory, setShowHistory] = useState(false);

  // 최근 10개 기록
  const recentHistory = [...state.financialHistory].reverse().slice(0, 10);

  // 월간 수익 계산
  const monthlyProfit = state.monthlyIncome - state.monthlyExpense;

  return (
    <Card className="h-full">
      <CardHeader>
        <h2 className="text-lg font-bold text-gray-800">💰 재정 현황</h2>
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
          <div className="stat-box">
            <div className="text-sm text-gray-500">월 수입</div>
            <div className="text-xl font-bold text-green-600">
              +{formatMoney(state.monthlyIncome)}
            </div>
          </div>
          <div className="stat-box">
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
            <span className={`text-xl font-bold ${monthlyProfit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {monthlyProfit >= 0 ? '+' : ''}{formatMoney(monthlyProfit)}
            </span>
          </div>
        </div>

        {/* 세금 정보 */}
        {state.stage !== 'privateTutor' && (
          <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-amber-700 font-medium">📋 세금 정보</span>
              <span className="text-sm text-amber-600">
                마지막 신고: {state.taxInfo.lastFiledYear}년
              </span>
            </div>
            <div className="text-sm text-amber-600">
              올해 소득: {formatMoney(state.taxInfo.incomeThisYear)}
            </div>
            {state.taxInfo.taxDue > 0 && (
              <div className="text-red-600 font-medium mt-1">
                ⚠️ 납부할 세금: {formatMoney(state.taxInfo.taxDue)}
              </div>
            )}
          </div>
        )}

        {/* 고정 지출 */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">📌 고정 지출</h3>
          <div className="space-y-2">
            {state.rentCost > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">월세</span>
                <span className="text-gray-800">{formatMoney(state.rentCost)}</span>
              </div>
            )}
            {state.instructors.length > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">강사 급여</span>
                <span className="text-gray-800">
                  {formatMoney(state.instructors.reduce((sum, i) => sum + i.salary, 0))}
                </span>
              </div>
            )}
            {state.rentCost === 0 && state.instructors.length === 0 && (
              <div className="text-sm text-gray-400">고정 지출 없음</div>
            )}
          </div>
        </div>

        {/* 거래 내역 보기 */}
        <button
          onClick={() => setShowHistory(true)}
          className="w-full py-2 text-sm text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
        >
          📊 거래 내역 보기
        </button>
      </CardBody>

      {/* 거래 내역 모달 */}
      <Modal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="📊 거래 내역"
        size="lg"
      >
        {recentHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            아직 거래 내역이 없습니다.
          </div>
        ) : (
          <div className="space-y-2">
            {recentHistory.map((record, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-800">
                    {record.type === 'income' ? '📈' : '📉'} {record.description}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDateShort(record.date)} · {record.category}
                  </div>
                </div>
                <div className={`font-bold ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                  {record.type === 'income' ? '+' : '-'}{formatMoney(record.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </Card>
  );
}
