
export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  TEAM_LEAD = 'TEAM_LEAD',
  HR_MANAGER = 'HR_MANAGER',
  ADMIN = 'ADMIN', 
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  location: string;
  title: string;
  department: 'Sales' | 'Products' | 'Digital Marketing' | 'Infrastructure & DevOps' | 'Database Administration';
  tenureMonths: number;
}

export type AwardType = 
  | 'Top 20 Closures' 
  | 'Top 3 Revenue' 
  | 'Rising Star' 
  | 'Star Performer' 
  | 'Overall Performer';

export interface Nominee {
  id: string;
  name: string;
  role: string;
  type: AwardType;
  department: string;
  votes: number;
  image: string;
  description: string;
  nomineeUserId?: string;
  tenureMonths?: number; // Added to track eligibility
}

export interface Team {
  id: string;
  name: string;
  leadId: string;
  department: string;
  members: string[]; 
}

export interface Event {
  id: string;
  title: string;
  type: 'Tech' | 'Cultural' | 'Innovation';
  status: 'Open' | 'Upcoming' | 'Closed';
  date: string;
  image: string;
  agenda?: string;
}

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  email: string;
  department: string;
  type: 'Individual' | 'Team';
  projectTitle: string;
  // Added missing fields used in components
  description: string;
  teamName: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  timestamp: string;
}

export interface AppState {
  user: User | null;
  hasVoted: boolean;
  votes: Record<string, string>;
  registrations: Registration[];
  teams: Team[];
  isAuthenticating: boolean;
}
