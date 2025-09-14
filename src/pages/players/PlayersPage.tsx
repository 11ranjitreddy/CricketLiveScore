// src/pages/players/PlayersPage.tsx
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetPlayersQuery } from '../../services/api';

export function PlayersPage() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [search, setSearch] = useState(searchQuery);
  const [selectedTeam, setSelectedTeam] = useState('all');
  
  const { data: players, isLoading } = useGetPlayersQuery({ 
    search,
    teamId: selectedTeam === 'all' ? undefined : selectedTeam 
  });

  const getRoleColor = (role?: string) => {
    switch (role) {
      case 'batsman': return 'bg-green-100 text-green-800';
      case 'bowler': return 'bg-blue-100 text-blue-800';
      case 'all-rounder': return 'bg-purple-100 text-purple-800';
      case 'wicket-keeper': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case 'batsman': return '��';
      case 'bowler': return '⚾';
      case 'all-rounder': return '🔄';
      case 'wicket-keeper': return '🧤';
      default: return '👤';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Players</h1>
          <p className="text-gray-600 mt-1">Manage cricket players across all teams</p>
        </div>
        <Link to="/players/new" className="btn-primary">
          Add New Player
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search players by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="md:w-48">
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="input-field"
            >
              <option value="all">All Teams</option>
              <option value="team1">CSK</option>
              <option value="team2">MI</option>
              <option value="team3">RCB</option>
            </select>
          </div>
          <button className="btn-outline">Filter</button>
        </div>
      </div>

      {/* Players Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {players?.map(player => (
            <div key={player.id} className="card p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="text-center">
                {/* Player Avatar */}
                <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center relative">
                  <span className="text-white font-bold text-2xl">
                    {player.name.charAt(0)}
                  </span>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
                    <span className="text-sm">{getRoleIcon(player.role)}</span>
                  </div>
                </div>
                
                {/* Player Info */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{player.name}</h3>
                
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(player.role)}`}>
                  {player.role?.replace('-', ' ').toUpperCase() || 'PLAYER'}
                </div>
                
                <div className="mt-3 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Batting:</span>
                    <span className="font-medium capitalize">{player.battingStyle || 'Right-handed'}</span>
                  </div>
                  {player.bowlingStyle && (
                    <div className="flex justify-between mt-1">
                      <span>Bowling:</span>
                      <span className="font-medium capitalize">{player.bowlingStyle}</span>
                    </div>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="mt-4 space-y-2">
                  <button className="w-full btn-primary text-sm">View Profile</button>
                  <button className="w-full btn-outline text-sm">Edit Player</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!players || players.length === 0) && (
        <div className="text-center py-16">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">👥</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Players Found</h3>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Start building your cricket team by adding players with their roles and statistics.
          </p>
          <Link to="/players/new" className="btn-primary">
            Add Your First Player
          </Link>
        </div>
      )}
    </div>
  );
}