// src/pages/matches/MatchCenterPage.tsx
import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { socketManager } from '../../utils/socket';
import { useGetMatchQuery, useUpdateMatchEventMutation } from '../../services/api';
import { WagonWheel } from '../../components/cricket/WagonWheel';
import { BallByBallTimeline } from '../../components/cricket/BallByBallTimeline';
import { PlayerSelector } from '../../components/cricket/PlayerSelector';
import { FallOfWickets } from '../../components/cricket/FallOfWickets';
import { Partnership } from '../../components/cricket/Partnership';
import type { ScoreState, MatchEvent } from '../../types';

export function MatchCenterPage() {
  const { id = '' } = useParams();
  const { data: match, refetch } = useGetMatchQuery(id);
  const [updateEvent] = useUpdateMatchEventMutation();
  const [score, setScore] = useState<ScoreState | undefined>(match?.score);
  const [activeTab, setActiveTab] = useState('scoring');
  const [showPlayerSelector, setShowPlayerSelector] = useState(false);
  const [selectorType, setSelectorType] = useState<'batsman' | 'bowler'>('batsman');

  useEffect(() => setScore(match?.score), [match?.score]);

  useEffect(() => {
    if (!id) return;
    
    socketManager.connect();
    socketManager.subscribeToMatch(id);
    
    socketManager.onMatchUpdate((data) => {
      if (data.matchId === id) {
        setScore(data.score);
        refetch();
      }
    });

    return () => {
      socketManager.unsubscribeFromMatch(id);
    };
  }, [id, refetch]);

  const sendEvent = async (type: string, payload?: any) => {
    if (!match) return;
    
    // Optimistic update
    setScore(curr => curr ? optimisticUpdate(curr, type, payload) : curr);
    
    try {
      await updateEvent({
        matchId: id,
        event: {
          type: type as any,
          ...payload,
          over: Math.floor(score?.overs || 0),
          ball: Math.round(((score?.overs || 0) % 1) * 10) + 1,
          timestamp: new Date().toISOString(),
        }
      }).unwrap();
    } catch (error) {
      // Revert optimistic update on error
      setScore(match.score);
      console.error('Failed to update match event:', error);
    }
  };

  const openPlayerSelector = (type: 'batsman' | 'bowler') => {
    setSelectorType(type);
    setShowPlayerSelector(true);
  };

  if (!match) return <div>Loading...</div>;

  // Complete tabs array matching your prototype
  const tabs = [
    { id: 'scoring', label: 'Scoring', icon: '🏏' },
    { id: 'scorecard', label: 'Scorecard', icon: '📊' },
    { id: 'timeline', label: 'Timeline', icon: '⏱️' },
    { id: 'stats', label: 'Stats', icon: '��' },
    { id: 'super-stars', label: 'Super Stars', icon: '⭐' },
    { id: 'galls', label: 'Galls', icon: '📸' },
    { id: 'info', label: 'Info', icon: 'ℹ️' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Match Centre</h1>
            <p className="text-gray-600 mt-1">{match.homeTeam.name} vs {match.awayTeam.name}</p>
          </div>
          <div className="flex space-x-3">
            <button className="btn-outline">Edit Match</button>
            <button className="btn-secondary">Share</button>
          </div>
        </div>
        
        {/* Match Status */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{match.homeTeam.name} vs {match.awayTeam.name}</h2>
              <p className="text-gray-300 mt-1">
                {match.format} • {match.overs} overs • {match.venue || 'TBD'}
              </p>
            </div>
            <div className="text-right">
              {score ? (
                <>
                  <div className="text-4xl font-bold">{score.runs}/{score.wickets}</div>
                  <div className="text-lg text-gray-300">
                    {formatOvers(score.overs)} / {match.overs} overs
                  </div>
                  <div className="text-sm text-gray-400">
                    RR: {score.runRate.toFixed(1)}
                  </div>
                </>
              ) : (
                <div className="text-lg text-gray-300">Match not started</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'scoring' && (
            <ScoringTab 
              match={match} 
              score={score} 
              onEvent={sendEvent}
              onOpenPlayerSelector={openPlayerSelector}
            />
          )}
          {activeTab === 'scorecard' && <ScorecardTab match={match} score={score} />}
          {activeTab === 'timeline' && <BallByBallTimeline match={match} />}
          {activeTab === 'stats' && <StatsTab match={match} />}
          {activeTab === 'super-stars' && <SuperStarsTab match={match} />}
          {activeTab === 'galls' && <GallsTab match={match} />}
          {activeTab === 'info' && <InfoTab match={match} />}
        </div>
      </div>

      {/* Player Selector Modal */}
      {showPlayerSelector && (
        <PlayerSelector
          match={match}
          type={selectorType}
          onClose={() => setShowPlayerSelector(false)}
          onSelect={(player) => {
            console.log('Selected player:', player);
            setShowPlayerSelector(false);
          }}
        />
      )}
    </div>
  );
}

function ScoringTab({ match, score, onEvent, onOpenPlayerSelector }: any) {
  return (
    <div className="space-y-6">
      {/* Quick Score Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-primary-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-primary-600">{score?.runs || 0}</div>
          <div className="text-sm text-primary-700">Total Runs</div>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">{score?.wickets || 0}</div>
          <div className="text-sm text-orange-700">Wickets</div>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{formatOvers(score?.overs || 0)}</div>
          <div className="text-sm text-blue-700">Overs</div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{score?.runRate?.toFixed(1) || '0.0'}</div>
          <div className="text-sm text-green-700">Run Rate</div>
        </div>
      </div>

      {/* Player Selection */}
      <div className="bg-gray-50 rounded-xl p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Current Players</h3>
        <div className="flex space-x-4">
          <button
            onClick={() => onOpenPlayerSelector('batsman')}
            className="flex-1 btn-outline"
          >
            Select Batsman
          </button>
          <button
            onClick={() => onOpenPlayerSelector('bowler')}
            className="flex-1 btn-outline"
          >
            Select Bowler
          </button>
        </div>
      </div>

      {/* Wagon Wheel */}
      <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-2xl p-8">
        <h3 className="text-lg font-semibold mb-4 text-center">Wagon Wheel</h3>
        <WagonWheel onScoreRun={(runs) => onEvent('run', { runs })} />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: '+1 Run', action: 'run', payload: { runs: 1 } },
          { label: 'FOUR', action: 'four', payload: { runs: 4 } },
          { label: 'SIX', action: 'six', payload: { runs: 6 } },
          { label: 'Wide', action: 'wide', payload: { runs: 1 } },
          { label: 'No Ball', action: 'noball', payload: { runs: 1 } },
          { label: 'Wicket', action: 'wicket' }
        ].map(({ label, action, payload }) => (
          <button
            key={action}
            onClick={() => onEvent(action, payload)}
            className="bg-gray-100 hover:bg-gray-200 rounded-xl p-3 font-medium transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      {/* Bonus Runs */}
      <div className="bg-orange-50 rounded-xl p-4">
        <h3 className="font-semibold text-orange-800 mb-3">Bonus Runs</h3>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4, 5, 6, 8].map(runs => (
            <button
              key={runs}
              onClick={() => onEvent('run', { runs })}
              className="bg-orange-200 hover:bg-orange-300 text-orange-800 rounded-lg p-2 font-medium"
            >
              +{runs}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScorecardTab({ match, score }: any) {
  return (
    <div className="space-y-6">
      {/* Partnership */}
      <Partnership events={match.events || []} currentRuns={score?.runs || 0} />
      
      {/* Batsman Scorecard */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Batsman</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batsman</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">R</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">B</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">4s</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">6s</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Ranjit</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">3</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">3</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">100.0</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Bittu</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">3</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">3</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">100.0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bowler Scorecard */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Bowler</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bowler</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">O</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">M</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">R</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">W</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Eco</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Wee</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0.1</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">1</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">0</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">6.0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Fall of Wickets */}
      <FallOfWickets events={match.events || []} />
    </div>
  );
}

function SuperStarsTab({ match }: any) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Super Stars</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Top Batsmen</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">1</span>
                </div>
                <span className="font-medium text-gray-900">Ranjit</span>
              </div>
              <span className="font-semibold text-green-600">45 runs</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">2</span>
                </div>
                <span className="font-medium text-gray-900">Amit</span>
              </div>
              <span className="font-semibold text-gray-600">32 runs</span>
            </div>
          </div>
        </div>
        
        <div className="card p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Top Bowlers</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">1</span>
                </div>
                <span className="font-medium text-gray-900">Vikram</span>
              </div>
              <span className="font-semibold text-blue-600">3 wickets</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">2</span>
                </div>
                <span className="font-medium text-gray-900">Rohit</span>
              </div>
              <span className="font-semibold text-gray-600">2 wickets</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GallsTab({ match }: any) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Match Gallery</h3>
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">📸</span>
        </div>
        <h4 className="text-lg font-medium text-gray-900 mb-2">No Photos Yet</h4>
        <p className="text-gray-500 mb-6">Match photos and highlights will appear here during the game</p>
        <button className="btn-primary">Upload Photos</button>
      </div>
    </div>
  );
}

function InfoTab({ match }: any) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Match Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Match Details</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Format:</span>
              <span className="font-medium">{match.format}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Overs:</span>
              <span className="font-medium">{match.overs}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Venue:</span>
              <span className="font-medium">{match.venue || 'TBD'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium">{new Date(match.startsAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        
        <div className="card p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Teams</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">{match.homeTeam.name.charAt(0)}</span>
              </div>
              <span className="font-medium">{match.homeTeam.name}</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">{match.awayTeam.name.charAt(0)}</span>
              </div>
              <span className="font-medium">{match.awayTeam.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsTab({ match }: any) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Match Statistics</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-primary-600 mb-2">8.5</div>
          <div className="text-sm text-gray-600">Current Run Rate</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">12</div>
          <div className="text-sm text-gray-600">Boundaries</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">3</div>
          <div className="text-sm text-gray-600">Sixes</div>
        </div>
      </div>
    </div>
  );
}

function formatOvers(overs: number): string {
  const whole = Math.floor(overs);
  const balls = Math.round((overs - whole) * 10);
  return `${whole}.${balls}`;
}

function optimisticUpdate(s: ScoreState, type: string, payload?: any): ScoreState {
  const clone: ScoreState = { ...s };
  switch (type) {
    case 'run':
      clone.runs += payload?.runs || 1;
      clone.overs = incrementBall(clone.overs);
      clone.lastEvent = `+${payload?.runs || 1} run`;
      break;
    case 'four':
      clone.runs += 4;
      clone.overs = incrementBall(clone.overs);
      clone.lastEvent = 'FOUR';
      break;
    case 'six':
      clone.runs += 6;
      clone.overs = incrementBall(clone.overs);
      clone.lastEvent = 'SIX';
      break;
    case 'wide':
      clone.runs += 1;
      clone.lastEvent = 'Wide';
      break;
    case 'noball':
      clone.runs += 1;
      clone.lastEvent = 'No-ball';
      break;
    case 'wicket':
      clone.wickets += 1;
      clone.overs = incrementBall(clone.overs);
      clone.lastEvent = 'Wicket';
      break;
  }
  
  // Recalculate run rate
  clone.runRate = clone.overs > 0 ? clone.runs / clone.overs * 6 : 0;
  
  return clone;
}

function incrementBall(overs: number): number {
  const whole = Math.floor(overs);
  const balls = Math.round((overs - whole) * 10);
  if (balls >= 5) return whole + 1;
  return whole + (balls + 1) / 10;
}