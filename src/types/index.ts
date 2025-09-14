// src/types/index.ts
export type Id = string;

export interface User {
  id: Id;
  mobile: string;
  email?: string;
  name?: string;
  avatar?: string;
}

export interface UserSession {
  user: User;
  token: string;
  expiresAt: string;
}

export interface Team {
  id: Id;
  name: string;
  logo?: string;
  league?: string;
  country?: string;
  players: Player[];
  createdBy: Id;
  createdAt: string;
}

export interface Player {
  id: Id;
  name: string;
  role?: 'batsman' | 'bowler' | 'all-rounder' | 'wicket-keeper';
  battingStyle?: 'right-handed' | 'left-handed';
  bowlingStyle?: 'right-arm' | 'left-arm' | 'spin' | 'pace';
  image?: string;
  bio?: string;
  teamId: Id;
}

export interface Match {
  id: Id;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  venue?: string;
  startsAt: string;
  status: 'scheduled' | 'live' | 'finished' | 'cancelled';
  format: 'T10' | 'T20' | 'ODI' | 'Test';
  overs: number;
  score?: MatchScore;
  events: MatchEvent[];
}

export interface TeamSummary {
  id: Id;
  name: string;
  logo?: string;
}

export interface MatchScore {
  battingTeamId: Id;
  runs: number;
  wickets: number;
  overs: number;
  currentBowlerId?: Id;
  strikerId?: Id;
  nonStrikerId?: Id;
  lastEvent?: string;
  runRate: number;
  requiredRate?: number;
}

export interface MatchEvent {
  id: Id;
  matchId: Id;
  type: 'run' | 'four' | 'six' | 'wide' | 'noball' | 'wicket' | 'catch' | 'runout' | 'stumped' | 'lbw' | 'bowled';
  runs?: number;
  playerId?: Id;
  bowlerId?: Id;
  over: number;
  ball: number;
  timestamp: string;
  description: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}