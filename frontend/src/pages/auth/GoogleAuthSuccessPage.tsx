import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { PATHS } from '@/routes/paths';

const getDashboardPath = (role?: string) => {
  const normalizedRole = (role || '').toLowerCase();

  if (normalizedRole === 'admin') return PATHS.ADMIN.ROOT;
  if (normalizedRole === 'insurance_company') return PATHS.INSURANCE.ROOT;
  return PATHS.FARMER.ROOT;
};

export const GoogleAuthSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hasProcessed, setHasProcessed] = useState(false);
  const token = searchParams.get('token');
  const userParam = searchParams.get('user');

  useEffect(() => {
    if (!token || !userParam || hasProcessed) {
      return;
    }

    try {
      const user = JSON.parse(userParam);

      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));

      setHasProcessed(true);
      navigate(getDashboardPath(user?.role), { replace: true });
    } catch (error) {
      console.error('Failed to complete Google sign-in:', error);
      navigate(PATHS.AUTH.LOGIN, { replace: true });
    }
  }, [token, userParam, hasProcessed, navigate]);

  if (!token || !userParam) {
    return <Navigate to={PATHS.AUTH.LOGIN} replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/60">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Completing Google sign-in</h1>
        <p className="mt-2 text-sm text-slate-500">Please wait while we secure your session and redirect you.</p>
        <div className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
          Finalizing authentication
        </div>
      </div>
    </div>
  );
};

export default GoogleAuthSuccessPage;