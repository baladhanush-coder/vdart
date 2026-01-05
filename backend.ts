
import { User, UserRole, AwardType, Nominee, Event, Registration, Team } from './types';
import { AUTH_TOKEN_KEY, ALL_USERS, MOCK_NOMINEES, MOCK_EVENTS } from './constants';

/**
 * VDART NEXUS MOCK DJANGO ENGINE
 * ----------------------------
 * Simulates a Django REST Framework backend with persistent local state.
 */
class NexusBackend {
  private storageKey = 'VDART_NEXUS_DB';

  private getDB() {
    const data = localStorage.getItem(this.storageKey);
    if (!data) {
      return {
        registrations: [],
        teams: [],
        votes: [],
        nominees: [...MOCK_NOMINEES]
      };
    }
    return JSON.parse(data);
  }

  private saveDB(db: any) {
    localStorage.setItem(this.storageKey, JSON.stringify(db));
  }

  async init() {
    console.log("Nexus Secure Ledger: Synchronizing 110+ enterprise identities...");
    if (!localStorage.getItem(this.storageKey)) {
      this.saveDB(this.getDB());
    }
  }

  async getNominees(type?: AwardType): Promise<Nominee[]> {
    const db = this.getDB();
    if (type) return db.nominees.filter((n: Nominee) => n.type === type);
    return db.nominees;
  }

  async getEvents(): Promise<Event[]> {
    return MOCK_EVENTS;
  }

  async getRegistrations(userId?: string): Promise<Registration[]> {
    const db = this.getDB();
    if (userId) return db.registrations.filter((r: Registration) => r.userId === userId);
    return db.registrations;
  }

  async getTeams(): Promise<Team[]> {
    return this.getDB().teams;
  }

  async castVote(userId: string, awardType: string, nomineeId: string): Promise<{ success: boolean; message: string }> {
    const db = this.getDB();
    
    // Check if user already voted for this category
    const existingVote = db.votes.find((v: any) => v.userId === userId && v.awardType === awardType);
    if (existingVote) {
      return { success: false, message: "Security Alert: One vote per category limit reached." };
    }

    db.votes.push({ userId, awardType, nomineeId, timestamp: new Date().toISOString() });
    
    // Increment nominee vote count
    const nominee = db.nominees.find((n: Nominee) => n.id === nomineeId);
    if (nominee) nominee.votes += 1;

    this.saveDB(db);
    return { success: true, message: "Vote verified and stored in secure vault." };
  }

  async registerForEvent(reg: Registration): Promise<boolean> {
    const db = this.getDB();
    db.registrations.push(reg);
    this.saveDB(db);
    return true;
  }

  async updateRegistrationStatus(id: string, status: 'Approved' | 'Rejected'): Promise<boolean> {
    const db = this.getDB();
    const reg = db.registrations.find((r: Registration) => r.id === id);
    if (reg) {
      reg.status = status;
      this.saveDB(db);
      return true;
    }
    return false;
  }

  async createTeam(team: Team): Promise<boolean> {
    const db = this.getDB();
    db.teams.push(team);
    this.saveDB(db);
    return true;
  }

  async getAdminStats() {
    const db = this.getDB();
    return {
      totalVotes: db.votes.length,
      totalRegistrations: db.registrations.length,
      totalTeams: db.teams.length,
      userCount: ALL_USERS.length
    };
  }

  async exportMasterData() {
    const db = this.getDB();
    return {
      registrations: db.registrations,
      users: ALL_USERS,
      votes: db.votes
    };
  }
}

export const backend = new NexusBackend();
