import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  CreditCard, 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Calendar, 
  DollarSign, 
  ArrowRight,
  ExternalLink,
  Loader2,
  AlertCircle,
  X,
  Eye,
  Check,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { policyAPI, claimAPI } from '@/services/api';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PATHS } from '@/routes/paths';

export const MyPolicies = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'policies' | 'claims' | 'transactions'>('policies');
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  
  // Selected claim for detail modal (ST-008)
  const [selectedClaim, setSelectedClaim] = useState<any | null>(null);
  const [fetchingClaimDetail, setFetchingClaimDetail] = useState(false);

  useEffect(() => {
    fetchFarmerData();
    if (searchParams.get('tab') === 'claims') {
      setActiveTab('claims');
    }
  }, [searchParams]);

  const fetchFarmerData = async () => {
    setLoading(true);
    try {
      const [purchasesRes, claimsRes]: any[] = await Promise.all([
        policyAPI.getMyPurchases().catch(() => ({ data: { data: [] } })),
        claimAPI.getMyClaims().catch(() => ({ data: { data: [] } }))
      ]);

      const purchasesData = purchasesRes?.data?.data || purchasesRes?.data || [];
      const claimsData = claimsRes?.data?.data || claimsRes?.data || [];

      setPurchases(Array.isArray(purchasesData) ? purchasesData : []);
      setClaims(Array.isArray(claimsData) ? claimsData : []);
    } catch (err) {
      console.error("Failed to load farmer history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenClaimModal = async (claim: any) => {
    setSelectedClaim(claim);
    setFetchingClaimDetail(true);
    try {
      const res: any = await claimAPI.getClaimStatus(claim._id);
      const claimData = res?.data?.data?.claim || res?.data?.data;
      if (claimData) {
        setSelectedClaim(claimData);
      }
    } catch (e) {
      console.warn("Could not fetch detailed timeline, fallback to claim item", e);
    } finally {
      setFetchingClaimDetail(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {status}
          </span>
        );
      case 'pending':
      case 'under_review':
      case 'pending_admin_verification':
      case 'pending_insurance_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider rounded-full border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Pending Review
          </span>
        );
      case 'rejected':
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 text-xs font-black uppercase tracking-wider rounded-full border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider rounded-full">
            {status || 'Active'}
          </span>
        );
    }
  };

  const getTimelineSteps = (status: string = '') => {
    const s = status.toLowerCase();
    const isApproved = s === 'approved' || s === 'paid' || s === 'completed';
    const isRejected = s === 'rejected';

    return [
      {
        title: 'Claim Submitted',
        description: 'Evidence and loss report filed by farmer',
        completed: true,
        current: false,
      },
      {
        title: 'Verification & Satellite Assessment',
        description: 'Land coordinates & evidence inspected',
        completed: isApproved || isRejected || s === 'pending_insurance_review',
        current: s === 'pending' || s === 'under_review' || s === 'pending_admin_verification',
      },
      {
        title: 'Insurance Partner Decision',
        description: isRejected ? 'Claim was rejected' : 'Reviewing claim validity',
        completed: isApproved || isRejected,
        current: s === 'pending_insurance_review',
        error: isRejected,
      },
      {
        title: 'Payout Disbursement',
        description: isApproved ? 'Funds transferred to registered account' : 'Awaiting approval',
        completed: s === 'paid' || s === 'completed',
        current: isApproved && s !== 'paid' && s !== 'completed',
      },
    ];
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-emerald-950 text-white p-8 rounded-[36px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-300 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-400/20">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Protected Farmer Portfolio
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">My Insurances & Claims</h1>
          <p className="text-emerald-100/70 text-sm font-medium max-w-xl">
            Track active insurance policies, view eSewa payment receipts, and monitor claim tracking status (Test Case ST-008).
          </p>
        </div>

        <div className="relative z-10 flex gap-3">
          <Button
            onClick={() => navigate(PATHS.FARMER.BROWSE)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl px-6 h-12 text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/40 flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Browse New Policies
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('policies')}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            activeTab === 'policies'
              ? 'bg-emerald-900 text-white shadow-lg shadow-emerald-950/20'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Purchased Policies ({purchases.length})
        </button>

        <button
          onClick={() => setActiveTab('claims')}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            activeTab === 'claims'
              ? 'bg-emerald-900 text-white shadow-lg shadow-emerald-950/20'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          Claim History & Tracking ({claims.length})
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            activeTab === 'transactions'
              ? 'bg-emerald-900 text-white shadow-lg shadow-emerald-950/20'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Payment Transactions
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-24 flex flex-col items-center justify-center text-slate-400 space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
          <p className="text-sm font-bold uppercase tracking-widest">Loading your records...</p>
        </div>
      )}

      {/* Policies List Tab */}
      {!loading && activeTab === 'policies' && (
        <div className="space-y-6">
          {purchases.length === 0 ? (
            <div className="bg-white p-12 rounded-[32px] border border-slate-100 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">No Active Policies Yet</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto font-medium">
                You haven't applied for any crop or livestock insurance policies yet. Browse our subsidized plans to safeguard your harvest.
              </p>
              <Button
                onClick={() => navigate(PATHS.FARMER.BROWSE)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold uppercase tracking-wider px-8 py-6 text-xs"
              >
                Browse Subsidized Policies
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {purchases.map((p, idx) => (
                <motion.div
                  key={p._id || idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white rounded-[32px] border border-slate-100 p-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block mb-2">
                          {p.policyId?.policyType || 'Crop Insurance'}
                        </span>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">
                          {p.policyId?.name || p.policyName || 'Agricultural Protection Plan'}
                        </h3>
                        <p className="text-xs font-semibold text-slate-400 mt-1">
                          Provider: {p.policyId?.insuranceCompanyId?.companyName || p.policyId?.insuranceCompanyId?.name || 'Verified Partner'}
                        </p>
                      </div>
                      <div>{getStatusBadge(p.paymentStatus || p.status)}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest">Premium Paid</p>
                        <p className="text-emerald-700 font-black text-base mt-0.5">Rs. {p.premiumPaid || p.policyId?.premium || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest">Coverage Amount</p>
                        <p className="text-slate-900 font-black text-base mt-0.5">Rs. {p.policyId?.coverageAmount || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest">Purchased On</p>
                        <p className="text-slate-700 font-bold mt-0.5">{new Date(p.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest">Txn Reference</p>
                        <p className="text-slate-700 font-mono font-bold mt-0.5 truncate">{p.transactionUuid || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <Button
                      onClick={() => navigate(`${PATHS.FARMER.SUBMIT_CLAIM}?policyId=${p.policyId?._id || p._id}`)}
                      className="bg-emerald-950 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider px-5 py-5 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-emerald-400" />
                      File a Claim
                    </Button>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      Verified Active
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Claims History Tab (Test Case ST-008) */}
      {!loading && activeTab === 'claims' && (
        <div className="space-y-6">
          {claims.length === 0 ? (
            <div className="bg-white p-12 rounded-[32px] border border-slate-100 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">No Claims Submitted Yet</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto font-medium">
                If your crops or livestock suffered damage, file a claim to receive digital verification and compensation.
              </p>
              <Button
                onClick={() => navigate(PATHS.FARMER.SUBMIT_CLAIM)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold uppercase tracking-wider px-8 py-6 text-xs"
              >
                Submit New Claim
              </Button>
            </div>
          ) : (
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Submitted Claims List</h3>
                  <p className="text-xs text-slate-400 font-medium">Click on any claim to view live verification timeline & details (ST-008)</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <th className="p-5">Claim ID</th>
                      <th className="p-5">Policy Plan</th>
                      <th className="p-5">Description</th>
                      <th className="p-5">Filed Date</th>
                      <th className="p-5">Current Status</th>
                      <th className="p-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {claims.map((c, idx) => (
                      <tr 
                        key={c._id || idx} 
                        onClick={() => handleOpenClaimModal(c)}
                        className="hover:bg-emerald-50/40 transition-colors cursor-pointer group"
                      >
                        <td className="p-5 font-mono font-bold text-slate-900">#{c._id?.slice(-6) || idx + 1}</td>
                        <td className="p-5">
                          <p className="font-bold text-slate-900">{c.policyId?.name || 'Crop Insurance'}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{c.policyId?.policyType || 'Crop'}</p>
                        </td>
                        <td className="p-5 max-w-xs truncate">{c.description || 'Crop damage report'}</td>
                        <td className="p-5">{new Date(c.createdAt).toLocaleDateString()}</td>
                        <td className="p-5">{getStatusBadge(c.status)}</td>
                        <td className="p-5 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => { e.stopPropagation(); handleOpenClaimModal(c); }}
                            className="bg-slate-100 hover:bg-emerald-600 hover:text-white font-bold text-xs rounded-xl px-4 py-2 flex items-center gap-1.5 ml-auto"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Status
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {!loading && activeTab === 'transactions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-emerald-600" />
              eSewa & Bank Payment Records
            </h3>

            {purchases.length === 0 ? (
              <div className="py-12 text-center text-slate-400 font-semibold text-sm">
                No payment transactions recorded.
              </div>
            ) : (
              <div className="space-y-4">
                {purchases.map((tx, idx) => (
                  <div
                    key={tx._id || idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-slate-50/80 rounded-2xl border border-slate-100 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-2 border border-slate-200 shadow-sm shrink-0">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/f/ff/Esewa_logo.webp" 
                          alt="eSewa" 
                          className="w-full h-full object-contain" 
                        />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 text-sm">
                          {tx.policyId?.name || 'Insurance Purchase'}
                        </p>
                        <p className="text-xs text-slate-400 font-mono">
                          UUID: {tx.transactionUuid || 'TXN-PENDING'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex sm:flex-col justify-between items-center sm:items-end">
                      <p className="text-emerald-700 font-black text-base">Rs. {tx.premiumPaid || tx.policyId?.premium || 0}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Claim Details & Timeline Tracking Modal (Test Case ST-008) */}
      <AnimatePresence>
        {selectedClaim && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-[36px] shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="bg-emerald-950 text-white p-7 flex items-center justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl" />
                <div className="relative z-10 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-900/80 px-3 py-1 rounded-full border border-emerald-500/20">
                      Claim Tracking Status
                    </span>
                    <span className="text-xs text-slate-300 font-mono">#{selectedClaim._id?.slice(-8)}</span>
                  </div>
                  <h2 className="text-2xl font-black tracking-tight">{selectedClaim.policyId?.name || 'Crop Damage Claim'}</h2>
                </div>

                <button
                  onClick={() => setSelectedClaim(null)}
                  className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition relative z-10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-7 overflow-y-auto space-y-6">
                {/* Current Status Banner */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Status</p>
                    <div className="mt-1">{getStatusBadge(selectedClaim.status)}</div>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Filed On</p>
                    <p className="text-xs font-bold text-slate-800 mt-1">
                      {new Date(selectedClaim.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Claim Description & Evidence */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Loss Description</h4>
                  <p className="text-sm font-medium text-slate-700 bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
                    {selectedClaim.description || 'No description provided.'}
                  </p>
                </div>

                {/* Evidence Thumbnails */}
                {selectedClaim.imageUrls && selectedClaim.imageUrls.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Uploaded Evidence</h4>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {selectedClaim.imageUrls.map((url: string, i: number) => (
                        <img
                          key={i}
                          src={url}
                          alt="Evidence"
                          className="w-24 h-24 object-cover rounded-2xl border border-slate-200 shadow-sm"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Claim Tracking Timeline (ST-008 core verification) */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Live Claim Verification Timeline</h4>
                  <div className="space-y-6 relative pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                    {getTimelineSteps(selectedClaim.status).map((step, idx) => (
                      <div key={idx} className="relative flex items-start gap-4">
                        <div
                          className={`absolute -left-6 top-0 w-5.5 h-5.5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            step.completed
                              ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                              : step.current
                              ? 'bg-amber-500 text-white ring-4 ring-amber-100 animate-pulse'
                              : step.error
                              ? 'bg-rose-600 text-white ring-4 ring-rose-100'
                              : 'bg-slate-200 text-slate-400'
                          }`}
                        >
                          {step.completed ? <Check className="w-3 h-3" /> : idx + 1}
                        </div>

                        <div className="pl-2">
                          <h5 className={`text-sm font-bold ${step.completed || step.current ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step.title}
                          </h5>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
                <Button
                  onClick={() => setSelectedClaim(null)}
                  className="bg-slate-900 hover:bg-black text-white font-bold text-xs uppercase tracking-wider rounded-xl px-6 py-4"
                >
                  Close Tracking Details
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyPolicies;
