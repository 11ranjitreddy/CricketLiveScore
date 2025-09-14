// src/pages/DashboardPage.tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGetMatchesQuery } from '../services/api';
import { LiveMatchCard } from '../components/LiveMatchCard';
import { socketManager } from '../utils/socket';

export function DashboardPage() {
  const { data: matches, refetch, isLoading } = useGetMatchesQuery({ status: 'live' });

  useEffect(() => {
    // Connect to socket for live updates
    socketManager.connect();
    
    socketManager.onMatchUpdate(() => {
      refetch();
    });

    return () => {
      socketManager.offMatchUpdate();
    };
  }, [refetch]);

  const liveMatches = matches?.filter(m => m.status === 'live') || [];
  const upcomingMatches = matches?.filter(m => m.status === 'scheduled') || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Cricket Live Dashboard</h1>
        <p className="text-primary-100 text-lg">
          Real-time scores and match updates
        </p>
        <div className="mt-6 flex space-x-4">
          <Link to="/matches/new" className="btn-secondary">
            Create New Match
          </Link>
          <Link to="/teams/new" className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-6 rounded-xl transition-colors">
            Create Team
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 hover-lift">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">🏏</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Matches</p>
              <p className="text-2xl font-bold text-gray-900">24</p>
            </div>
          </div>
        </div>
        
        <div className="card p-6 hover-lift">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Players</p>
              <p className="text-2xl font-bold text-gray-900">156</p>
            </div>
          </div>
        </div>
        
        <div className="card p-6 hover-lift">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">🏆</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Teams</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
            </div>
          </div>
        </div>
        
        <div className="card p-6 hover-lift">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">🔥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Live Matches</p>
              <p className="text-2xl font-bold text-gray-900">{liveMatches.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <span className="w-3 h-3 bg-red-500 rounded-full mr-3 animate-pulse"></span>
              Live Matches
            </h2>
            <Link to="/matches?status=live" className="text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {liveMatches.map(match => (
              <LiveMatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Matches */}
      {upcomingMatches.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-3"></span>
              Upcoming Matches
            </h2>
            <Link to="/matches?status=scheduled" className="text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {upcomingMatches.slice(0, 6).map(match => (
              <LiveMatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!isLoading && liveMatches.length === 0 && upcomingMatches.length === 0 && (
        <div className="text-center py-16">
          <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">🏏</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Matches Found</h3>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Get started by creating your first team or setting up a match to begin live scoring.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/matches/new" className="btn-primary">
              Create Match
            </Link>
            <Link to="/teams/new" className="btn-outline">
              Create Team
            </Link>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      )}
    </div>
  );
}