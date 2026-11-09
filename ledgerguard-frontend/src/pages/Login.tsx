import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const config = {
        headers: { 'Content-Type': 'application/json' },
      };

      const { data } = await axios.post(
        'http://localhost:5000/api/auth/login',
        { email, password },
        config
      );

      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8"
      style={{
        background: 'linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 40%, #e3eeff 100%)',
        backgroundImage: `
          linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 40%, #e3eeff 100%),
          radial-gradient(circle, #c7d8fa 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 28px 28px',
      }}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,131,220,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,131,220,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      <div
        className="relative w-full max-w-sm sm:max-w-md bg-white rounded-2xl shadow-2xl px-6 py-10 sm:px-10 sm:py-12"
        style={{ boxShadow: '0 20px 60px rgba(66, 103, 212, 0.18), 0 4px 24px rgba(66, 103, 212, 0.10)' }}
      >
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-md"
            style={{ background: 'linear-gradient(135deg, #4267d4 0%, #6a8ef0 100%)' }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" opacity="0.9" />
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: '#1a2340' }}>
            LedgerGuard
          </h1>
          <p className="text-sm mt-1" style={{ color: '#7a8baa' }}>
            Enterprise Billing Engine
          </p>
        </div>

        <div className="mb-7">
          <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, #c8d5f5, transparent)' }} />
        </div>

        {error && <div className="text-red-500 text-sm text-center mb-4">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: '#374263' }}>
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@company.com"
              className="w-full px-4 py-2.5 rounded-xl border outline-none transition-all text-sm"
              style={{ border: '1.5px solid #d6e0f5', color: '#1a2340', background: '#f7f9ff' }}
              onFocus={(e) => {
                e.target.style.border = '1.5px solid #4267d4';
                e.target.style.boxShadow = '0 0 0 3px rgba(66,103,212,0.12)';
                e.target.style.background = '#fff';
              }}
              onBlur={(e) => {
                e.target.style.border = '1.5px solid #d6e0f5';
                e.target.style.boxShadow = 'none';
                e.target.style.background = '#f7f9ff';
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: '#374263' }}>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border outline-none transition-all text-sm"
              style={{ border: '1.5px solid #d6e0f5', color: '#1a2340', background: '#f7f9ff' }}
              onFocus={(e) => {
                e.target.style.border = '1.5px solid #4267d4';
                e.target.style.boxShadow = '0 0 0 3px rgba(66,103,212,0.12)';
                e.target.style.background = '#fff';
              }}
              onBlur={(e) => {
                e.target.style.border = '1.5px solid #d6e0f5';
                e.target.style.boxShadow = 'none';
                e.target.style.background = '#f7f9ff';
              }}
            />
          </div>

          <button
            type="submit"
            className="w-full font-semibold py-3 rounded-xl text-white text-sm tracking-wide transition-all duration-200 mt-2"
            style={{
              background: 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 100%)',
              boxShadow: '0 4px 16px rgba(59,95,226,0.35)',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.background = 'linear-gradient(135deg, #2d4fcf 0%, #4a6de8 100%)';
              (e.target as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(59,95,226,0.45)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.background = 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 100%)';
              (e.target as HTMLButtonElement).style.boxShadow = '0 4px 16px rgba(59,95,226,0.35)';
            }}
          >
            Sign In Securely
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span style={{ color: '#7a8baa' }}>Don't have an account? </span>
          <Link to="/register" className="font-semibold" style={{ color: '#3b5fe2' }}>Sign Up</Link>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="11" width="18" height="11" rx="2" stroke="#7a8baa" strokeWidth="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" stroke="#7a8baa" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-xs" style={{ color: '#9aaac5' }}>
            Secured with RSA-256 Encryption
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;