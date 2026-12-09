import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLogin: React.FC = () => {
  const { loginDirect, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate('/admin', { replace: true });
  }, [isAuthenticated, isLoading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const ok = await loginDirect(email.trim(), password);
      if (ok) navigate('/admin', { replace: true });
      else setError('Login failed. Please try again.');
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
      <form onSubmit={submit} className="paper-card deckled-shadow rounded-lg p-8 w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Feather className="mx-auto text-burgundy" size={28} />
          <h1 className="font-display text-3xl font-bold text-burgundy">Author Studio</h1>
          <p className="text-sm text-charcoal/70 font-reading italic">Sign in to manage the shop, journal and letters.</p>
        </div>

        <label className="block text-sm space-y-1">
          <span className="text-charcoal/80">Email</span>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-brass/50 rounded-md px-3 py-2 bg-white/70 focus:outline-none focus:border-burgundy"
          />
        </label>
        <label className="block text-sm space-y-1">
          <span className="text-charcoal/80">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-brass/50 rounded-md px-3 py-2 bg-white/70 focus:outline-none focus:border-burgundy"
          />
        </label>

        {error && <p className="text-sm text-burgundy bg-burgundy-50 border border-burgundy-200 rounded-md px-3 py-2">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-burgundy text-ivory py-2.5 rounded-md font-medium hover:bg-burgundy-dark transition-colors disabled:opacity-60"
        >
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
        <Link to="/" className="block text-center text-sm text-charcoal/60 hover:text-burgundy">Back to the website</Link>
      </form>
    </div>
  );
};
