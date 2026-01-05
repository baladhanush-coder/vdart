
import React, { useState, useEffect } from 'react';
import { User, UserRole, Registration } from '../types';
import { backend } from '../backend';
import { ALL_USERS } from '../constants';
import { 
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  LogOut, Users, Award, Calendar, Zap, TrendingUp, ShieldAlert, 
  Globe, Download, Search, CheckCircle, XCircle, Clock, FileText, 
  Database, Activity, Settings, LayoutGrid, Fingerprint, MapPin
} from 'lucide-react';

interface AdminViewProps {
  user: User;
  onLogout: () => void;
}

const VOTE_DATA = [
  { name: 'Sales', count: 480 }, 
  { name: 'Products', count: 950 }, 
  { name: 'Marketing', count: 620 },
  { name: 'DevOps', count: 1240 }, 
  { name: 'DBA', count: 540 }
];

const AdminView: React.FC<AdminViewProps> = ({ user, onLogout }) => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'applications' | 'audit' | 'reports' | 'settings'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const r = await backend.getRegistrations();
    const s = await backend.getAdminStats();
    setRegistrations(r);
    setStats(s);
  };

  const handleExport = async (type: string) => {
    if (user.role !== UserRole.SUPER_ADMIN) {
      alert("Nexus Security Policy: CSV Export restricted to SUPER_ADMIN role only.");
      return;
    }
    const data = await backend.exportMasterData();
    const headers = ["ID", "Project Title", "User", "Email", "Department", "Status", "Timestamp"];
    const csvContent = [
      headers.join(','),
      ...data.registrations.map((r: Registration) => `"${r.id}","${r.projectTitle}","${r.userName}","${r.email}","${r.department}","${r.status}","${r.timestamp}"`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VDart_Nexus_MasterData_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  const updateStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    await backend.updateRegistrationStatus(id, status);
    await fetchData();
  };

  const filteredRegs = registrations.filter(r => 
    r.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = ALL_USERS.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050C1C] flex text-white font-sans">
      {/* SIDEBAR */}
      <aside className="w-24 lg:w-72 glass-dark border-r border-white/5 flex flex-col backdrop-blur-3xl sticky top-0 h-screen">
        <div className="p-8 flex items-center gap-4">
           <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-[#FFB81C]/20 shrink-0">
              <ShieldAlert className="w-7 h-7 text-[#0B2559]" />
           </div>
           <div className="hidden lg:block">
              <h1 className="text-xl font-black text-white tracking-tighter">VDART <span className="text-[#FFB81C]">PANEL</span></h1>
              <p className="text-[9px] text-white/30 uppercase font-black tracking-widest">Enterprise Controller</p>
           </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-8 overflow-y-auto custom-scrollbar">
           {[
             { id: 'dashboard', l: 'Global Command', i: LayoutGrid, roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.HR_MANAGER] },
             { id: 'applications', l: 'Registration Queue', i: FileText, roles: [UserRole.ADMIN, UserRole.HR_MANAGER, UserRole.SUPER_ADMIN] },
             { id: 'audit', l: 'Identity Audit', i: Fingerprint, roles: [UserRole.SUPER_ADMIN] },
             { id: 'reports', l: 'Export Engine', i: Database, roles: [UserRole.SUPER_ADMIN] },
             { id: 'settings', l: 'System Config', i: Settings, roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
           ].filter(item => item.roles.includes(user.role)).map(item => (
             <button 
               key={item.id} onClick={() => setActiveTab(item.id as any)}
               className={`w-full flex items-center gap-4 p-5 rounded-2xl transition-all ${activeTab === item.id ? 'glass border-[#FFB81C]/20 bg-[#FFB81C]/5 text-[#FFB81C]' : 'text-white/30 hover:bg-white/5'}`}
             >
                <item.i className="w-6 h-6 shrink-0" />
                <span className="hidden lg:block font-bold text-sm tracking-tight">{item.l}</span>
             </button>
           ))}
        </nav>

        <div className="p-6">
           <button onClick={onLogout} className="w-full flex items-center gap-4 p-5 rounded-2xl glass hover:bg-red-500/10 hover:border-red-500/30 transition-all text-white/30 hover:text-red-400">
              <LogOut className="w-6 h-6 shrink-0" />
              <span className="hidden lg:block font-bold text-sm">Seal Console</span>
           </button>
        </div>
      </aside>

      {/* MAIN PANEL */}
      <main className="flex-1 overflow-y-auto">
        <header className="px-12 py-10 flex flex-col md:flex-row justify-between items-center bg-[#050C1C]/60 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5">
           <div>
              <h2 className="text-4xl font-black uppercase tracking-tighter">
                {activeTab === 'dashboard' ? 'Neural Pulse' : activeTab.toUpperCase()}
              </h2>
              <p className="text-[#00D2FF] text-[10px] font-black tracking-[0.3em] mt-1 uppercase">Relational Identity Fabric Active</p>
           </div>
           
           <div className="flex gap-4">
              {user.role === UserRole.SUPER_ADMIN && (
                <button onClick={() => handleExport('master')} className="glass flex items-center gap-3 px-8 py-4 rounded-2xl text-[10px] font-black text-[#FFB81C] border-[#FFB81C]/20 uppercase tracking-widest hover:bg-[#FFB81C]/5 transition-all">
                   <Download className="w-5 h-5" /> Export Ledger
                </button>
              )}
           </div>
        </header>

        <div className="p-12 space-y-12">
           {activeTab === 'dashboard' && (
             <>
               <div className="grid grid-cols-1 md:grid-cols-4 gap-8 animate-in fade-in duration-700">
                  {[
                    { l: 'Total Nodes', v: '110+', i: Users, c: '#00D2FF' },
                    { l: 'Dept Units', v: '5', i: Globe, c: '#FFB81C' },
                    { l: 'Vote Quota', v: '4,850', i: Award, c: '#00C851' },
                    { l: 'Nexus Health', v: 'OPTIMAL', i: Activity, c: '#ff4444' }
                  ].map((stat, i) => (
                    <div key={i} className="glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden shadow-xl">
                       <h3 className="text-white/30 text-[9px] font-black uppercase tracking-widest mb-1">{stat.l}</h3>
                       <p className="text-4xl font-black text-white">{stat.v}</p>
                       <stat.i className="absolute bottom-6 right-6 w-10 h-10 opacity-10" style={{ color: stat.c }} />
                    </div>
                  ))}
               </div>

               <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                  <div className="glass p-12 rounded-[3.5rem] border-white/5 shadow-2xl">
                     <div className="flex items-center justify-between mb-12">
                        <h3 className="text-xl font-black uppercase text-white tracking-tight">Voter Engagement by Dept</h3>
                        <div className="px-3 py-1 bg-[#FFB81C]/10 rounded-full border border-[#FFB81C]/20">
                           <span className="text-[9px] font-black text-[#FFB81C] uppercase tracking-widest">Real-Time</span>
                        </div>
                     </div>
                     <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={VOTE_DATA}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} fontWeight="900" />
                              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                              <Tooltip cursor={{fill: 'rgba(255,255,255,0.02)'}} contentStyle={{ backgroundColor: '#050C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '20px' }} />
                              <Bar dataKey="count" radius={[15, 15, 0, 0]}>
                                 {VOTE_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#FFB81C' : '#00D2FF'} />
                                 ))}
                              </Bar>
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </div>

                  <div className="glass p-12 rounded-[3.5rem] border-white/5 shadow-2xl flex flex-col items-center justify-center text-center">
                     <Fingerprint className="w-16 h-16 text-[#00D2FF] mb-8" />
                     <h3 className="text-2xl font-black uppercase text-white mb-4">Enterprise Directory Synced</h3>
                     <p className="text-white/40 text-sm max-w-sm mb-10 leading-relaxed font-medium">
                       Monitoring all 110 employees, 5 Managers, and 5 HR units across the global VDart network.
                     </p>
                     <div className="flex gap-4">
                        <button onClick={() => setActiveTab('audit')} className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Audit All Users</button>
                     </div>
                  </div>
               </div>
             </>
           )}

           {activeTab === 'applications' && (
             <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4">
                <div className="p-10 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 bg-white/5">
                   <div className="relative w-full md:w-96">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                      <input 
                         type="text" placeholder="Filter applications..." 
                         className="w-full bg-black/40 border border-white/10 rounded-[1.5rem] py-4 pl-16 pr-6 text-sm outline-none text-white focus:border-[#FFB81C]/50 transition-all"
                         value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                      />
                   </div>
                   <p className="text-[10px] font-black uppercase text-white/30 tracking-[0.2em]">{filteredRegs.length} Active Records</p>
                </div>
                
                <table className="w-full text-left">
                   <thead>
                      <tr className="bg-black/20 text-[10px] font-black uppercase tracking-widest text-white/40 border-b border-white/5">
                         <th className="px-10 py-6">Member</th>
                         <th className="px-10 py-6">Dept</th>
                         <th className="px-10 py-6">Initiative</th>
                         <th className="px-10 py-6">Status</th>
                         <th className="px-10 py-6 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                      {filteredRegs.map(reg => (
                        <tr key={reg.id} className="hover:bg-white/5 transition-all group border-b border-white/5 last:border-0">
                           <td className="px-10 py-8">
                              <div className="flex flex-col">
                                 <span className="font-bold text-white text-sm tracking-tight">{reg.userName}</span>
                                 <span className="text-[10px] text-white/20 font-black tracking-tighter mt-0.5">{reg.email}</span>
                              </div>
                           </td>
                           <td className="px-10 py-8 text-xs font-black uppercase text-white/40 tracking-widest">{reg.department}</td>
                           <td className="px-10 py-8 text-xs font-bold text-white/80">{reg.projectTitle}</td>
                           <td className="px-10 py-8">
                              <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${reg.status === 'Approved' ? 'bg-[#00C851]/10 border-[#00C851]/20 text-[#00C851]' : reg.status === 'Rejected' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-[#FFB81C]/10 border-[#FFB81C]/20 text-[#FFB81C]'}`}>
                                 {reg.status}
                              </span>
                           </td>
                           <td className="px-10 py-8 text-right flex justify-end gap-3">
                              <button onClick={() => updateStatus(reg.id, 'Approved')} className="p-3 glass text-[#00C851] rounded-2xl hover:bg-[#00C851] hover:text-white transition-all"><CheckCircle className="w-5 h-5" /></button>
                              <button onClick={() => updateStatus(reg.id, 'Rejected')} className="p-3 glass text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all"><XCircle className="w-5 h-5" /></button>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
           )}

           {activeTab === 'audit' && (
             <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4">
                <div className="p-10 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 bg-white/5">
                   <div className="relative w-full md:w-96">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                      <input 
                         type="text" placeholder="Audit by name, email or department..." 
                         className="w-full bg-black/40 border border-white/10 rounded-[1.5rem] py-4 pl-16 pr-6 text-sm outline-none text-white focus:border-[#FFB81C]/50 transition-all"
                         value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                      />
                   </div>
                   <div className="flex gap-4">
                      <div className="px-4 py-2 glass rounded-xl border-white/10 flex items-center gap-2">
                         <span className="text-[10px] font-black text-[#FFB81C]">{ALL_USERS.length}</span>
                         <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Total Identities</span>
                      </div>
                   </div>
                </div>

                <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                   <table className="w-full text-left">
                      <thead>
                         <tr className="bg-black/20 text-[10px] font-black uppercase tracking-widest text-white/40 border-b border-white/5 sticky top-0 backdrop-blur-md">
                            <th className="px-10 py-6">Enterprise Member</th>
                            <th className="px-10 py-6">Department</th>
                            <th className="px-10 py-6">Clearance Level</th>
                            <th className="px-10 py-6">Geo-Location</th>
                            <th className="px-10 py-6">Tenure</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                         {filteredUsers.map(u => (
                           <tr key={u.id} className="hover:bg-white/5 transition-all border-b border-white/5 last:border-0">
                              <td className="px-10 py-6 flex items-center gap-4">
                                 <img src={u.avatar} className="w-10 h-10 rounded-xl grayscale group-hover:grayscale-0 transition-all" alt={u.name} />
                                 <div className="flex flex-col">
                                    <span className="font-bold text-white text-sm">{u.name}</span>
                                    <span className="text-[10px] text-white/20 font-mono">{u.email}</span>
                                 </div>
                              </td>
                              <td className="px-10 py-6 text-xs font-black uppercase text-white/40 tracking-widest">{u.department}</td>
                              <td className="px-10 py-6">
                                 <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${u.role === UserRole.SUPER_ADMIN ? 'bg-red-500/10 border-red-500/20 text-red-400' : u.role === UserRole.HR_MANAGER ? 'bg-[#FFB81C]/10 border-[#FFB81C]/20 text-[#FFB81C]' : 'bg-white/5 border-white/10 text-white/40'}`}>
                                    {u.role}
                                 </span>
                              </td>
                              <td className="px-10 py-6">
                                 <div className="flex items-center gap-2 text-white/40 text-[10px]">
                                    <MapPin className="w-3 h-3" />
                                    {u.location}
                                 </div>
                              </td>
                              <td className="px-10 py-6 text-xs font-bold text-white/60">{u.tenureMonths}m</td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}

           {activeTab === 'reports' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-in fade-in duration-500">
                <div className="glass p-16 rounded-[4rem] text-center flex flex-col items-center shadow-2xl border-white/5 group hover:border-[#FFB81C]/20 transition-all">
                   <div className="w-24 h-24 bg-[#FFB81C]/5 rounded-[2.5rem] flex items-center justify-center mb-8 border border-[#FFB81C]/10 group-hover:scale-110 transition-transform">
                      <FileText className="w-12 h-12 text-[#FFB81C]" />
                   </div>
                   <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Enterprise Ledger</h3>
                   <p className="text-white/40 text-sm mb-10 max-w-xs font-medium leading-relaxed">Download complete registration and participation history for all 110+ nodes.</p>
                   <button onClick={() => handleExport('master')} className="w-full py-6 rounded-3xl gold-gradient text-[#0B2559] font-black uppercase tracking-[0.3em] shadow-2xl hover:scale-105 active:scale-95 transition-all">Generate .CSV Audit</button>
                </div>

                <div className="glass p-16 rounded-[4rem] text-center flex flex-col items-center shadow-2xl border-white/5 opacity-50 grayscale">
                   <div className="w-24 h-24 bg-[#00D2FF]/5 rounded-[2.5rem] flex items-center justify-center mb-8 border border-[#00D2FF]/10">
                      <TrendingUp className="w-12 h-12 text-[#00D2FF]" />
                   </div>
                   <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Vote Deep-Dive</h3>
                   <p className="text-white/40 text-sm mb-10 max-w-xs font-medium">Relational database dump of individual votes mapped to department performance.</p>
                   <button disabled className="w-full py-6 rounded-3xl glass text-white/20 font-black uppercase tracking-[0.3em] cursor-not-allowed">Admin Restricted</button>
                </div>
             </div>
           )}
        </div>
      </main>
    </div>
  );
};

export default AdminView;
