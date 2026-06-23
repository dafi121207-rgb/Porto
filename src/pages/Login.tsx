import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(username, password);
      localStorage.setItem('token', res.token);
      navigate('/login/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <a href="/" className="text-xs tracking-[0.2em] uppercase text-mono-400 hover:text-paper transition-colors">
            &larr; Back to Portfolio
          </a>
        </div>

        <h1 className="text-4xl font-black tracking-tight mb-2">Dashboard</h1>
        <p className="text-mono-400 text-sm mb-10">Sign in to manage your portfolio</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-transparent border border-white/20 rounded-sm px-4 py-3 text-sm outline-none focus:border-accent transition-colors"
              placeholder="admin"
              required
            />
          </div>
          <div>
            <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-transparent border border-white/20 rounded-sm px-4 py-3 text-sm outline-none focus:border-accent transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="text-accent text-xs">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-white rounded-sm py-3 text-sm tracking-widest uppercase font-medium hover:bg-accent-light transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-20 text-center">
          <p className="text-xs text-mono-600">
            Default credentials: <span className="font-mono text-mono-400">admin / admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
