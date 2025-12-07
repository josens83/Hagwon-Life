import { useState } from 'react';
import { Button } from '../components/common/Button';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { useAuth } from '../store/AuthContext';
import { formatMoney } from '../utils/helpers';

interface PaymentScreenProps {
  onClose: () => void;
}

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  duration: string;
  features: string[];
  popular?: boolean;
  savings?: string;
}

const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'monthly',
    name: '월간 구독',
    price: 9900,
    duration: '1개월',
    features: [
      '모든 게임 기능 이용',
      '광고 제거',
      '클라우드 저장',
      '우선 고객 지원',
    ],
  },
  {
    id: 'yearly',
    name: '연간 구독',
    price: 79900,
    duration: '1년',
    features: [
      '모든 게임 기능 이용',
      '광고 제거',
      '클라우드 저장',
      '우선 고객 지원',
      '특별 업적 및 보상',
      '베타 기능 우선 접근',
    ],
    popular: true,
    savings: '33% 할인',
  },
  {
    id: 'lifetime',
    name: '평생 이용권',
    price: 199000,
    duration: '영구',
    features: [
      '모든 프리미엄 기능 영구 이용',
      '광고 완전 제거',
      '무제한 클라우드 저장',
      'VIP 고객 지원',
      '모든 업데이트 무료',
      '독점 콘텐츠 접근',
    ],
    savings: '최고 가성비',
  },
];

export function PaymentScreen({ onClose }: PaymentScreenProps) {
  const { user, updatePremiumStatus } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);

    // 결제 처리 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 프리미엄 상태 업데이트
    const plan = PRICING_PLANS.find(p => p.id === selectedPlan);
    if (plan) {
      let expiryDate: Date | undefined;

      if (plan.id === 'monthly') {
        expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + 1);
      } else if (plan.id === 'yearly') {
        expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      }
      // lifetime은 만료일 없음

      updatePremiumStatus(true, expiryDate);
    }

    setIsProcessing(false);
    setPaymentComplete(true);
  };

  if (paymentComplete) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <Card className="max-w-md w-full">
          <CardBody className="text-center py-12">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              결제 완료!
            </h2>
            <p className="text-gray-600 mb-6">
              프리미엄 회원이 되신 것을 환영합니다!
            </p>
            <Button onClick={onClose} className="px-8">
              게임 시작하기
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="max-w-4xl w-full my-8">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">💎 프리미엄 구독</h2>
              <p className="text-gray-500">더 많은 기능을 즐겨보세요</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </CardHeader>

          <CardBody>
            {/* 현재 상태 */}
            {user?.isPremium && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-2">
                  <span className="text-green-600 font-medium">✓ 프리미엄 회원</span>
                  {user.premiumExpiry && (
                    <span className="text-sm text-green-500">
                      ({new Date(user.premiumExpiry).toLocaleDateString()}까지)
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 요금제 선택 */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedPlan === plan.id
                      ? 'border-primary-500 bg-primary-50 shadow-lg scale-105'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        인기
                      </span>
                    </div>
                  )}

                  {plan.savings && (
                    <div className="absolute -top-3 right-4">
                      <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {plan.savings}
                      </span>
                    </div>
                  )}

                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">{plan.name}</h3>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-primary-600">
                        {formatMoney(plan.price)}
                      </span>
                      <span className="text-gray-500 text-sm">/{plan.duration}</span>
                    </div>
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm text-gray-600">
                        <span className="text-green-500 mr-2">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* 결제 버튼 */}
            <div className="flex flex-col items-center gap-4">
              <Button
                onClick={handlePayment}
                isLoading={isProcessing}
                className="px-12 py-4 text-lg"
                size="lg"
              >
                {formatMoney(PRICING_PLANS.find(p => p.id === selectedPlan)?.price || 0)} 결제하기
              </Button>

              <p className="text-xs text-gray-400 text-center">
                결제 시 이용약관 및 개인정보처리방침에 동의하게 됩니다.
                <br />
                월간/연간 구독은 자동 갱신되며, 언제든지 해지할 수 있습니다.
              </p>
            </div>

            {/* 결제 수단 아이콘 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-center text-sm text-gray-500 mb-4">지원 결제 수단</p>
              <div className="flex justify-center gap-4 text-2xl grayscale opacity-60">
                <span title="신용카드">💳</span>
                <span title="카카오페이">🟡</span>
                <span title="네이버페이">🟢</span>
                <span title="토스">🔵</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
