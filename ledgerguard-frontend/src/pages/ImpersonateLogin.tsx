import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const ImpersonateLogin = () => {
  const navigate = useNavigate();
  // Ye ref ensure karega ki logic sirf ek baar chale (Strict Mode fix)
  const isProcessed = useRef(false);

  useEffect(() => {
    if (isProcessed.current) return;
    isProcessed.current = true;

    const dataStr = localStorage.getItem('tempImpersonate');

    if (dataStr) {
      try {
        const data = JSON.parse(dataStr);
        
        if (!data.token) {
          localStorage.removeItem('tempImpersonate');
          navigate('/login');
          return;
        }

        // SessionStorage me user info daalo
        sessionStorage.setItem('userInfo', JSON.stringify(data));
        
        // Temp data delete karo
        localStorage.removeItem('tempImpersonate');

        // Hard Reload use karo taaki naya session puri tarah se apply ho jaye
        window.location.href = '/dashboard'; 
        
      } catch (error) {
        console.error('Impersonation parse error:', error);
        localStorage.removeItem('tempImpersonate');
        navigate('/login');
      }
    } else {
      // Agar data nahi mila toh login bhej do
      navigate('/login');
    }
  }, [navigate]);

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