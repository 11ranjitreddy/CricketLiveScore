// src/pages/teams/TeamDetailsPage.tsx
import { useParams, Link } from 'react-router-dom';
import { useGetTeamQuery } from '../../services/api';

export function TeamDetailsPage() {
  const { id } = useParams();
  const { data: team, isLoading } = useGetTeamQuery(id!);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Team Not Found</h2>
        <Link to="/teams" className="btn-primary">Back to Teams</Link>
      </div>
    );
  }

  const getRoleCount = (role: string) => {
    return team.players.filter(p => p.role === role).length;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'batsman': return 'bg-green-100 text-green-800 border-green-200';
      case 'bowler': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'all-rounder': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'wicket-keeper': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Team Header */}
      <div className="card p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-3xl">
                {team.name.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{team.name}</h1>
              <p className="text-xl text-gray-600 mt-1">{team.league || 'Local League'}</p>
              <div className="flex items-center space-x-4 mt-3">
                <span className="text-sm text-gray-500">📍 {team.country || 'India'}</span>
                <span className="text-sm text-gray-500">👥 {team.players.length} Players</span>
              </div>
            </div>
          </div>
          <div className="flex space-x-3">
            <Link to={`/teams/${team.id}/edit`} className="btn-outline">
              Edit Team
            </Link>
            <Link to="/matches/new" className="btn-primary">
              Create Match
            </Link>
          </div>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600">{getRoleCount('batsman')}</div>
          <div className="text-sm text-gray-600 mt-1">Batsmen</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600">{getRoleCount('bowler')}</div>
          <div className="text-sm text-gray-600 mt-1">Bowlers</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-purple-600">{getRoleCount('all-rounder')}</div>
          <div className="text-sm text-gray-600 mt-1">All-rounders</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-orange-600">{getRoleCount('wicket-keeper')}</div>
          <div className="text-sm text-gray-600 mt-1">Wicket-keepers</div>
        </div>
      </div>

      {/* Players Section */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Squad</h2>
          <Link to={`/teams/${team.id}/players/new`} className="btn-outline">
            Add Player
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.players.map(player => (
            <div key={player.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {player.name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{player.name}</h3>
                  <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(player.role || '')}`}>
                    {player.role?.replace('-', ' ').toUpperCase() || 'PLAYER'}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-600">
                <div>Batting: {player.battingStyle || 'Right-handed'}</div>
                {player.bowlingStyle && <div>Bowling: {player.bowlingStyle}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Matches */}
      <div className="card p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Matches</h2>
        <div className="text-center py-8 text-gray-500">
          No recent matches found for this team.
        </div>
      </div>
    </div>
  );
}