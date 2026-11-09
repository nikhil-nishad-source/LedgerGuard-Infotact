import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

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
        'http://localhost:5000/api/auth/register',
        { name, email, password, tenantId: generatedTenantId },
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
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: `linear-gradient(rgba(99,131,220,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,131,220,0.1) 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-md" style={{ background: 'linear-gradient(135deg, #4267d4 0%, #6a8ef0 100%)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" opacity="0.9"/>
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: '#1a2340' }}>Create Account</h1>
          <p className="text-sm mt-1" style={{ color: '#7a8baa' }}>Start your enterprise billing journey</p>
        </div>

        {error && <div className="text-red-500 text-sm text-center mb-4 bg-red-50 p-2 rounded-lg">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#374263' }}>Company Name</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Acme Corp"
              className="w-full px-4 py-2 rounded-xl border outline-none text-sm transition-all focus:ring-2 focus:ring-blue-500"
              style={{ border: '1.5px solid #d6e0f5', background: '#f7f9ff' }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#374263' }}>Admin Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full px-4 py-2 rounded-xl border outline-none text-sm transition-all focus:ring-2 focus:ring-blue-500"
              style={{ border: '1.5px solid #d6e0f5', background: '#f7f9ff' }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#374263' }}>Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@company.com"
              className="w-full px-4 py-2 rounded-xl border outline-none text-sm transition-all focus:ring-2 focus:ring-blue-500"
              style={{ border: '1.5px solid #d6e0f5', background: '#f7f9ff' }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: '#374263' }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 rounded-xl border outline-none text-sm transition-all focus:ring-2 focus:ring-blue-500"
              style={{ border: '1.5px solid #d6e0f5', background: '#f7f9ff' }}
            />
          </div>

          <button
            type="submit"
            className="w-full font-semibold py-3 rounded-xl text-white text-sm transition-all duration-200 mt-2 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 100%)', boxShadow: '0 4px 16px rgba(59,95,226,0.35)' }}
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span style={{ color: '#7a8baa' }}>Already have an account? </span>
          <Link to="/login" className="font-semibold" style={{ color: '#3b5fe2' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;