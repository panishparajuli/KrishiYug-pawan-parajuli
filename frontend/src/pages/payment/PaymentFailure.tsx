import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { XCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const PaymentFailure = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100 p-8 text-center flex flex-col items-center relative"
      >
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-rose-500 to-red-500" />
        
        <div className="space-y-6 w-full py-6">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-rose-600 mx-auto border-4 border-rose-100">
            <XCircle className="w-10 h-10" />
          </div>
          
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Payment Canceled</h2>
            <p className="text-slate-500 text-sm mt-1">The transaction with eSewa was declined, canceled, or timed out.</p>
          </div>

          <div className="space-y-3 pt-6">
            <Button
              onClick={() => navigate('/farmer/browse')}
              className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Marketplace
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
      </motion.div>
    </div>
  );
};

export default PaymentFailure;
