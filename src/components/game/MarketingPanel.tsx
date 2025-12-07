import { useState } from 'react';
import { useGame } from '../../store/GameContext';
import { Card, CardHeader, CardBody } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ProgressBar } from '../common/ProgressBar';
import { formatMoney, generateId } from '../../utils/helpers';
import { MARKETING_CHANNELS } from '../../data/constants';
import type { MarketingChannel, MarketingCampaign } from '../../types/game';

export function MarketingPanel() {
  const { state, dispatch } = useGame();
  const [showCampaignModal, setShowCampaignModal] = useState(false);

  const stageOrder = ['privateTutor', 'studyRoom', 'academy', 'expansion'] as const;
  const currentStageIndex = stageOrder.indexOf(state.stage);

  const availableChannels = (Object.entries(MARKETING_CHANNELS) as [MarketingChannel, typeof MARKETING_CHANNELS[MarketingChannel]][])
    .filter(([, info]) => {
      const channelStageIndex = stageOrder.indexOf(info.availableFrom);
      return currentStageIndex >= channelStageIndex;
    });

  const handleStartCampaign = (channel: MarketingChannel) => {
    const channelInfo = MARKETING_CHANNELS[channel];

    if (state.money < channelInfo.baseCost) {
      alert('자금이 부족합니다!');
      return;
    }

    const campaign: MarketingCampaign = {
      id: generateId(),
      channel,
      cost: channelInfo.baseCost,
      duration: channelInfo.duration,
      effectiveness: channelInfo.effectiveness,
      startDate: state.currentDate,
      isActive: true,
    };

    dispatch({ type: 'START_CAMPAIGN', payload: campaign });
    setShowCampaignModal(false);
  };

  const activeCampaigns = state.marketingCampaigns.filter(c => c.isActive);

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">📣 마케팅</h2>
        <Button size="sm" onClick={() => setShowCampaignModal(true)}>
          + 캠페인
        </Button>
      </CardHeader>

      <CardBody>
        {/* 입소문 점수 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">🗣️ 입소문</span>
            <span className="text-lg font-bold text-primary-600">{state.wordOfMouth}점</span>
          </div>
          <ProgressBar value={state.wordOfMouth} color="bg-primary-500" />
          <p className="text-xs text-gray-500 mt-1">
            입소문이 높을수록 학생 모집이 쉬워집니다.
          </p>
        </div>

        {/* 진행 중인 캠페인 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">진행 중인 캠페인</h3>
          {activeCampaigns.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <div className="text-3xl mb-2">📢</div>
              <p className="text-sm">진행 중인 캠페인이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeCampaigns.map((campaign) => {
                const channelInfo = MARKETING_CHANNELS[campaign.channel];
                return (
                  <div
                    key={campaign.id}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">
                        {channelInfo.emoji} {channelInfo.name}
                      </span>
                      <span className="text-sm text-green-600">
                        효과 +{campaign.effectiveness}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      남은 기간: {campaign.duration}주
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardBody>

      {/* 캠페인 시작 모달 */}
      <Modal
        isOpen={showCampaignModal}
        onClose={() => setShowCampaignModal(false)}
        title="📣 마케팅 캠페인 시작"
        size="lg"
      >
        <div className="space-y-3">
          {availableChannels.map(([channel, info]) => {
            const isAffordable = state.money >= info.baseCost;
            const isActive = activeCampaigns.some(c => c.channel === channel);

            return (
              <div
                key={channel}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isActive
                    ? 'border-green-300 bg-green-50'
                    : isAffordable
                    ? 'border-gray-200 hover:border-primary-300 cursor-pointer'
                    : 'border-gray-200 bg-gray-100 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{info.emoji}</span>
                      <span className="font-bold text-gray-800">{info.name}</span>
                      {isActive && (
                        <span className="badge-success">진행중</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary-600">
                      {formatMoney(info.baseCost)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {info.duration}주간
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm mb-3">
                  <span className="text-gray-600">
                    효과: <span className="font-medium text-green-600">+{info.effectiveness}%</span>
                  </span>
                </div>

                <Button
                  size="sm"
                  onClick={() => handleStartCampaign(channel)}
                  disabled={!isAffordable || isActive}
                  className="w-full"
                >
                  {isActive ? '진행 중' : isAffordable ? '시작하기' : '자금 부족'}
                </Button>
              </div>
            );
          })}
        </div>
      </Modal>
    </Card>
  );
}
