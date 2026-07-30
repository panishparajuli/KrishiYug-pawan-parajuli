import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Leaf,
  ArrowRight,
  MapPin,
  Sparkles,
  Locate,
  Loader2,
  Navigation,
  Globe,
  Mail,
  Phone,
  MapPinIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { PATHS } from '@/routes/paths';
import { useLanguage } from '@/context/LanguageContext';
import { locationAPI } from '@/services/api';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { WhyChooseSection } from '@/components/landing/WhyChooseSection';
import { AIChatbot } from '@/components/chatbot/ai-chatbot';
import { toast } from 'sonner';
import MobileBottomNav from '@/components/ui/MobileBottomNav';

export default function LandingPage() {
  const { lang, setLang, t } = useLanguage();
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedLoc, setDetectedLoc] = useState<{ district: string; palika: string } | null>(null);

  const EMBLEM_URL = 'https://res.cloudinary.com/dm0vvpzs9/image/upload/v1780126222/Emblem_of_Nepal.svg_igzfgv.png';

  const handleDetectLocation = () => {
    console.log('🔍 Starting location detection...');
    
    if (!navigator.geolocation) {
      console.error('❌ Geolocation not supported');
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    
    console.log('✅ Geolocation supported, requesting position...');
    setIsDetecting(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          console.log('📍 Position obtained:', { latitude, longitude });
          
          console.log('🌐 Making API request to:', '/location/reverse-geocode');
          const response = await locationAPI.reverseGeocode(latitude, longitude);
          console.log('📡 API response:', response);
          
          if (response.data.success) {
            console.log('✅ Location detected:', response.data.data);
            setDetectedLoc(response.data.data);
            toast.success('Location detected successfully!');
          } else {
            console.error('❌ API returned unsuccessful response:', response.data);
            toast.error('Failed to detect location');
          }
        } catch (error: any) {
          console.error('❌ Location detection error:', error);
          console.error('Error details:', {
            message: error?.message,
            response: error?.response?.data,
            status: error?.response?.status
          });
          toast.error(error?.response?.data?.message || error?.message || 'Failed to detect location');
        } finally {
          setIsDetecting(false);
        }
      },
      (error) => {
        setIsDetecting(false);
        console.error('❌ Geolocation error:', error);
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            console.error('Permission denied by user');
            toast.error('Location access denied. Please enable location permissions.');
            break;
          case error.POSITION_UNAVAILABLE:
            console.error('Position unavailable');
            toast.error('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            console.error('Request timeout');
            toast.error('Location request timed out.');
            break;
          default:
            console.error('Unknown geolocation error');
            toast.error('An unknown error occurred while detecting location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://res.cloudinary.com/dm0vvpzs9/image/upload/v1778505238/In_the_Frame_rlnxoc.jpg"
            className="w-full h-full object-cover brightness-[0.8]"
            alt="Agri Background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/30" />
        </div>

        <nav className="relative z-20 flex items-center justify-between px-8 md:px-16 pt-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center">
              <Leaf className="w-6 h-6 text-emerald-400" />
            </div>
            <span className="text-2xl font-extrabold tracking-tighter text-white">KrishiYug</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#map" className="text-[10px] font-bold uppercase tracking-widest text-white/80 hover:text-white transition-colors">Live Map</a>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-black uppercase rounded-full hover:bg-white/20 transition-all flex items-center gap-2"
            >
              <Globe className="w-3 h-3" />
              {lang === 'en' ? 'नेपाली' : 'English'}
            </button>
            <Link to={PATHS.AUTH.LOGIN} className="text-[10px] font-black text-white hover:text-emerald-400 transition-colors uppercase tracking-widest">{t('login')}</Link>
            <Link to={PATHS.AUTH.ROLE_SELECTION}>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-8 h-10 text-[10px] font-black uppercase tracking-widest">
                {t('getStarted')}
              </Button>
            </Link>
          </div>
        </nav>

        <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-100 rounded-full mb-6 text-[10px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />
              {t('heroSubtitle')}
            </div>
            <h1 className="text-7xl md:text-[100px] font-black text-white leading-[0.9] tracking-tighter mb-8">
              {t('heroTitle')} <br />
              <span className="text-emerald-400">{t('heroTitleHighlight')}</span>
            </h1>
            <p className="text-lg text-white/80 max-w-lg mb-10 font-medium">{t('heroTagline')}</p>
            <div className="flex gap-4">
              <Link to={PATHS.AUTH.ROLE_SELECTION}>
                <Button className="h-16 px-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-emerald-950/40 group">
                  {t('getStarted')}
                  <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Real-time Map Detection Section */}
      <section id="map" className="py-32 bg-white relative">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest">
                <Navigation className="w-4 h-4" />
                Live Geographic Analysis
              </div>
              <h2 className="text-5xl font-black tracking-tighter leading-tight text-slate-900">
                {t('detectLoc')}
              </h2>

              <div className="p-10 bg-slate-50 border border-slate-100 rounded-[40px] relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <MapPin className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  {detectedLoc ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                          <MapPin className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-2xl font-black text-slate-900">{detectedLoc.district}</p>
                          <p className="text-sm font-bold text-slate-400">{detectedLoc.palika} Municipality</p>
                        </div>
                      </div>
                      <Button onClick={() => setDetectedLoc(null)} variant="outline" className="text-[10px] font-bold uppercase rounded-full mt-4">Scan Another Area</Button>
                    </motion.div>
                  ) : (
                    <div className="space-y-6">
                      <Button
                        onClick={handleDetectLocation}
                        disabled={isDetecting}
                        className="w-full h-16 bg-emerald-950 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-200 transition-all flex items-center justify-center gap-4"
                      >
                        {isDetecting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <Locate className="w-5 h-5" />
                            {t('detectBtn')}
                          </>
                        )}
                      </Button>
                      
                      {/* Debug button for testing */}
                      <Button
                        onClick={async () => {
                          try {
                            console.log('🧪 Testing with Kathmandu coordinates...');
                            setIsDetecting(true);
                            const response = await locationAPI.reverseGeocode(27.7172, 85.3240);
                            console.log('🧪 Test response:', response);
                            if (response.data.success) {
                              setDetectedLoc(response.data.data);
                              toast.success('Test location detected: Kathmandu');
                            }
                          } catch (error: any) {
                            console.error('🧪 Test error:', error);
                            toast.error('Test failed: ' + (error?.response?.data?.message || error?.message));
                          } finally {
                            setIsDetecting(false);
                          }
                        }}
                        variant="outline"
                        className="w-full h-12 text-xs font-bold uppercase rounded-xl"
                        disabled={isDetecting}
                      >
                        🧪 Test with Kathmandu
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="relative aspect-square bg-slate-900 rounded-[50px] overflow-hidden shadow-2xl">
              <div className="absolute inset-0 opacity-40">
                <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000" className="w-full h-full object-cover" alt="Map View" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                {isDetecting && (
                  <div className="w-40 h-40 border-2 border-emerald-500 rounded-full animate-ping opacity-20" />
                )}
                <div className="relative">
                  <MapPin className="w-12 h-12 text-emerald-500 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Farmer Story Section */}
      <section className="py-32 bg-[#064e3b] text-white">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex flex-col lg:flex-row gap-20 items-center">
            <div className="flex-1 relative order-2 lg:order-1">
              <div className="aspect-[4/5] rounded-[50px] overflow-hidden shadow-2xl">
                <img
                  src="https://res.cloudinary.com/dm0vvpzs9/image/upload/v1778506287/__dddnjk.jpg"
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  alt="Farmer Throwing Seeds"
                />
              </div>
              <div className="absolute -bottom-8 -right-8 bg-white text-[#064e3b] p-10 rounded-[40px] shadow-2xl max-w-xs">
                <p className="text-4xl font-black mb-4">"पसिनाको <br /> कदर"</p>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Tradition meets Trust</p>
              </div>
            </div>
            <div className="flex-1 order-1 lg:order-2 space-y-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400">SUCCESS STORIES</p>
              <h2 className="text-7xl font-black tracking-tighter leading-[0.9]">
                {lang === 'en' ? 'Empowering the Individual' : 'व्यक्तिगत सशक्तिकरण'}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Farmer Empowerment Section */}
      <section className="py-32 bg-gradient-to-br from-slate-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest">
                  <Sparkles className="w-4 h-4" />
                  {lang === 'en' ? 'Farmer Empowerment' : 'कृषक सशक्तिकरण'}
                </div>
                
                <div className="relative">
                  <div className="absolute -left-8 top-0 text-8xl font-black text-emerald-100 leading-none">"</div>
                  <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-tight text-slate-900 relative z-10">
                    <span className="text-emerald-600">{t('farmerEmpowermentTitle')}</span>
                    <br />
                    {t('farmerEmpowermentSubtitle')}
                  </h2>
                </div>
              </div>
              
              <div className="space-y-6">
                <p className="text-lg text-slate-600 leading-relaxed font-medium">
                  {t('farmerEmpowermentDesc')}
                </p>
                
                <div className="flex gap-4 pt-6">
                  <Link to={PATHS.AUTH.ROLE_SELECTION}>
                    <Button className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold uppercase tracking-wide shadow-lg shadow-emerald-200 group">
                      {t('getStarted')}
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-[4/3] rounded-[40px] overflow-hidden shadow-2xl bg-gradient-to-br from-emerald-100 to-green-50">
                <img
                  src="https://res.cloudinary.com/dm0vvpzs9/image/upload/v1780119550/1cc8b9b8-13cf-4268-abf3-376a98ffdd9f.png"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  alt="Nepali Farmer with Fresh Vegetables"
                />
              </div>
              
              {/* Floating stats cards */}
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">10,000+</p>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                      {lang === 'en' ? 'Protected Farmers' : 'सुरक्षित कृषकहरू'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-6 -right-6 bg-emerald-600 text-white p-6 rounded-2xl shadow-xl">
                <div className="text-center">
                  <p className="text-3xl font-black">₹50L+</p>
                  <p className="text-xs font-bold uppercase tracking-wide opacity-90">
                    {lang === 'en' ? 'Claims Settled' : 'दाबी भुक्तानी'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Our System Works Section */}
      <HowItWorksSection />

      {/* Why Choose Krishiyug Section */}
      <WhyChooseSection />

      {/* Comprehensive Footer */}
      <footer className="bg-[#064e3b] text-white">
        {/* Partnership Section - white band */}
        <div className="bg-white text-slate-900">
          <div className="max-w-7xl mx-auto px-8 py-12 md:py-16">
            <div className="text-center mb-12">
              <h3 className="text-2xl font-bold text-emerald-600 mb-4">{t('footerPartnerships')}</h3>
              <p className="text-slate-600 text-sm">{t('footerGovPartner')}</p>
            </div>
            
            {/* Government Partners */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center mb-12">
              <div className="p-4 rounded-xl flex flex-col items-center">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Coat_of_arms_of_Nepal.svg/200px-Coat_of_arms_of_Nepal.svg.png" 
                  alt="Government of Nepal" 
                  className="h-20 w-auto mx-auto"
                  onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                />
                <p className="text-xs text-slate-600 text-center mt-3 font-semibold">Government of Nepal</p>
              </div>
              
              <div className="p-4 rounded-xl flex flex-col items-center">
                <img 
                  src="https://moald.gov.np/wp-content/uploads/2021/07/logo-1.png" 
                  alt="Ministry of Agriculture" 
                  className="h-20 w-auto mx-auto"
                  onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                />
                <p className="text-xs text-slate-600 text-center mt-3 font-semibold">Ministry of Agriculture</p>
              </div>
              
              <div className="p-4 rounded-xl flex flex-col items-center">
                <img 
                  src="https://nrb.org.np/contents/uploads/2019/12/nrb_logo_1.png" 
                  alt="Nepal Rastra Bank" 
                  className="h-20 w-auto mx-auto"
                  onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                />
                <p className="text-xs text-slate-600 text-center mt-3 font-semibold">Nepal Rastra Bank</p>
              </div>
              
              <div className="p-4 rounded-xl flex flex-col items-center">
                <img 
                  src="https://beema.org.np/uploads/files/logo.png" 
                  alt="Beema Samiti" 
                  className="h-20 w-auto mx-auto"
                  onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                />
                <p className="text-xs text-slate-600 text-center mt-3 font-semibold">Beema Samiti</p>
              </div>
            </div>
            
            {/* Insurance Company Partners */}
            <div className="pt-12">
              <p className="text-slate-600 text-sm text-center mb-8">{t('footerInsurancePartner')}</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 items-center justify-items-center">
                  <div className="p-3 rounded-lg flex items-center justify-center">
                    <img 
                      src="https://www.shikharinsurance.com/frontend/images/logo.png" 
                      alt="Shikhar Insurance" 
                      className="h-12 w-auto mx-auto"
                      onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                    />
                  </div>
                
                <div className="p-3 rounded-lg flex items-center justify-center">
                  <img 
                    src="https://www.nlic.com.np/images/logo.png" 
                    alt="Nepal Life Insurance" 
                    className="h-12 w-auto mx-auto"
                    onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                  />
                </div>
                
                <div className="p-3 rounded-lg flex items-center justify-center">
                  <img 
                    src="https://www.primegeneralinsurance.com/images/logo.png" 
                    alt="Prime General Insurance" 
                    className="h-12 w-auto mx-auto"
                    onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                  />
                </div>
                
                <div className="p-3 rounded-lg flex items-center justify-center">
                  <img 
                    src="https://www.sagarmatha.com.np/images/logo.png" 
                    alt="Sagarmatha Insurance" 
                    className="h-12 w-auto mx-auto"
                    onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                  />
                </div>
                
                <div className="p-3 rounded-lg flex items-center justify-center">
                  <img 
                    src="https://www.himalayan.com.np/images/logo.png" 
                    alt="Himalayan General Insurance" 
                    className="h-12 w-auto mx-auto"
                    onError={(e) => { (e.target as HTMLImageElement).onerror = null; (e.target as HTMLImageElement).src = EMBLEM_URL; }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Company Info */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-emerald-400" />
                </div>
                <span className="text-xl font-extrabold tracking-tighter text-white">KrishiYug</span>
                <img
                  src="https://res.cloudinary.com/dm0vvpzs9/image/upload/v1780128548/Animated-Flag-Nepal_fvfhqw.gif"
                  alt="Nepal Flag"
                  className="w-7 h-5 object-contain ml-2"
                  loading="lazy"
                />
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t('footerAboutDesc')}
              </p>
              <div className="flex space-x-4">
                <a href="https://facebook.com/krishiyug" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors group">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="https://twitter.com/krishiyug" className="w-10 h-10 bg-slate-800 hover:bg-blue-400 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a href="https://instagram.com/krishiyug" className="w-10 h-10 bg-slate-800 hover:bg-pink-600 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="https://linkedin.com/company/krishiyug" className="w-10 h-10 bg-slate-800 hover:bg-blue-700 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="https://youtube.com/krishiyug" className="w-10 h-10 bg-slate-800 hover:bg-red-600 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            {/* Quick Links */}
            <div className="space-y-6">
              <h4 className="text-lg font-bold text-white">{t('footerQuickLinks')}</h4>
              <ul className="space-y-3">
                <li><a href="#about" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('aboutUs')}</a></li>
                <li><a href="#how-it-works" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('howItWorks')}</a></li>
                <li><a href="#pricing" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('pricing')}</a></li>
                <li><a href="#support" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('support')}</a></li>
                <li><a href="#privacy" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('privacy')}</a></li>
                <li><a href="#terms" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('terms')}</a></li>
              </ul>
            </div>
            
            {/* Services */}
            <div className="space-y-6">
              <h4 className="text-lg font-bold text-white">{t('footerServices')}</h4>
              <ul className="space-y-3">
                <li><a href="#crop-insurance" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('cropInsurance')}</a></li>
                <li><a href="#livestock-insurance" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('livestockInsurance')}</a></li>
                <li><a href="#weather-protection" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('weatherProtection')}</a></li>
                <li><a href="#claim-support" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('claimSupport')}</a></li>
                <li><Link to={PATHS.AUTH.ROLE_SELECTION} className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">{t('getStarted')}</Link></li>
              </ul>
            </div>
            
            {/* Contact Info */}
            <div className="space-y-6">
              <h4 className="text-lg font-bold text-white">{t('footerContact')}</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-emerald-400" />
                  <a href="mailto:support@krishiyug.com" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                    support@krishiyug.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-emerald-400" />
                  <a href="tel:+9779841234567" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                    +977 984-123-4567
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPinIcon className="w-5 h-5 text-emerald-400 mt-0.5" />
                  <address className="text-slate-400 text-sm not-italic">
                    Kathmandu, Nepal<br />
                    Bagmati Province
                  </address>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-slate-400 text-sm">{t('footerCopyright')}</p>
              <div className="flex items-center gap-6 text-xs text-slate-500">
                <span>Made with ❤️ for Nepali Farmers</span>
                <span>•</span>
                <span>Powered by AI Technology</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile bottom navigation */}
      <MobileBottomNav />

      {/* Global AI Chatbot for Landing Page Guidance */}
      <AIChatbot />
    </div>
  );
}
