// src/components/cricket/FallOfWickets.tsx
import type { MatchEvent } from '../../types';

interface FallOfWicketsProps {
  events: MatchEvent[];
}

export function FallOfWickets({ events }: FallOfWicketsProps) {
  const wicketEvents = events.filter(e => e.type === 'wicket');

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <h3 className="font-semibold text-gray-900 mb-4">Fall of Wickets</h3>
      
      {wicketEvents.length === 0 ? (
        <p className="text-gray-500 text-sm">No wickets fallen yet</p>
      ) : (
        <div className="space-y-2">
          {wicketEvents.map((wicket, index) => (
            <div key={wicket.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="w-6 h-6 bg-red-100 text-red-800 rounded-full flex items-center justify-center text-xs font-medium">
                  {index + 1}
                </span>
                <span className="font-medium text-gray-900">
                  {wicket.playerId ? `Player ${wicket.playerId}` : 'Unknown Player'}
                </span>
                <span className="text-gray-500 text-sm">
                  {wicket.runs || 0}({wicket.over}.{wicket.ball})
                </span>
              </div>
              <div className="text-sm text-gray-600">
                {Math.floor(wicket.over)}.{wicket.ball}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}