import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import AuthPromo from '../components/AuthPromo';

const Register = () => {
  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const generatedTenantId = companyName.toLowerCase().replace(/\s+/g, '_');

    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        { name, email, password, tenantId: generatedTenantId },
        config
      );

      sessionStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/dashboard');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message || 'Something went wrong');
      } else {
        setError('Something went wrong');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell auth-compact">
        <div className="auth-left">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: '#eaf6ff', border: '1px solid #cfe8fa' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#0ea5e9" />
                <path d="M2 17l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M2 12l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold" style={{ color: '#0f172a' }}>LedgerGuard</p>
              <p className="text-[10px] font-semibold tracking-[0.2em]" style={{ color: '#0284c7' }}>
                ENTERPRISE BILLING
              </p>
            </div>
          </div>

          <div className="my-auto py-2">
            <h1 className="text-4xl font-extrabold tracking-tight" style={{ color: '#0f172a' }}>
              Create Account<span style={{ color: '#0ea5e9' }}>.</span>
            </h1>
            <p className="mt-2 max-w-xs text-xs" style={{ color: '#64748b' }}>
              Start your enterprise billing journey
            </p>

            {error && (
              <div className="mt-3 rounded-lg bg-red-50 p-2 text-center text-sm text-red-500">{error}</div>
            )}

            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div>
                <label className="auth-label">Company Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="auth-input"
                />
              </div>

              <div>
                <label className="auth-label">Admin Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="auth-input"
                />
              </div>

              <div>
                <label className="auth-label">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="auth-input"
                />
              </div>

              <div>
                <label className="auth-label">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="auth-input"
                />
              </div>

              <button type="submit" className="auth-btn mt-1">
                Create Account
              </button>
            </form>

            <div className="mt-3 text-center text-sm">
              <span style={{ color: '#64748b' }}>Already have an account? </span>
              <Link to="/login" className="font-semibold" style={{ color: '#0284c7' }}>Sign In</Link>
            </div>
          </div>

          <div
            className="flex items-center justify-between pt-4 text-xs"
            style={{ borderTop: '1px solid #eef2f7', color: '#64748b' }}
          >
            <span>© 2026 LedgerGuard</span>
            <span style={{ color: '#0369a1' }}>Enterprise Billing Engine</span>
          </div>
        </div>

        <AuthPromo />
      </div>
    </div>
  );
};

export default Register;