// src/components/LiveMatchCard.tsx
import { Link } from 'react-router-dom';
import type { Match } from '../types';

interface LiveMatchCardProps {
  match: Match;
}

export function LiveMatchCard({ match }: LiveMatchCardProps) {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  const getStatusColor = () => {
    if (isLive) return 'bg-red-500 animate-pulse';
    if (isFinished) return 'bg-gray-500';
    if (isScheduled) return 'bg-green-500';
    return 'bg-gray-300';
  };

  const getStatusText = () => {
    if (isLive) return 'LIVE';
    if (isFinished) return 'FINISHED';
    if (isScheduled) return 'UPCOMING';
    return 'UNKNOWN';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatOvers = (overs: number) => {
    const whole = Math.floor(overs);
    const balls = Math.round((overs - whole) * 10);
    return `${whole}.${balls}`;
  };

  return (
    <Link to={`/matches/${match.id}`} className="block">
      <div className="score-card p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
            <span className={`text-sm font-semibold ${
              isLive ? 'text-red-600' : isFinished ? 'text-gray-600' : 'text-green-600'
            }`}>
              {getStatusText()}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-500">{formatDate(match.startsAt)}</span>
            <div className="text-xs text-gray-500">{match.format} • {match.overs} overs</div>
          </div>
        </div>

        {/* Teams */}
        <div className="space-y-4">
          <TeamRow 
            team={match.homeTeam} 
            score={match.score} 
            isBatting={match.score?.battingTeamId === match.homeTeam.id}
            isHome 
          />
          <div className="flex justify-center">
            <span className="text-gray-400 text-lg font-semibold">vs</span>
          </div>
          <TeamRow 
            team={match.awayTeam} 
            score={match.score} 
            isBatting={match.score?.battingTeamId === match.awayTeam.id}
            isHome={false} 
          />
        </div>

        {/* Live Score Display */}
        {match.score && (
          <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {match.score.runs}/{match.score.wickets}
                </div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-primary-600">
                  {formatOvers(match.score.overs)}
                </div>
                <div className="text-sm text-gray-600">Overs</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-orange-600">
                  {match.score.runRate.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Run Rate</div>
              </div>
            </div>
            
            {match.score.lastEvent && (
              <div className="mt-3 text-center">
                <span className="inline-block bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                  Last: {match.score.lastEvent}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-6">
          {isLive ? (
            <Link 
              to={`/matches/${match.id}/center`}
              className="w-full btn-primary text-center block"
            >
              Live Scoring
            </Link>
          ) : (
            <button className="w-full px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors">
              {isFinished ? 'View Results' : 'View Details'}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}

function TeamRow({ team, score, isBatting, isHome }: { 
  team: any; 
  score?: any; 
  isBatting?: boolean;
  isHome: boolean 
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">
              {team.name.charAt(0)}
            </span>
          </div>
          {isBatting && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">🏏</span>
            </div>
          )}
        </div>
        <div>
          <div className="font-semibold text-gray-900 flex items-center">
            {team.name}
            {isBatting && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">Batting</span>}
          </div>
          <div className="text-sm text-gray-500">{team.league || 'Local League'}</div>
        </div>
      </div>
      {score && (
        <div className="text-right">
          <div className="text-xl font-bold text-gray-900">
            {isBatting ? `${score.runs}/${score.wickets}` : '—'}
          </div>
          {isBatting && (
            <div className="text-xs text-gray-500">
              {score.runRate.toFixed(1)} RR
            </div>
          )}
        </div>
      )}
    </div>
  );
}