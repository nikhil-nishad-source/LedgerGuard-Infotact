import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const ImpersonateLogin = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const dataStr = searchParams.get('data');
    if (dataStr) {
      try {
        const data = JSON.parse(decodeURIComponent(dataStr));
        // sessionStorage use kar rahe hain taaki ye sirf is tab tak limited rahe
        sessionStorage.setItem('userInfo', JSON.stringify(data));
        navigate('/dashboard');
        // Force reload taaki naya tenant load ho jaye
        setTimeout(() => window.location.reload(), 100);
      } catch {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate]);

  return (
    <div className="flex h-screen items-center justify-center" style={{ background: 'var(--app-bg)' }}>
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-600 border-t-transparent"></div>
        <p className="theme-text font-bold">Logging in as Tenant...</p>
      </div>
    </div>
  );
};

export default ImpersonateLogin;