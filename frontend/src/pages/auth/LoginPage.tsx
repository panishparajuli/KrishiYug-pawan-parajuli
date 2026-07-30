import { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PATHS } from '@/routes/paths';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';

export const LoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(true);
  const [isGoogleConfigLoading, setIsGoogleConfigLoading] = useState(true);
  const [credentials, setCredentials] = useState({ identifier: '', password: '' });
  const selectedRole = location.state?.selectedRole || 'FARMER';
  const canRegister = selectedRole === 'FARMER';
  const normalizedRole = String(selectedRole).toLowerCase();
  const canUseGoogle = ['farmer', 'insurance_officer', 'insurance_company', 'insurance'].includes(normalizedRole);

  const getGoogleRole = () => {
    if (normalizedRole === 'farmer') return 'farmer';
    if (['insurance_officer', 'insurance_company', 'insurance'].includes(normalizedRole)) {
      return 'insurance_company';
    }
    return null;
  };

  const roleLabels: Record<string, string> = {
    FARMER: 'Farmer',
    WARD_OFFICER: 'Ward Officer',
    INSURANCE_OFFICER: 'Insurance Officer',
    ADMIN: 'Administrator',
    insurance_agent: 'Insurance Agent',
    ward_official: 'Ward Official',
    insurance_company: 'Insurance Company'
  };

  useEffect(() => {
    let active = true;

    const loadGoogleConfig = async () => {
      try {
        const response: any = await authAPI.getGoogleAuthConfig();
        if (!active) return;

        setIsGoogleConfigured(Boolean(response?.data?.data?.enabled));
      } catch {
        if (active) {
          setIsGoogleConfigured(false);
        }
      } finally {
        if (active) {
          setIsGoogleConfigLoading(false);
        }
      }
    };

    loadGoogleConfig();

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credentials.identifier || !credentials.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const loginData = { 
        phoneNumber: credentials.identifier.replace(/\D/g, ''),
        password: credentials.password 
      };

      const response: any = await authAPI.login(loginData);

      // Response structure: { data: { statusCode, success, message, data: { user, token, redirectTo } } }
      const responseData = response?.data;
      const token = responseData?.data?.token;
      const user = responseData?.data?.user;
      const redirectTo = responseData?.data?.redirectTo;

      if (responseData?.success && token && user) {
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        toast.success('Login successful!');
        
        // Route based on the backend's redirectTo or user role
        const path = redirectTo || PATHS.DASHBOARD[user?.role as keyof typeof PATHS.DASHBOARD] || '/dashboard';
        navigate(path);
      } else {
        toast.error(responseData?.message || 'Login failed');
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Login failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const role = getGoogleRole();

    if (!role) {
      toast.error('Google login is only available for farmer and insurance accounts.');
      return;
    }

    if (!isGoogleConfigured) {
      toast.error('Google login is not configured on the server.');
      return;
    }

    setIsGoogleLoading(true);
    try {
      const response: any = await authAPI.getGoogleAuthUrl(role);
      const authUrl = response?.data?.data?.authUrl;

      if (!authUrl) {
        throw new Error('Unable to start Google sign-in.');
      }

      window.location.href = authUrl;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Google sign-in failed. Please try again.';
      toast.error(message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-8 lg:p-12 justify-center bg-white">
      <div className="max-w-sm mx-auto w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full mb-4 border border-emerald-100">
             <ShieldCheck className="w-3 h-3" />
             <span className="text-[10px] font-bold uppercase tracking-widest">{roleLabels[selectedRole]} Access</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tighter mb-2 font-heading">Welcome Back</h1>
          <p className="text-slate-500 text-sm">Secure login to your agricultural dashboard.</p>
        </div>

        <form className="space-y-4" onSubmit={handleLogin}>
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-widest text-[10px]">Phone Number</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Phone Number (10 digits)" 
                value={credentials.identifier}
                onChange={(e) => {
                  setCredentials({...credentials, identifier: e.target.value.replace(/\D/g, '').slice(0, 10)});
                }}
                disabled={isLoading}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-widest text-[10px]">Security Key</label>
              <Link to={PATHS.AUTH.FORGOT_PASSWORD} className="text-[10px] font-bold text-emerald-600 hover:underline">Forgot?</Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                disabled={isLoading}
                className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm disabled:opacity-50"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 disabled:opacity-50"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={isLoading} className="w-full h-14 bg-emerald-950 hover:bg-black text-white rounded-2xl font-bold shadow-2xl shadow-emerald-200 transition-all active:scale-[0.98] mt-4 uppercase tracking-widest text-[11px] disabled:opacity-50 flex items-center justify-center gap-2">
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLoading ? 'Signing In...' : 'Sign In to System'}
            {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        {canUseGoogle && isGoogleConfigured && !isGoogleConfigLoading && (
          <>
            <div className="my-6 flex items-center gap-4 py-2">
              <div className="h-px bg-slate-200 flex-1" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">or continue with</span>
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading || isGoogleLoading}
              className="w-full h-14 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm transition-all active:scale-[0.98] uppercase tracking-widest text-[11px] font-bold flex items-center justify-center gap-2"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px] font-black text-slate-700">G</span>
              )}
              {isGoogleLoading ? 'Connecting...' : `Continue with Google`}
            </Button>
          </>
        )}

        {canUseGoogle && !isGoogleConfigured && !isGoogleConfigLoading && (
          <p className="mt-6 text-center text-xs text-red-500 font-medium">
            Google login is currently unavailable on this server.
          </p>
        )}

        <div className="mt-8 text-center space-y-6">
          {canRegister ? (
            <p className="text-slate-500 text-sm">
              New Farmer to Krishiyug? {' '}
              <Link to={PATHS.AUTH.REGISTER} className="text-emerald-600 font-bold hover:underline">Register Here</Link>
            </p>
          ) : (
            <p className="text-slate-500 text-sm">
              {selectedRole === 'ADMIN'
                ? 'Admins use the dedicated login page and are onboarded by the KrishiYug team.'
                : 'Insurance partners are onboarded directly by the KrishiYug team.'}
            </p>
          )}
          <div className="flex items-center gap-4 py-2 opacity-30">
            <div className="h-px bg-slate-400 flex-1" />
            <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Digital Trust Network</span>
            <div className="h-px bg-slate-400 flex-1" />
          </div>
          <p className="text-[9px] text-slate-400 leading-relaxed px-4 italic">
            "Agriculture is our wisest pursuit, because it will in the end contribute most to real wealth, good morals & happiness."
          </p>
        </div>
      </div>
    </div>
  );
};
