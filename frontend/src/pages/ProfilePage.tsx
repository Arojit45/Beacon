import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import {
  Mail, Phone, MapPin, Trophy, Flame, Terminal, Zap, Code2,
  Award, Target, Pencil, X, Loader2, AlertCircle, CalendarCheck, Upload,
} from 'lucide-react';
import { fetchProfileInfo, updateProfileInfo } from '@/features/problems/api/profileApi';
import type { ProfileInfo, TopSkillDto, ProfileUpdateDto } from '@/features/problems/api/profileApi';
import { getFriendlyErrorMessage } from '@/utils/errorUtils';


// --- SVG icons -----------------------------------------------------------
function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}
function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

// --- Helpers -------------------------------------------------------------
function getActivityColor(level: number) {
  switch (level) {
    case 1: return 'bg-indigo-900/40 border-indigo-500/20';
    case 2: return 'bg-indigo-600/60 border-indigo-400/40';
    case 3: return 'bg-purple-500 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]';
    case 4: return 'bg-amber-400 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.8)] z-10';
    default: return 'bg-[#141414] border-[#1f1f1f]';
  }
}

interface ActivityCell { level: number; count: number; date: string; }

function buildActivityGrid(subs: { submission_Date: string; total_Submission: number }[]): ActivityCell[] {
  const map = new Map<string, number>();
  for (const s of subs) map.set(s.submission_Date.slice(0, 10), s.total_Submission);
  const grid: ActivityCell[] = [];
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 363);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    const c = map.get(key) ?? 0;
    const level = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : c <= 6 ? 3 : 4;
    grid.push({ level, count: c, date: key });
  }
  return grid;
}

const SKILL_COLORS = ['bg-indigo-500', 'bg-purple-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'];

function padSkills(skills: TopSkillDto[]): TopSkillDto[] {
  const filled = [...skills].slice(0, 5);
  while (filled.length < 5) filled.push({ topic: '—', Solve_count: 0 });
  return filled;
}

// --- Donut chart ---------------------------------------------------------
function DonutChart({ easy, medium, hard }: { easy: number; medium: number; hard: number }) {
  const total = easy + medium + hard || 1;
  const R = 40; const C = 2 * Math.PI * R; const gap = 3 / C;
  const eF = easy / total; const mF = medium / total; const hF = hard / total;
  function seg(frac: number, start: number, color: string) {
    if (frac <= 0) return null;
    const eff = Math.max(0, frac - gap);
    return (
      <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${(eff * C).toFixed(2)} ${C.toFixed(2)}`}
        transform={`rotate(${(start * 360 - 90).toFixed(2)}, 50, 50)`} />
    );
  }
  return (
    <div className="relative w-32 h-32 flex-shrink-0">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#1a1a1a" strokeWidth="8" />
        {seg(eF, 0, '#22c55e')}{seg(mF, eF, '#eab308')}{seg(hF, eF + mF, '#ef4444')}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{easy + medium + hard}</span>
        <span className="text-[10px] text-[#666] uppercase tracking-wider">Solved</span>
      </div>
    </div>
  );
}

// --- Edit Modal ----------------------------------------------------------
interface EditModalProps {
  profile: ProfileInfo;
  onClose: () => void;
  onSaved: (p: ProfileInfo) => void;
}
function EditModal({ profile, onClose, onSaved }: EditModalProps) {
  const [form, setForm] = useState<ProfileUpdateDto>({
    displayName: profile.user_name,
    bio: profile.user_bio ?? '',
    address: profile.address ?? '',
    github: profile.git_link ?? '',
    linkedin: profile.linkedin_link ?? '',
    avatarUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof ProfileUpdateDto, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set('avatarUrl', reader.result as string);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setSaving(true); setErr(null);
    try {
      // Build payload — only include fields that have values
      const p: ProfileUpdateDto = {};
      if (form.displayName?.trim()) p.displayName = form.displayName.trim();
      if (form.bio?.trim())         p.bio         = form.bio.trim();
      if (form.address?.trim())     p.address     = form.address.trim();
      if (form.github?.trim())      p.github      = form.github.trim();
      if (form.linkedin?.trim())    p.linkedin    = form.linkedin.trim();
      // avatarUrl is already a Base64 data-URL from FileReader.readAsDataURL()
      if (form.avatarUrl?.trim())   p.avatarUrl   = form.avatarUrl.trim();

      // PUT /impro — response is void
      await updateProfileInfo(p);

      // Re-fetch the full profile so the page reflects the real server state
      const refreshed = await fetchProfileInfo();
      onSaved(refreshed);
      onClose();
    } catch (e) { setErr(e instanceof Error ? e.message : 'Save failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#111] border border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a2a]">
          <h2 className="text-base font-bold text-white">Edit Profile</h2>
          <button onClick={onClose} className="text-[#555] hover:text-white transition-colors cursor-pointer"><X size={18} /></button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          {/* Avatar */}
          <div>
            <label className="text-xs text-[#666] uppercase tracking-wider mb-1.5 block">Profile Photo</label>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] overflow-hidden flex-shrink-0">
                <img
                src={
                  form.avatarUrl
                    ? form.avatarUrl
                    : profile.avatarUrl
                    ? profile.avatarUrl
                    : `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.user_name}&backgroundColor=transparent`
                }
                alt="preview"
                className="w-full h-full object-cover scale-110"
              />
              </div>
              <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-xs text-[#aaa] hover:text-white hover:border-[#444] transition-colors cursor-pointer">
                <Upload size={13} /> Upload Image
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
            </div>
          </div>
          {/* Fields */}
          {[
            { key: 'displayName' as const, label: 'Display Name', placeholder: 'Your name', multiline: false },
            { key: 'address' as const, label: 'Address', placeholder: 'City, Country', multiline: false },
            { key: 'github' as const, label: 'GitHub URL', placeholder: 'https://github.com/username', multiline: false },
            { key: 'linkedin' as const, label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username', multiline: false },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-[#666] uppercase tracking-wider mb-1.5 block">{label}</label>
              <input value={(form[key] as string) ?? ''} onChange={e => set(key, e.target.value)}
                className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 transition-colors"
                placeholder={placeholder} />
            </div>
          ))}
          <div>
            <label className="text-xs text-[#666] uppercase tracking-wider mb-1.5 block">Bio</label>
            <textarea value={form.bio ?? ''} onChange={e => set('bio', e.target.value)} rows={3}
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 transition-colors resize-none"
              placeholder="Tell the world about yourself..." />
          </div>
          {err && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20">
              <AlertCircle size={13} /> {err}
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#2a2a2a]">
          <button onClick={onClose} disabled={saving} className="px-4 py-2 rounded-lg text-sm text-[#888] hover:text-white hover:bg-white/5 transition-colors cursor-pointer">Cancel</button>
          <button onClick={save} disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-black transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50">
            {saving && <Loader2 size={14} className="animate-spin" />} Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// 
export function ProfilePage() {
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchErr, setFetchErr] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    fetchProfileInfo()
      .then(setProfile)
      .catch(e => setFetchErr(e instanceof Error ? e.message : 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const activityGrid = useMemo(() => buildActivityGrid(profile?.submissions ?? []), [profile]);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; date: string; count: number } | null>(null);
  const skills = useMemo(() => padSkills(profile?.topSkills_Dto ?? []), [profile]);
  const totalSubs = useMemo(() => (profile?.submissions ?? []).reduce((a, s) => a + s.total_Submission, 0), [profile]);
  const maxSkill = useMemo(() => Math.max(...skills.map(s => s.Solve_count), 1), [skills]);
  const easy = profile?.easy_level_Q_solve ?? 0;
  const medium = profile?.medium_level_Q_solve ?? 0;
  const hard = profile?.hard_level_Q_solve ?? 0;

  if (loading) return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar /><div className="flex flex-col flex-1 min-w-0 overflow-hidden"><AppHeader showSearch={false} />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4"><Loader2 size={32} className="animate-spin text-amber-500" /><p className="text-sm text-[#555]">Loading profile...</p></div>
        </div>
      </div>
    </div>
  );

  if (fetchErr) return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar /><div className="flex flex-col flex-1 min-w-0 overflow-hidden"><AppHeader showSearch={false} />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-center px-6">
            <AlertCircle size={32} className="text-red-500" />
            <p className="text-sm font-semibold text-red-400">{getFriendlyErrorMessage(fetchErr).title}</p>
            <p className="text-xs text-[#555] max-w-xs">{getFriendlyErrorMessage(fetchErr).description}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader showSearch={false} />
        <main className="flex-1 min-w-0 overflow-y-auto px-6 py-8 md:px-10 hide-scrollbar">

          {/* -- Hero -- */}
          <div className="relative rounded-3xl overflow-hidden bg-[#0d0d0d] border border-[#1f1f1f] shadow-2xl mb-8">
            <div className="h-48 w-full bg-gradient-to-r from-[#1a0b2e] via-[#4a1d75] to-[#1a0b2e] relative overflow-hidden">
              <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')" }} />
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-500/20 to-transparent" />
            </div>
            <div className="px-8 pb-10 relative">
              <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 mb-8">
                {/* Avatar */}
                <div className="relative group flex-shrink-0">
                  <div className="w-32 h-32 rounded-3xl border-4 border-[#0d0d0d] bg-[#1a1a1a] overflow-hidden z-10 shadow-2xl rotate-3 transition-transform duration-300 group-hover:rotate-0">
                    <img
                      src={
                        profile?.avatarUrl
                          ? profile.avatarUrl
                          : `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.user_name ?? 'User'}&backgroundColor=transparent`
                      }
                      alt="avatar"
                      className="w-full h-full object-cover scale-110"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-amber-400 text-black text-xs font-bold px-2 py-1 rounded-lg z-20 shadow-[0_0_10px_rgba(251,191,36,0.5)] rotate-12">
                    #{profile?.user_rank ?? '—'}
                  </div>
                </div>

                {/* Name + rank */}
                <div className="flex-1 mb-2">
                  <h1 className="text-4xl font-extrabold text-white tracking-tight">{profile?.user_name ?? 'Developer'}</h1>
                  <p className="text-amber-400 flex items-center gap-2 mt-2 font-medium">
                    <Trophy size={16} /> Global Rank <span className="text-white font-bold">#{profile?.user_rank ?? '—'}</span>
                  </p>
                </div>

                {/* Social + Edit */}
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  {profile?.git_link ? (
                    <a href={profile.git_link} target="_blank" rel="noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center gap-2 transition-all hover:scale-105 cursor-pointer">
                      <GithubIcon /><span className="text-sm font-medium">GitHub</span>
                    </a>
                  ) : (
                    <span className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 text-[#3a3a3a] flex items-center gap-2 text-sm select-none cursor-default">
                      <GithubIcon /> GitHub
                    </span>
                  )}
                  {profile?.linkedin_link ? (
                    <a href={profile.linkedin_link} target="_blank" rel="noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 flex items-center gap-2 transition-all hover:scale-105 cursor-pointer">
                      <LinkedinIcon /><span className="text-sm font-medium">LinkedIn</span>
                    </a>
                  ) : (
                    <span className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 text-[#3a3a3a] flex items-center gap-2 text-sm select-none cursor-default">
                      <LinkedinIcon /> LinkedIn
                    </span>
                  )}
                  <button onClick={() => setEditOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 flex items-center gap-2 transition-all hover:scale-105 cursor-pointer text-sm font-medium">
                    <Pencil size={14} /> Edit Profile
                  </button>
                </div>
              </div>

              {/* Bio + contact */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h3 className="text-xs font-bold text-[#555] uppercase tracking-wider mb-3">About Me</h3>
                  <p className="text-[#aaa] text-sm leading-relaxed">{profile?.user_bio ?? 'No bio added yet. Click Edit Profile to add one.'}</p>
                  <div className="flex flex-wrap gap-3 mt-6">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
                      <Flame size={14} /> {profile?.total_activeDays ?? 0} Active Days
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                      <Terminal size={14} /> {totalSubs} Submissions
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold">
                      <Award size={14} /> {easy + medium + hard} Solved
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4 p-5 rounded-2xl bg-[#141414] border border-[#1f1f1f]">
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><Mail size={14} /></div>
                    <span className="truncate">{profile?.email ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><Phone size={14} /></div>
                    {profile?.ph_number ?? '—'}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><MapPin size={14} /></div>
                    {profile?.address ?? '—'}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#ddd]">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#888]"><CalendarCheck size={14} /></div>
                    <span><span className="text-amber-400 font-bold">{profile?.total_activeDays ?? 0}</span> active days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* -- Activity Map -- */}
          <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 mb-8 shadow-xl">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2"><Zap size={18} className="text-amber-400" /> Cosmic Activity Map</h2>
                <p className="text-xs text-[#666] mt-1">{totalSubs} submissions in the last year</p>
              </div>
              <div className="flex gap-2 items-center text-xs text-[#555]">
                Less
                <div className="w-3 h-3 rounded-sm bg-[#141414] border border-[#1f1f1f]" />
                <div className="w-3 h-3 rounded-sm bg-indigo-900/40 border border-indigo-500/20" />
                <div className="w-3 h-3 rounded-sm bg-indigo-600/60 border border-indigo-400/40" />
                <div className="w-3 h-3 rounded-sm bg-purple-500 border border-purple-400" />
                <div className="w-3 h-3 rounded-sm bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                More
              </div>
            </div>
            <div className="overflow-x-auto pb-4 hide-scrollbar relative activity-map-root">
              <div className="inline-flex gap-[3px]">
                {Array.from({ length: 52 }).map((_, col) => (
                  <div key={col} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }).map((_, row) => {
                      const cell = activityGrid[col * 7 + row] ?? { level: 0, count: 0, date: '' };
                      return (
                        <div
                          key={row}
                          className={`w-3 h-3 rounded-[3px] border transition-all duration-300 hover:scale-150 hover:z-20 cursor-crosshair ${getActivityColor(cell.level)}`}
                          onMouseEnter={cell.count > 0 ? (e) => {
                            const rect = (e.target as HTMLElement).getBoundingClientRect();
                            const parent = (e.target as HTMLElement).closest('.activity-map-root')?.getBoundingClientRect();
                            setTooltip({
                              x: rect.left - (parent?.left ?? 0) + rect.width / 2,
                              y: rect.top - (parent?.top ?? 0) - 8,
                              date: cell.date,
                              count: cell.count,
                            });
                          } : undefined}
                          onMouseLeave={cell.count > 0 ? () => setTooltip(null) : undefined}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Tooltip */}
              {tooltip && (
                <div
                  className="pointer-events-none absolute z-50 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap"
                  style={{
                    left: tooltip.x,
                    top: tooltip.y,
                    transform: 'translate(-50%, -100%)',
                    background: '#1a1a2e',
                    border: '1px solid #2a2a4a',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
                    color: '#e0e0e0',
                  }}
                >
                  <span className="text-amber-400 font-bold">{tooltip.count}</span>
                  <span className="text-[#888]"> submission{tooltip.count !== 1 ? 's' : ''} · </span>
                  <span className="text-[#aaa]">{new Date(tooltip.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              )}
            </div>
          </div>

          {/* -- Problem Stats + Top Skills -- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Problem Solving */}
            <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 shadow-xl">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6"><Target size={18} className="text-emerald-400" /> Problem Solving</h2>
              <div className="flex items-center gap-8">
                <DonutChart easy={easy} medium={medium} hard={hard} />
                <div className="flex-1 flex flex-col gap-4">
                  {[
                    { label: 'Easy',   val: easy,   color: 'bg-emerald-500', tc: 'text-emerald-400' },
                    { label: 'Medium', val: medium, color: 'bg-amber-500',   tc: 'text-amber-400' },
                    { label: 'Hard',   val: hard,   color: 'bg-red-500',     tc: 'text-red-400' },
                  ].map(d => (
                    <div key={d.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className={`${d.tc} font-medium`}>{d.label}</span>
                        <span className="text-white">{d.val}</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${d.color}`}
                          style={{ width: (easy + medium + hard) === 0 ? '0%' : `${Math.min(100, (d.val / (easy + medium + hard)) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top Skills */}
            <div className="rounded-3xl bg-[#0d0d0d] border border-[#1f1f1f] p-8 shadow-xl">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6"><Code2 size={18} className="text-purple-400" /> Top Skills</h2>
              <div className="flex flex-col gap-5">
                {skills.map((skill, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#ccc]">{skill.topic}</span>
                      <span className="text-[#888]">
                        {skill.Solve_count > 0 ? <><span className="text-white">{skill.Solve_count}</span> problems</> : '—'}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full relative overflow-hidden transition-all duration-700 ${SKILL_COLORS[i]}`}
                        style={{ width: skill.Solve_count > 0 ? `${(skill.Solve_count / maxSkill) * 100}%` : '0%' }}>
                        <div className="absolute inset-0 bg-white/20 w-1/2 -skew-x-12 translate-x-[-100%] animate-[shimmer_2s_infinite]" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {editOpen && profile && <EditModal profile={profile} onClose={() => setEditOpen(false)} onSaved={setProfile} />}

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes shimmer { 100% { transform: translateX(300%); } }
      `}</style>
    </div>
  );
}

