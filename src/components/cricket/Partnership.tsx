// src/components/cricket/Partnership.tsx
import type { MatchEvent } from '../../types';

interface PartnershipProps {
  events: MatchEvent[];
  currentRuns: number;
}

export function Partnership({ events, currentRuns }: PartnershipProps) {
  // Calculate current partnership (simplified)
  const lastWicketEvent = events
    .filter(e => e.type === 'wicket')
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

  const partnershipRuns = currentRuns - (lastWicketEvent?.runs || 0);
  const partnershipBalls = Math.floor((events.length || 0) - (lastWicketEvent ? lastWicketEvent.over * 6 : 0));

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
      <h3 className="font-semibold text-gray-900 mb-3">Current Partnership</h3>
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold text-blue-600">{partnershipRuns}</div>
          <div className="text-sm text-gray-600">Runs</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-600">{partnershipBalls}</div>
          <div className="text-sm text-gray-600">Balls</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-600">
            {partnershipBalls > 0 ? ((partnershipRuns / partnershipBalls) * 6).toFixed(1) : '0.0'}
          </div>
          <div className="text-sm text-gray-600">Run Rate</div>
        </div>
      </div>
    </div>
  );
}