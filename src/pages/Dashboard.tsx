import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Profile, Project, Talk, TypeSpecimen } from '../types';
import {
  LogOut, Plus, Save, Trash2, Edit3, X, Image,
  Upload, ExternalLink, ChevronDown, User, FileText, Video, Palette
} from 'lucide-react';

type Tab = 'profile' | 'projects' | 'talks' | 'specimens';

export default function Dashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('profile');
  const [profile, setProfile] = useState<Profile>({} as Profile);
  const [projects, setProjects] = useState<Project[]>([]);
  const [talks, setTalks] = useState<Talk[]>([]);
  const [specimens, setSpecimens] = useState<TypeSpecimen[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const check = async () => {
      const ok = await api.check();
      if (!ok) navigate('/login');
    };
    check();
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [p, pr, t, s] = await Promise.all([
        api.getProfile(),
        api.getProjects(),
        api.getTalks(),
        api.getSpecimens()
      ]);
      setProfile(p);
      setProjects(pr);
      setTalks(t);
      setSpecimens(s);
    } catch { /* ignore */ }
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile(profile);
      setProfile(res);
      showMessage('Profile updated!');
    } catch (err) {
      showMessage('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadFile(file);
      const url = res.url;
      const updated = await api.updateProfile({ ...profile, avatar: url });
      setProfile(updated);
      showMessage('Photo uploaded!');
    } catch {
      showMessage('Upload failed');
    }
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      {/* Header */}
      <div className="border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xs tracking-[0.2em] uppercase text-mono-400 hover:text-paper transition-colors">
            &larr; View Portfolio
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-mono-400 hover:text-accent transition-colors"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <h1 className="text-4xl font-black tracking-tight">Dashboard</h1>
        <p className="text-mono-400 text-sm mt-2">Manage your portfolio content</p>
      </div>

      {/* Toast */}
      {message && (
        <div className="fixed top-6 right-6 z-50 bg-accent text-white px-6 py-3 rounded-sm text-sm shadow-2xl">
          {message}
        </div>
      )}

      {/* Tab bar */}
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex border-b border-white/10 gap-0">
          {([
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'projects', label: 'Projects', icon: Palette },
            { id: 'talks', label: 'Talks', icon: Video },
            { id: 'specimens', label: 'Specimens', icon: FileText },
          ] as { id: Tab; label: string; icon: React.ElementType }[]).map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 text-xs tracking-widest uppercase border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-mono-400 hover:text-paper'
              }`}
            >
              <t.icon size={14} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        {tab === 'profile' && (
          <form onSubmit={updateProfile} className="max-w-2xl space-y-8">
            {/* Avatar */}
            <div>
              <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-4">Profile Photo</label>
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-white/10 overflow-hidden flex items-center justify-center border border-white/20">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={30} className="text-mono-400" />
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-xs tracking-widest uppercase text-accent hover:text-accent-light transition-colors"
                  >
                    <Upload size={14} />
                    Upload Photo
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Name" value={profile.name || ''} onChange={v => setProfile({ ...profile, name: v })} />
              <Field label="Title" value={profile.title || ''} onChange={v => setProfile({ ...profile, title: v })} />
            </div>
            <Field label="Short Bio" value={profile.bio || ''} onChange={v => setProfile({ ...profile, bio: v })} multiline />
            <Field label="Long Bio" value={profile.longBio || ''} onChange={v => setProfile({ ...profile, longBio: v })} multiline rows={4} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Email" value={profile.email || ''} onChange={v => setProfile({ ...profile, email: v })} />
              <Field label="Location" value={profile.location || ''} onChange={v => setProfile({ ...profile, location: v })} />
            </div>
            <div className="border-t border-white/10 pt-6">
              <p className="text-xs tracking-[0.15em] uppercase text-mono-400 mb-4">Social Links</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Instagram URL" value={profile.social?.instagram || ''} onChange={v => setProfile({ ...profile, social: { ...profile.social, instagram: v } })} />
                <Field label="Dribbble URL" value={profile.social?.dribbble || ''} onChange={v => setProfile({ ...profile, social: { ...profile.social, dribbble: v } })} />
                <Field label="Behance URL" value={profile.social?.behance || ''} onChange={v => setProfile({ ...profile, social: { ...profile.social, behance: v } })} />
                <Field label="LinkedIn URL" value={profile.social?.linkedin || ''} onChange={v => setProfile({ ...profile, social: { ...profile.social, linkedin: v } })} />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-3 bg-accent text-white px-8 py-3 rounded-sm text-sm tracking-widest uppercase font-medium hover:bg-accent-light transition-colors disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}

        {tab === 'projects' && (
          <ProjectsManager
            projects={projects}
            onRefresh={loadData}
            onMessage={showMessage}
          />
        )}

        {tab === 'talks' && (
          <TalksManager
            talks={talks}
            onRefresh={loadData}
            onMessage={showMessage}
          />
        )}

        {tab === 'specimens' && (
          <SpecimensManager
            specimens={specimens}
            onRefresh={loadData}
            onMessage={showMessage}
          />
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, multiline, rows = 3 }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
}) {
  const cls = "w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-sm outline-none focus:border-accent transition-colors";
  if (multiline) {
    return (
      <div>
        <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">{label}</label>
        <textarea className={cls} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
      </div>
    );
  }
  return (
    <div>
      <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">{label}</label>
      <input className={cls} type="text" value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function ProjectsManager({ projects, onRefresh, onMessage }: {
  projects: Project[];
  onRefresh: () => void;
  onMessage: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [showForm, setShowForm] = useState(false);

  const defaultProject: Partial<Project> = {
    title: '',
    category: '',
    description: '',
    fullDescription: '',
    year: '',
    role: '',
    images: [],
    thumbnail: null,
    color: '#d9381e',
    featured: false,
  };

  const handleSave = async () => {
    if (!editing) return;
    try {
      if (editing.id) {
        await api.updateProject(editing.id, editing);
        onMessage('Project updated!');
      } else {
        await api.createProject(editing);
        onMessage('Project created!');
      }
      setShowForm(false);
      setEditing(null);
      onRefresh();
    } catch {
      onMessage('Error saving project');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this project?')) return;
    try {
      await api.deleteProject(id);
      onMessage('Project deleted');
      onRefresh();
    } catch {
      onMessage('Error deleting project');
    }
  };

  const handleImagesUpload = async (files: FileList | null) => {
    if (!files || !editing) return;
    try {
      const res = await api.uploadMultiple(Array.from(files));
      setEditing({ ...editing, images: [...(editing.images || []), ...res.urls] });
    } catch {
      onMessage('Upload failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p className="text-sm text-mono-400">{projects.length} projects</p>
        <button
          onClick={() => { setEditing(defaultProject); setShowForm(true); }}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors"
        >
          <Plus size={14} />
          Add Project
        </button>
      </div>

      {/* Form Modal */}
      {showForm && editing && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center pt-20 pb-20 px-6 overflow-y-auto">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-sm w-full max-w-2xl p-8 relative">
            <button
              onClick={() => { setShowForm(false); setEditing(null); }}
              className="absolute top-4 right-4 text-mono-400 hover:text-paper"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold mb-6">{editing.id ? 'Edit Project' : 'New Project'}</h3>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Title" value={editing.title || ''} onChange={v => setEditing({ ...editing, title: v })} />
                <Field label="Category" value={editing.category || ''} onChange={v => setEditing({ ...editing, category: v })} />
              </div>
              <Field label="Short Description" value={editing.description || ''} onChange={v => setEditing({ ...editing, description: v })} multiline rows={2} />
              <Field label="Full Description" value={editing.fullDescription || ''} onChange={v => setEditing({ ...editing, fullDescription: v })} multiline rows={4} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Year" value={editing.year || ''} onChange={v => setEditing({ ...editing, year: v })} />
                <Field label="Role" value={editing.role || ''} onChange={v => setEditing({ ...editing, role: v })} />
              </div>
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Accent Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={editing.color || '#d9381e'}
                    onChange={e => setEditing({ ...editing, color: e.target.value })}
                    className="w-10 h-10 border-0 cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-mono-400">{editing.color}</span>
                </div>
              </div>
              {/* Images */}
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Images</label>
                <div className="flex gap-3 flex-wrap mb-3">
                  {editing.images?.map((img, i) => (
                    <div key={i} className="relative w-20 h-20 bg-white/10 rounded-sm overflow-hidden group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => setEditing({ ...editing, images: editing.images?.filter((_, j) => j !== i) })}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-accent cursor-pointer hover:text-accent-light transition-colors">
                  <Upload size={14} />
                  Upload Images
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={e => handleImagesUpload(e.target.files)}
                  />
                </label>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-accent text-white px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors"
              >
                <Save size={14} />
                {editing.id ? 'Update' : 'Create'}
              </button>
              <button
                onClick={() => { setShowForm(false); setEditing(null); }}
                className="text-xs tracking-widest uppercase text-mono-400 hover:text-paper transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Projects List */}
      <div className="space-y-3">
        {projects.map(p => (
          <div key={p.id} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-sm px-5 py-4 group">
            <div className="w-10 h-10 rounded-sm overflow-hidden flex-shrink-0" style={{ backgroundColor: p.color }}>
              {p.thumbnail && <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />}
              {!p.thumbnail && <div className="w-full h-full flex items-center justify-center text-[10px] font-black text-white/30">{p.title.charAt(0)}</div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{p.title}</p>
              <p className="text-xs text-mono-400 truncate">{p.category} &middot; {p.year}</p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => { setEditing(p); setShowForm(true); }}
                className="p-2 text-mono-400 hover:text-paper transition-colors"
              >
                <Edit3 size={14} />
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                className="p-2 text-mono-400 hover:text-accent transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-sm text-mono-600 py-10 text-center">No projects yet. Add your first one.</p>
        )}
      </div>
    </div>
  );
}

function TalksManager({ talks, onRefresh, onMessage }: {
  talks: Talk[];
  onRefresh: () => void;
  onMessage: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Talk> | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleSave = async () => {
    if (!editing) return;
    try {
      if (editing.id) {
        await api.updateTalk(editing.id, editing);
        onMessage('Talk updated!');
      } else {
        await api.createTalk(editing);
        onMessage('Talk created!');
      }
      setShowForm(false);
      setEditing(null);
      onRefresh();
    } catch {
      onMessage('Error saving talk');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this talk?')) return;
    try {
      await api.deleteTalk(id);
      onMessage('Talk deleted');
      onRefresh();
    } catch {
      onMessage('Error deleting talk');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p className="text-sm text-mono-400">{talks.length} talks</p>
        <button
          onClick={() => { setEditing({ title: '', event: '', videoUrl: '', date: '' }); setShowForm(true); }}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors"
        >
          <Plus size={14} />
          Add Talk
        </button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center pt-20 pb-20 px-6 overflow-y-auto">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-sm w-full max-w-lg p-8 relative">
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="absolute top-4 right-4 text-mono-400 hover:text-paper"><X size={18} /></button>
            <h3 className="text-lg font-bold mb-6">{editing.id ? 'Edit Talk' : 'New Talk'}</h3>
            <div className="space-y-5">
              <Field label="Title" value={editing.title || ''} onChange={v => setEditing({ ...editing, title: v })} />
              <Field label="Event" value={editing.event || ''} onChange={v => setEditing({ ...editing, event: v })} />
              <Field label="Video URL (YouTube embed)" value={editing.videoUrl || ''} onChange={v => setEditing({ ...editing, videoUrl: v })} />
              <Field label="Date" value={editing.date || ''} onChange={v => setEditing({ ...editing, date: v })} />
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={handleSave} className="flex items-center gap-2 bg-accent text-white px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors">
                <Save size={14} />{editing.id ? 'Update' : 'Create'}
              </button>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="text-xs tracking-widest uppercase text-mono-400 hover:text-paper transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {talks.map(t => (
          <div key={t.id} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-sm px-5 py-4 group">
            <Video size={18} className="text-mono-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{t.title}</p>
              <p className="text-xs text-mono-400">{t.event}</p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => { setEditing(t); setShowForm(true); }} className="p-2 text-mono-400 hover:text-paper"><Edit3 size={14} /></button>
              <button onClick={() => handleDelete(t.id)} className="p-2 text-mono-400 hover:text-accent"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {talks.length === 0 && <p className="text-sm text-mono-600 py-10 text-center">No talks yet.</p>}
      </div>
    </div>
  );
}

function SpecimensManager({ specimens, onRefresh, onMessage }: {
  specimens: TypeSpecimen[];
  onRefresh: () => void;
  onMessage: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<TypeSpecimen> | null>(null);
  const [showForm, setShowForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    if (!editing) return;
    try {
      if (editing.id) {
        await api.updateSpecimen(editing.id, editing);
        onMessage('Specimen updated!');
      } else {
        await api.createSpecimen(editing);
        onMessage('Specimen created!');
      }
      setShowForm(false);
      setEditing(null);
      onRefresh();
    } catch {
      onMessage('Error saving specimen');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this specimen?')) return;
    try {
      await api.deleteSpecimen(id);
      onMessage('Specimen deleted');
      onRefresh();
    } catch {
      onMessage('Error deleting specimen');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const res = await api.uploadFile(file);
      setEditing({ ...editing, imageUrl: res.url });
    } catch {
      onMessage('Upload failed');
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const res = await api.uploadFile(file);
      setEditing({ ...editing, pdfUrl: res.url });
    } catch {
      onMessage('Upload failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p className="text-sm text-mono-400">{specimens.length} specimens</p>
        <button
          onClick={() => { setEditing({ name: '', description: '' }); setShowForm(true); }}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors"
        >
          <Plus size={14} />
          Add Specimen
        </button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center pt-20 pb-20 px-6 overflow-y-auto">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-sm w-full max-w-lg p-8 relative">
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="absolute top-4 right-4 text-mono-400 hover:text-paper"><X size={18} /></button>
            <h3 className="text-lg font-bold mb-6">{editing.id ? 'Edit Specimen' : 'New Specimen'}</h3>
            <div className="space-y-5">
              <Field label="Name" value={editing.name || ''} onChange={v => setEditing({ ...editing, name: v })} />
              <Field label="Description" value={editing.description || ''} onChange={v => setEditing({ ...editing, description: v })} multiline rows={3} />
              
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Preview Image</label>
                <div className="flex items-center gap-4">
                  {editing.imageUrl && (
                    <div className="w-16 h-16 bg-white/10 rounded-sm overflow-hidden">
                      <img src={editing.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-xs tracking-widest uppercase text-accent hover:text-accent-light transition-colors"
                  >
                    <Upload size={14} />
                    {editing.imageUrl ? 'Change Image' : 'Upload Image'}
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </div>
              </div>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">PDF Specimen</label>
                <div className="flex items-center gap-4">
                  {editing.pdfUrl && (
                    <a href={editing.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-accent flex items-center gap-1">
                      <ExternalLink size={12} /> View PDF
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => pdfInputRef.current?.click()}
                    className="flex items-center gap-2 text-xs tracking-widest uppercase text-accent hover:text-accent-light transition-colors"
                  >
                    <Upload size={14} />
                    {editing.pdfUrl ? 'Change PDF' : 'Upload PDF'}
                  </button>
                  <input ref={pdfInputRef} type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} />
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={handleSave} className="flex items-center gap-2 bg-accent text-white px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase font-medium hover:bg-accent-light transition-colors">
                <Save size={14} />{editing.id ? 'Update' : 'Create'}
              </button>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="text-xs tracking-widest uppercase text-mono-400 hover:text-paper transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {specimens.map(s => (
          <div key={s.id} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-sm px-5 py-4 group">
            <FileText size={18} className="text-mono-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{s.name}</p>
              <p className="text-xs text-mono-400 truncate">{s.description}</p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => { setEditing(s); setShowForm(true); }} className="p-2 text-mono-400 hover:text-paper"><Edit3 size={14} /></button>
              <button onClick={() => handleDelete(s.id)} className="p-2 text-mono-400 hover:text-accent"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {specimens.length === 0 && <p className="text-sm text-mono-600 py-10 text-center">No specimens yet.</p>}
      </div>
    </div>
  );
}
