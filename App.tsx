
import React, { useState, useEffect } from 'react';
import { User, UserRole, AppState } from './types';
import { AUTH_TOKEN_KEY, VOTE_LOCK_KEY } from './constants';
import { backend } from './backend';
import LoginView from './views/LoginView';
import NexusView from './views/NexusView';
import AdminView from './views/AdminView';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    hasVoted: false,
    votes: {},
    registrations: [],
    teams: [],
    isAuthenticating: true
  });

  useEffect(() => {
    const initApp = async () => {
      await backend.init();
      
      const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      if (storedToken) {
        try {
          const userData = JSON.parse(atob(storedToken));
          // Sync with DB
          const userRegs = await backend.getRegistrations(userData.id);
          const allTeams = await backend.getTeams();
          
          setState(prev => ({
            ...prev,
            user: userData,
            registrations: userRegs,
            teams: allTeams,
            isAuthenticating: false
          }));
        } catch (e) {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          setState(prev => ({ ...prev, isAuthenticating: false }));
        }
      } else {
        setState(prev => ({ ...prev, isAuthenticating: false }));
      }
    };

    initApp();
  }, []);

  const handleLogin = (user: User) => {
    const token = btoa(JSON.stringify(user));
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    setState(prev => ({ ...prev, user }));
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setState({ 
      user: null, 
      hasVoted: false, 
      votes: {}, 
      registrations: [], 
      teams: [],
      isAuthenticating: false 
    });
  };

  const onVoteSuccess = () => {
    // Legacy support for high-level lock
    localStorage.setItem(VOTE_LOCK_KEY, 'true');
    setState(prev => ({ ...prev, hasVoted: true }));
  };

  if (state.isAuthenticating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#051026]">
        <div className="w-24 h-24 mb-8 relative">
           <div className="absolute inset-0 gold-gradient blur-xl opacity-20 animate-pulse"></div>
           <div className="relative w-full h-full glass border-[#FFB81C]/20 border rounded-3xl flex items-center justify-center">
              <span className="text-[#FFB81C] font-black text-4xl">V</span>
           </div>
        </div>
        <Loader2 className="w-8 h-8 text-[#FFB81C]/40 animate-spin mb-4" />
        <p className="text-white/40 text-[10px] uppercase font-black tracking-[0.4em]">Nexus SQL Secure Engine Booting...</p>
      </div>
    );
  }

  if (!state.user) {
    return <LoginView onLogin={handleLogin} />;
  }

  if (state.user.role === UserRole.SUPER_ADMIN || state.user.role === UserRole.ADMIN || state.user.role === UserRole.HR_MANAGER) {
    return <AdminView user={state.user} onLogout={handleLogout} />;
  }

  return (
    <NexusView 
      user={state.user} 
      hasVoted={state.hasVoted} 
      onLogout={handleLogout} 
      onVoteSuccess={onVoteSuccess}
    />
  );
};

export default App;
