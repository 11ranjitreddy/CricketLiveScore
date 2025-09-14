// src/routes.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from './store';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TeamsPage } from './pages/teams/TeamsPage';
import { CreateTeamPage } from './pages/teams/CreateTeamPage';
import { TeamDetailsPage } from './pages/teams/TeamDetailsPage';
import { MatchesPage } from './pages/matches/MatchesPage';
import { MatchCenterPage } from './pages/matches/MatchCenterPage';
import { MatchDetailsPage } from './pages/matches/MatchDetailsPage';
import { PlayersPage } from './pages/players/PlayersPage';
import { ProfilePage } from './pages/ProfilePage';
import { CreateMatchPage } from './pages/matches/CreateMatchPage';

export function AppRoutes() {
  const isAuthenticated = useAppSelector(state => !!state.auth.session);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />} />
      
      {/* Protected Routes */}
      <Route path="/" element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" replace />} />
      <Route path="/teams" element={isAuthenticated ? <TeamsPage /> : <Navigate to="/login" replace />} />
      <Route path="/teams/new" element={isAuthenticated ? <CreateTeamPage /> : <Navigate to="/login" replace />} />
      <Route path="/teams/:id" element={isAuthenticated ? <TeamDetailsPage /> : <Navigate to="/login" replace />} />
      <Route path="/matches" element={isAuthenticated ? <MatchesPage /> : <Navigate to="/login" replace />} />
      <Route path="/matches/new" element={isAuthenticated ? <CreateMatchPage /> : <Navigate to="/login" replace />} />
      <Route path="/matches/:id" element={isAuthenticated ? <MatchDetailsPage /> : <Navigate to="/login" replace />} />
      <Route path="/matches/:id/center" element={isAuthenticated ? <MatchCenterPage /> : <Navigate to="/login" replace />} />
      <Route path="/players" element={isAuthenticated ? <PlayersPage /> : <Navigate to="/login" replace />} />
      <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" replace />} />
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
    </Routes>
  );
}