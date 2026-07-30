import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { policyAPI } from '@/services/api';
import { toast } from 'sonner';

export const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [txnDetails, setTxnDetails] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const dataParam = searchParams.get('data');
    if (!dataParam) {
      setVerifying(false);
      setErrorMsg('No payment information received from eSewa.');
      return;
    }

    const verifyTransaction = async () => {
      try {
        const response = await policyAPI.verifyPayment({ data: dataParam });
        const resData = (response as any).data?.data;
        setTxnDetails(resData);
        setSuccess(true);
        toast.success('Payment successfully verified by KrishiYug!');
      } catch (err: any) {
        setErrorMsg(err?.message || 'Payment verification failed. Please contact support.');
        toast.error('Payment verification failed.');
      } finally {
        setVerifying(false);
      }
    };

    verifyTransaction();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100 p-8 text-center flex flex-col items-center relative"
      >
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-emerald-500 to-teal-500" />
        
        {verifying && (
          <div className="py-12 space-y-6">
            <div className="relative flex items-center justify-center">
              <Loader2 className="w-16 h-16 text-emerald-600 animate-spin" />
              <div className="absolute w-20 h-20 border-4 border-emerald-500/20 rounded-full" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Verifying Payment</h2>
              <p className="text-slate-500 text-sm mt-1">Securing authorization code from eSewa...</p>
            </div>
          </div>
        )}

        {!verifying && success && (
          <div className="space-y-6 w-full">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto border-4 border-emerald-100">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Payment Complete!</h2>
              <p className="text-slate-500 text-sm mt-1">Your agricultural insurance policy is now active.</p>
            </div>

            {txnDetails && (
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-left space-y-3">
                <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Gateway</span>
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/f/ff/Esewa_logo.webp" 
                    alt="eSewa" 
                    className="h-5 object-contain bg-white px-2 py-0.5 rounded border border-slate-200" 
                  />
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Transaction ID</span>
                  <span className="text-slate-800 font-bold font-mono">{txnDetails.esewaDetails?.transactionCode || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Amount Paid</span>
                  <span className="text-emerald-700 font-black text-sm">Rs. {txnDetails.esewaDetails?.totalAmount || '0'}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Status</span>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-md">Paid</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Purchased At</span>
                  <span className="text-slate-600 font-semibold">{new Date(txnDetails.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            )}

            <div className="space-y-3 pt-4">
              <Button
                onClick={() => navigate('/farmer/policies')}
                className="w-full bg-emerald-950 hover:bg-black text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-900/10 flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" /> Go to My Policies <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/farmer')}
                className="w-full border-slate-200 hover:bg-slate-50 py-6 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-700"
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        )}

        {!verifying && errorMsg && (
          <div className="space-y-6 w-full">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-rose-600 mx-auto border-4 border-rose-100">
              <AlertCircle className="w-10 h-10" />
            </div>
            
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Verification Failed</h2>
              <p className="text-slate-500 text-sm mt-1">{errorMsg}</p>
            </div>

            <div className="space-y-3 pt-4">
              <Button
                onClick={() => navigate('/farmer/browse')}
                className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest"
              >
                Back to Marketplace
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
