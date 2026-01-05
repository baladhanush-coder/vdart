
import React, { useState } from 'react';
import { User, UserRole } from '../types';
// Fixed missing ArrowRight import
import { Shield, Lock, UserCheck, ChevronRight, Briefcase, Users, ArrowRight } from 'lucide-react';
import { ALL_USERS } from '../constants';

interface LoginViewProps {
  onLogin: (user: User) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDirectory, setShowDirectory] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Sanitize inputs to prevent trailing space/casing issues from auto-fill
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    setTimeout(() => {
      // Robust matching: trim and lowercase the search target as well
      const user = ALL_USERS.find(u => u.email.toLowerCase().trim() === cleanEmail);
      
      if (user && cleanPassword === 'vdart2025') {
        onLogin(user);
      } else {
        setError('Security Clearance Denied: Invalid enterprise credentials.');
      }
      setLoading(false);
    }, 800);
  };

  const getDeptIcon = (dept: string) => {
    if (dept.includes('Sales')) return <Briefcase className="w-4 h-4" />;
    if (dept.includes('DevOps')) return <Lock className="w-4 h-4" />;
    return <Users className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#050C1C] relative overflow-hidden font-sans">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#0B2559]/20 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-[#FFB81C]/5 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="w-full max-w-4xl z-10 flex flex-col lg:flex-row gap-12 items-center">
        {/* Branding Side */}
        <div className="flex-1 text-center lg:text-left animate-in slide-in-from-left-10 duration-700">
          <div className="inline-flex items-center justify-center w-24 h-24 gold-gradient rounded-[2rem] mb-8 shadow-2xl shadow-[#FFB81C]/20">
            <Shield className="w-12 h-12 text-[#0B2559]" />
          </div>
          <h1 className="text-6xl font-black tracking-tighter text-white mb-4 leading-none">
            VDART <span className="text-[#FFB81C]">NEXUS</span>
          </h1>
          <p className="text-white/40 text-lg font-medium leading-relaxed mb-8 max-w-md">
            The next generation of enterprise employee experience. Secure, integrated, and future-forward.
          </p>
          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
             <div className="glass px-6 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#00C851] animate-pulse"></div>
                <span className="text-[10px] font-black uppercase text-white/60 tracking-widest">110 Active Nodes</span>
             </div>
             <div className="glass px-6 py-3 rounded-2xl flex items-center gap-3">
                <Lock className="w-4 h-4 text-[#FFB81C]" />
                <span className="text-[10px] font-black uppercase text-white/60 tracking-widest">AES-256 Vault</span>
             </div>
          </div>
        </div>

        {/* Login Side */}
        <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
          <div className="glass p-12 rounded-[3.5rem] border-white/10 border shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 gold-gradient opacity-50"></div>
            
            <h2 className="text-2xl font-black text-white mb-8 tracking-tight">Identity Access</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold text-center animate-shake">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Enterprise Email</label>
                <input 
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="name.dept@vdart.com"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:border-[#FFB81C]/50 transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Secure Password</label>
                <input 
                  type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:border-[#FFB81C]/50 transition-all outline-none"
                />
              </div>

              <button type="submit" disabled={loading} className="w-full gold-gradient py-5 rounded-2xl text-[#0B2559] font-black uppercase tracking-widest shadow-2xl shadow-[#FFB81C]/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                {loading ? 'Decrypting...' : (
                  <>Access Nexus <ArrowRight className="w-5 h-5" /></>
                )}
              </button>
            </form>

            <button 
              onClick={() => setShowDirectory(!showDirectory)}
              className="mt-8 w-full flex items-center justify-between px-6 py-4 rounded-2xl glass border-white/5 hover:border-white/20 transition-all"
            >
              <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Enterprise Directory</span>
              <ChevronRight className={`w-4 h-4 text-white/20 transition-transform ${showDirectory ? 'rotate-90' : ''}`} />
            </button>

            {showDirectory && (
              <div className="mt-4 grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {[
                  { r: 'Super Admin', e: 'super@vdart.com' },
                  { r: 'Sales Lead', e: 'manager.sales@vdart.com' },
                  { r: 'HR DevOps', e: 'hr.infrastructure&devops@vdart.com' },
                  { r: 'DBA Specialist', e: 'emp1.databaseadministration@vdart.com' },
                  { r: 'Product Specialist', e: 'emp1.products@vdart.com' }
                ].map(hint => (
                  <button 
                    key={hint.e}
                    type="button"
                    onClick={() => {
                      setEmail(hint.e);
                      setError('');
                    }}
                    className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all group"
                  >
                    <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">{hint.r}</span>
                    <span className="text-[9px] font-mono text-[#FFB81C] group-hover:text-white">{hint.e}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <p className="mt-8 text-center text-white/20 text-[9px] font-bold uppercase tracking-[0.4em]">
            &copy; 2025 VDart Global Strategic Solutions. Auth Layer v3.2
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
