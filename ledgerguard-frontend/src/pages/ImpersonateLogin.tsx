import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserInfo } from '../types/billing';

const ImpersonateLogin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const dataStr = sessionStorage.getItem('tempImpersonate');
    
    if (dataStr) {
      try {
        // Data ko parse karo aur proper type assign karo
        const data = JSON.parse(dataStr) as UserInfo;
        
        // Validation check: Agar token nahi hai toh error throw karo
        if (!data.token) {
          throw new Error('Invalid impersonation data: Missing token');
        }

        // Session mein login data save karo
        sessionStorage.setItem('userInfo', JSON.stringify(data));
        
        // Temporary data ko clear karo
        sessionStorage.removeItem('tempImpersonate'); 
        
        // Dashboard par redirect karo
        navigate('/dashboard');
        
        // Page reload taaki naya tenant context load ho jaye
        setTimeout(() => window.location.reload(), 100);
      } catch (error: unknown) {
        // Strict error logging
        console.error('Impersonation failed:', error);
        navigate('/login');
      }
    } else {
      // Agar direct URL se koi aaya hai bina data ke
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