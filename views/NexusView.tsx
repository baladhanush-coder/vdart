
import React, { useState, useEffect } from 'react';
import { User, UserRole, Nominee, Event, Registration, Team, AwardType } from '../types';
import { MOCK_EVENTS, THEME } from '../constants';
import { backend } from '../backend';
import { 
  LogOut, Trophy, Star, MapPin, Grid, User as UserIcon, Heart, 
  CheckCircle2, Search, Info, Users, Briefcase, Rocket, X, 
  ChevronRight, Calendar, Clock, Send, Zap, Plus, AlertCircle,
  Cpu, Palette, Lightbulb, Lock
} from 'lucide-react';

interface NexusViewProps {
  user: User;
  hasVoted: boolean;
  onLogout: () => void;
  onVoteSuccess: () => void;
}

const NexusView: React.FC<NexusViewProps> = ({ user, onLogout, onVoteSuccess }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'awards' | 'events' | 'teams' | 'profile'>('home');
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [nominees, setNominees] = useState<Nominee[]>([]);
  const [showEventModal, setShowEventModal] = useState<string | null>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  
  const [regForm, setRegForm] = useState({
    title: '', description: '', type: 'Individual' as 'Individual' | 'Team', teamName: ''
  });

  const [newTeamName, setNewTeamName] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const v = localStorage.getItem('VDART_SECURE_VOTES');
    const r = await backend.getRegistrations(user.id);
    const t = await backend.getTeams();
    const n = await backend.getNominees();
    
    if (v) setVotes(JSON.parse(v));
    setRegistrations(r);
    setTeams(t);
    setNominees(n);
  };

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleVote = async (category: string, nomineeId: string, nomineeUserId?: string) => {
    const res = await backend.castVote(user.id, category, nomineeId);
    if (res.success) {
      notify(res.message);
      const updatedVotes = { ...votes, [category]: nomineeId };
      setVotes(updatedVotes);
      localStorage.setItem('VDART_SECURE_VOTES', JSON.stringify(updatedVotes));
      onVoteSuccess();
      await fetchData(); // Refresh counts
    } else {
      notify(res.message, 'error');
    }
  };

  const submitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    const newReg: Registration = {
      id: `reg_${Date.now()}`,
      eventId: showEventModal!,
      userId: user.id,
      userName: user.name,
      email: user.email,
      department: user.department,
      type: regForm.type,
      teamName: regForm.teamName,
      projectTitle: regForm.title,
      description: regForm.description,
      status: 'Pending',
      timestamp: new Date().toISOString()
    };
    await backend.registerForEvent(newReg);
    notify("Registration submitted for review.");
    await fetchData();
    setShowEventModal(null);
  };

  const createTeam = async () => {
    if (!newTeamName) return;
    const newTeam: Team = {
      id: `team_${Date.now()}`,
      name: newTeamName,
      leadId: user.id,
      department: user.department,
      members: [user.id]
    };
    await backend.createTeam(newTeam);
    notify(`Team ${newTeamName} created.`);
    await fetchData();
    setNewTeamName('');
  };

  const awardCategories = [
    { title: 'Top 20 Closures', subtitle: 'Exclusive for Employee Roles only.' },
    { title: 'Top 3 Revenue', subtitle: 'Honoring top revenue-generating Employees.' },
    { title: 'Rising Star', subtitle: 'Managers with 6-12 months work experience.' },
    { title: 'Star Performer', subtitle: 'Senior Managers with 18+ months experience.' },
    { title: 'Overall Performer', subtitle: 'Open voting for all members across all departments.' }
  ];

  const renderAwards = () => (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col gap-2">
         <h2 className="text-3xl font-black flex items-center gap-3 uppercase tracking-tighter text-white">
           <Trophy className="text-[#FFB81C]" /> Recognition Programs
         </h2>
         <p className="text-white/40 text-sm font-medium">Peer-driven rewards for leadership and performance excellence.</p>
      </div>

      {awardCategories.map(cat => (
        <section key={cat.title} className="space-y-6">
           <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex flex-col">
                <h3 className="text-xl font-bold text-white">{cat.title}</h3>
                <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">{cat.subtitle}</p>
              </div>
              {votes[cat.title] ? (
                <span className="text-[10px] font-black uppercase text-[#00C851] bg-[#00C851]/10 px-3 py-1 rounded-full border border-[#00C851]/20">Voting Locked</span>
              ) : (
                <span className="text-[10px] font-black uppercase text-[#FFB81C] bg-[#FFB81C]/10 px-3 py-1 rounded-full border border-[#FFB81C]/20 tracking-widest">Active Voting</span>
              )}
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {nominees.filter(n => n.type === cat.title).map(n => {
                const isSelected = votes[cat.title] === n.id;
                const isDisabled = !!votes[cat.title] || n.nomineeUserId === user.id;
                return (
                  <div key={n.id} className={`glass p-6 rounded-[2rem] border transition-all ${isSelected ? 'border-[#00C851] ring-1 ring-[#00C851]/20' : 'border-white/10'}`}>
                    <div className="flex gap-6">
                       <img src={n.image} className="w-20 h-20 rounded-2xl object-cover shadow-xl grayscale group-hover:grayscale-0" alt={n.name} />
                       <div className="flex-1">
                          <h4 className="text-lg font-bold text-white">{n.name}</h4>
                          <p className="text-[10px] text-[#00D2FF] uppercase font-black tracking-widest mb-2">{n.role}</p>
                          <p className="text-xs text-white/50 leading-relaxed italic line-clamp-2">"{n.description}"</p>
                          {n.tenureMonths && (
                            <div className="mt-2 flex items-center gap-2">
                               <Clock className="w-3 h-3 text-white/20" />
                               <span className="text-[9px] text-white/20 font-black uppercase">{n.tenureMonths} Months Tenure</span>
                            </div>
                          )}
                       </div>
                       <div className="flex flex-col items-center gap-2">
                          <button 
                            disabled={isDisabled}
                            onClick={() => handleVote(cat.title, n.id, n.nomineeUserId)}
                            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${isSelected ? 'bg-[#00C851] text-white shadow-lg shadow-[#00C851]/30' : isDisabled ? 'bg-white/5 text-white/10' : 'glass text-[#FFB81C] hover:bg-[#FFB81C] hover:text-[#0B2559]'}`}
                          >
                             <Heart className={`w-7 h-7 ${isSelected ? 'fill-white' : ''}`} />
                          </button>
                          <span className="text-[10px] font-black text-white/20 uppercase tracking-tighter">{n.votes} Votes</span>
                       </div>
                    </div>
                  </div>
                )
              })}
              {nominees.filter(n => n.type === cat.title).length === 0 && (
                <div className="col-span-2 py-8 text-center glass rounded-3xl border-dashed border-white/5">
                   <p className="text-xs text-white/20 italic">No nominees vetted for this category yet.</p>
                </div>
              )}
           </div>
        </section>
      ))}
    </div>
  );

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'Tech': return <Cpu className="w-3 h-3" />;
      case 'Cultural': return <Palette className="w-3 h-3" />;
      case 'Innovation': return <Lightbulb className="w-3 h-3" />;
      default: return <Zap className="w-3 h-3" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-[#00C851] border-[#00C851]/30 text-white';
      case 'Upcoming': return 'bg-[#FFB81C] border-[#FFB81C]/30 text-[#0B2559]';
      case 'Closed': return 'bg-white/10 border-white/20 text-white/40';
      default: return 'bg-white/10 border-white/20 text-white/40';
    }
  };

  return (
    <div className="min-h-screen pb-40">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-[300] p-4 px-8 rounded-2xl border backdrop-blur-2xl shadow-2xl animate-in slide-in-from-top-10 duration-500 flex items-center gap-4 ${notification.type === 'success' ? 'bg-[#00C851]/20 border-[#00C851]/40 text-[#00C851]' : 'bg-red-500/20 border-red-500/40 text-red-400'}`}>
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-bold text-sm tracking-tight uppercase">{notification.msg}</span>
        </div>
      )}

      <header className="sticky top-0 z-50 glass-dark px-8 py-5 border-b border-white/5 flex justify-between items-center backdrop-blur-2xl">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-[#FFB81C]/20">
              <span className="text-[#0B2559] font-black text-xl">V</span>
           </div>
           <div>
              <h1 className="text-xl font-black text-white leading-none tracking-tight">VDART <span className="text-[#FFB81C]">NEXUS</span></h1>
              <p className="text-[9px] text-white/40 uppercase tracking-[0.4em] font-black mt-1">Digital Excellence</p>
           </div>
        </div>

        <div className="flex items-center gap-6">
           <div className="hidden lg:flex flex-col items-end">
              <span className="text-sm font-bold text-white">{user.name}</span>
              <span className="text-[10px] text-[#FFB81C] uppercase font-black tracking-widest">{user.role}</span>
           </div>
           <button onClick={onLogout} className="p-3 rounded-2xl glass hover:bg-red-500/10 hover:border-red-500/30 transition-all text-white/40 hover:text-red-400">
              <LogOut className="w-5 h-5" />
           </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 pt-12">
        {activeTab === 'home' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <section className="glass p-12 rounded-[3rem] border-[#FFB81C]/10 border flex flex-col lg:flex-row items-center gap-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-[0.02] -translate-y-1/4 translate-x-1/4">
                   <Rocket className="w-[500px] h-[500px]" />
                </div>
                <div className="flex-1 space-y-6 z-10">
                   <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#FFB81C]/5 rounded-2xl border border-[#FFB81C]/10">
                      <Star className="w-4 h-4 text-[#FFB81C] fill-[#FFB81C]" />
                      <span className="text-[10px] font-black uppercase text-[#FFB81C] tracking-[0.2em]">Chairman's Circle</span>
                   </div>
                   <h2 className="text-5xl font-black leading-none tracking-tighter text-white">Success is a <br/><span className="text-[#FFB81C]">Shared Journey.</span></h2>
                   <p className="text-white/50 text-xl font-medium leading-relaxed italic max-w-2xl">
                     "Our employee experience is as critical as our client delivery. Nexus empowers every voice in the VDart global ecosystem."
                   </p>
                   <div className="flex items-center gap-4 pt-4">
                      <img src="https://picsum.photos/seed/chairman/100/100" className="w-14 h-14 rounded-2xl border-2 border-white/10" alt="Leader" />
                      <div>
                         <p className="text-lg font-black uppercase tracking-tight text-white">Sidd Ahmed</p>
                         <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Global Chairman & CEO</p>
                      </div>
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-6 w-full lg:w-auto relative z-10">
                   <div className="glass p-8 rounded-[2.5rem] border-white/5 text-center flex flex-col items-center backdrop-blur-3xl shadow-2xl">
                      <Trophy className="w-8 h-8 text-[#FFB81C] mb-4" />
                      <span className="text-4xl font-black mb-1 text-white">14</span>
                      <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">Awards Live</span>
                   </div>
                   <div className="glass p-8 rounded-[2.5rem] border-white/5 text-center flex flex-col items-center backdrop-blur-3xl shadow-2xl">
                      <Users className="w-8 h-8 text-[#00C851] mb-4" />
                      <span className="text-4xl font-black mb-1 text-white">2.4k</span>
                      <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">Active Peers</span>
                   </div>
                </div>
             </section>

             <section>
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tighter text-white"><Zap className="text-[#FFB81C] w-6 h-6" /> Hub Access</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                   {[
                      { l: 'Awards & RNR', i: Trophy, c: '#FFB81C', t: 'awards' },
                      { l: 'Events & Programs', i: Calendar, c: '#00D2FF', t: 'events' },
                      { l: 'Manage Teams', i: Users, c: '#00C851', t: 'teams' },
                      { l: 'My History', i: UserIcon, c: '#FFFFFF', t: 'profile' }
                   ].map(hub => (
                     <button 
                       key={hub.l} onClick={() => setActiveTab(hub.t as any)}
                       className="glass p-8 rounded-[2.5rem] border-white/5 hover:border-white/20 transition-all flex flex-col items-center group text-center backdrop-blur-md"
                     >
                        <hub.i className="w-8 h-8 mb-4 transition-transform group-hover:scale-125" style={{ color: hub.c }} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/60 group-hover:text-white">{hub.l}</span>
                     </button>
                   ))}
                </div>
             </section>
          </div>
        )}

        {activeTab === 'awards' && renderAwards()}
        
        {activeTab === 'events' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col gap-2">
               <h2 className="text-3xl font-black flex items-center gap-3 uppercase tracking-tighter text-white">
                 <Calendar className="text-[#00D2FF]" /> Corporate Programs
               </h2>
               <p className="text-white/40 text-sm font-medium">Join upcoming innovation, cultural, and technical tracks.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {MOCK_EVENTS.map(ev => {
                const isRegistered = registrations.some(r => r.eventId === ev.id);
                return (
                  <div key={ev.id} className="glass rounded-[2.5rem] overflow-hidden border-white/5 flex flex-col group transition-all duration-500 hover:border-white/20 hover:shadow-2xl hover:shadow-[#FFB81C]/10">
                     <div className="h-52 relative overflow-hidden">
                        <img src={ev.image} className="w-full h-full object-cover opacity-50 group-hover:scale-110 group-hover:opacity-70 transition-all duration-1000" alt={ev.title} />
                        
                        {/* Floating Status & Type Badges */}
                        <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-lg transition-all ${getStatusColor(ev.status)}`}>
                             {ev.status === 'Closed' ? <Lock className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                             <span className="text-[10px] font-black uppercase tracking-widest">{ev.status}</span>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-white/20 backdrop-blur-md text-white shadow-lg">
                             {getEventIcon(ev.type)}
                             <span className="text-[10px] font-black uppercase tracking-widest">{ev.type}</span>
                          </div>
                        </div>

                        {/* Date Badge */}
                        <div className="absolute bottom-6 left-6 glass px-4 py-2 rounded-2xl flex items-center gap-2 border-white/10">
                          <Calendar className="w-4 h-4 text-[#FFB81C]" />
                          <span className="text-[10px] font-bold text-white uppercase">{ev.date}</span>
                        </div>
                     </div>
                     <div className="p-8 flex-1 flex flex-col">
                        <div className="mb-6 flex-1">
                          <h4 className="text-xl font-bold text-white mb-2 leading-tight">{ev.title}</h4>
                          {ev.agenda && <p className="text-xs text-white/40 line-clamp-2 leading-relaxed italic">"{ev.agenda}"</p>}
                        </div>

                        {isRegistered ? (
                          <div className="p-4 bg-[#00C851]/10 border border-[#00C851]/20 rounded-2xl flex items-center justify-between text-[#00C851] shadow-inner shadow-[#00C851]/5">
                             <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Enrolled</span>
                             </div>
                             <span className="text-[9px] font-bold text-white/20">Ref: {ev.id}</span>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setShowEventModal(ev.id)}
                            disabled={ev.status !== 'Open'}
                            className={`w-full py-4 rounded-2xl font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 group/btn ${ev.status === 'Open' ? 'gold-gradient text-[#0B2559] hover:scale-[1.02] shadow-xl shadow-[#FFB81C]/10' : 'bg-white/5 text-white/20'}`}
                          >
                            Apply Now 
                            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                          </button>
                        )}
                     </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col gap-2 text-white">
               <h2 className="text-3xl font-black flex items-center gap-3 uppercase tracking-tighter">
                 <Users className="text-[#00C851]" /> Team Management
               </h2>
               <p className="text-white/40 text-sm font-medium">Create cross-functional units and nominate for Best Team Award.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {teams.map(team => (
                <div key={team.id} className="glass p-8 rounded-[3rem] border-white/5 hover:border-white/10 transition-all">
                   <h4 className="text-xl font-bold text-white mb-2">{team.name}</h4>
                   <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-6">Led by {team.leadId}</p>
                   <div className="flex gap-2">
                      {team.members.map(m => (
                        <div key={m} className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center font-bold text-xs text-white">{m.charAt(0).toUpperCase()}</div>
                      ))}
                   </div>
                </div>
              ))}
              {user.role === UserRole.TEAM_LEAD && (
                <div className="glass p-8 rounded-[3rem] border-[#00C851]/30 border border-dashed flex flex-col items-center justify-center text-center backdrop-blur-sm">
                   <input 
                      type="text" value={newTeamName} onChange={e => setNewTeamName(e.target.value)}
                      placeholder="Enter Team Name..."
                      className="bg-black/40 border border-white/10 rounded-xl p-3 text-sm w-full mb-4 text-white outline-none focus:border-[#00C851]/50 transition-all"
                   />
                   <button onClick={createTeam} className="w-full py-3 bg-[#00C851] text-[#050C1C] rounded-xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] active:scale-95 transition-all">Create Team</button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="glass p-12 rounded-[3.5rem] border-[#FFB81C]/20 border relative overflow-hidden text-center flex flex-col items-center">
                <div className="absolute top-0 left-0 w-full h-2 gold-gradient"></div>
                <img src={user.avatar} className="w-32 h-32 rounded-[2.5rem] border-4 border-white/10 p-1 mb-6 rotate-3 shadow-2xl" alt={user.name} />
                <h2 className="text-4xl font-black uppercase tracking-tighter text-white">{user.name}</h2>
                <p className="text-[#00D2FF] font-black uppercase tracking-[0.3em] text-xs mt-2">{user.title}</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass p-8 rounded-3xl border-white/5">
                   <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-3"><Send className="w-5 h-5 text-[#00D2FF]" /> Registrations</h3>
                   <div className="space-y-4">
                      {registrations.map(r => (
                        <div key={r.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center transition-all hover:bg-white/10">
                           <span className="text-xs font-bold text-white/60">{r.projectTitle}</span>
                           <span className="text-[10px] font-black uppercase text-[#FFB81C]">{r.status}</span>
                        </div>
                      ))}
                      {registrations.length === 0 && <p className="text-white/20 text-xs italic">No registrations yet.</p>}
                   </div>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Navigation Dock */}
      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl z-[100]">
         <div className="glass-dark p-3 rounded-[3rem] border border-white/10 shadow-2xl flex justify-between items-center relative backdrop-blur-3xl">
            <button onClick={() => setActiveTab('home')} className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all ${activeTab === 'home' ? 'text-[#FFB81C]' : 'text-white/30 hover:text-white/50'}`}>
               <Grid className="w-6 h-6" /><span className="text-[8px] font-black uppercase tracking-widest">Hub</span>
            </button>
            <button onClick={() => setActiveTab('events')} className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all ${activeTab === 'events' ? 'text-[#FFB81C]' : 'text-white/30 hover:text-white/50'}`}>
               <Calendar className="w-6 h-6" /><span className="text-[8px] font-black uppercase tracking-widest">Events</span>
            </button>
            <div className="relative -top-12 mx-4">
               <button onClick={() => setActiveTab('awards')} className={`w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-2xl border-4 border-[#050C1C] hover:scale-110 transition-all ${activeTab === 'awards' ? 'gold-gradient text-[#0B2559]' : 'glass text-white/40'}`}>
                  <Trophy className="w-8 h-8" />
               </button>
            </div>
            <button onClick={() => setActiveTab('teams')} className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all ${activeTab === 'teams' ? 'text-[#FFB81C]' : 'text-white/30 hover:text-white/50'}`}>
               <Users className="w-6 h-6" /><span className="text-[8px] font-black uppercase tracking-widest">Teams</span>
            </button>
            <button onClick={() => setActiveTab('profile')} className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all ${activeTab === 'profile' ? 'text-[#FFB81C]' : 'text-white/30 hover:text-white/50'}`}>
               <UserIcon className="w-6 h-6" /><span className="text-[8px] font-black uppercase tracking-widest">Me</span>
            </button>
         </div>
      </nav>

      {/* Registration Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 backdrop-blur-xl bg-[#050C1C]/60 animate-in fade-in duration-300">
           <div className="glass w-full max-w-2xl rounded-[3.5rem] border-white/10 border p-12 relative animate-in zoom-in-95 duration-300 shadow-2xl">
              <button onClick={() => setShowEventModal(null)} className="absolute top-8 right-8 p-3 glass rounded-full hover:bg-white/10 transition-colors"><X className="w-6 h-6 text-white" /></button>
              <h3 className="text-3xl font-black uppercase tracking-tighter text-white mb-10">Event Application</h3>
              <form onSubmit={submitRegistration} className="space-y-6">
                 <input 
                    type="text" required value={regForm.title} onChange={e => setRegForm({...regForm, title: e.target.value})}
                    placeholder="Project / Initiative Title"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm outline-none focus:border-[#FFB81C]/50 transition-all"
                 />
                 <textarea 
                    required rows={4} value={regForm.description} onChange={e => setRegForm({...regForm, description: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm outline-none focus:border-[#FFB81C]/50 transition-all resize-none"
                    placeholder="Brief description of your submission..."
                 />
                 <button type="submit" className="w-full gold-gradient py-6 rounded-3xl text-[#0B2559] font-black uppercase tracking-[0.3em] shadow-xl shadow-[#FFB81C]/20 hover:scale-[1.02] active:scale-95 transition-all">Submit Registration</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default NexusView;
