// src/components/cricket/BallByBallTimeline.tsx
import type { Match, MatchEvent } from '../../types';

interface BallByBallTimelineProps {
  match: Match;
}

export function BallByBallTimeline({ match }: BallByBallTimelineProps) {
  const events = match.events || [];

  // Group events by over
  const eventsByOver = events.reduce((acc, event) => {
    const over = Math.floor(event.over);
    if (!acc[over]) acc[over] = [];
    acc[over].push(event);
    return acc;
  }, {} as Record<number, MatchEvent[]>);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'four': return '🏏';
      case 'six': return '🚀';
      case 'wicket': return '🎯';
      case 'wide': return '↔️';
      case 'noball': return '❌';
      default: return '⚪';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'four': return 'bg-orange-100 text-orange-800';
      case 'six': return 'bg-red-100 text-red-800';
      case 'wicket': return 'bg-purple-100 text-purple-800';
      case 'wide': return 'bg-yellow-100 text-yellow-800';
      case 'noball': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Ball by Ball Commentary</h3>
      
      {events.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">🏏</span>
          </div>
          <p className="text-gray-500">No events recorded yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(eventsByOver)
            .sort(([a], [b]) => parseInt(b) - parseInt(a))
            .map(([over, overEvents]) => {
              const totalRuns = overEvents.reduce((sum, event) => sum + (event.runs || 0), 0);
              const wickets = overEvents.filter(e => e.type === 'wicket').length;
              
              return (
                <div key={over} className="bg-white border border-gray-200 rounded-xl p-4">
                  {/* Over Header */}
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                    <h4 className="font-semibold text-gray-900">Over {over}</h4>
                    <div className="text-sm text-gray-600">
                      Score: {totalRuns}-{wickets} ({overEvents.length} balls)
                    </div>
                  </div>
                  
                  {/* Ball Sequence */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {overEvents.map((event) => (
                      <div
                        key={event.id}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${getEventColor(event.type)}`}
                      >
                        {event.runs || 0}
                      </div>
                    ))}
                  </div>
                  
                  {/* Event Details */}
                  <div className="space-y-2">
                    {overEvents.map(event => (
                      <div key={event.id} className="flex items-center space-x-3 text-sm">
                        <span className="text-gray-500">
                          {over}.{event.ball}
                        </span>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getEventColor(event.type)}`}>
                          {getEventIcon(event.type)}
                        </div>
                        <span className="flex-1">{event.description}</span>
                        {event.runs && event.runs > 0 && (
                          <span className="text-primary-600 font-medium">+{event.runs}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}