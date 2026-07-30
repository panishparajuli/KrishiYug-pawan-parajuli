import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'ne';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Define translations in a separate dictionary or here for simplicity
const translations: Record<Language, Record<string, string>> = {
  en: {
    // General
    login: "Log In",
    register: "Register",
    getStarted: "Get Started",
    logout: "Log Out",
    home: "Home",
    back: "Back",
    
    // Landing Hero
    heroTitle: "Protecting Nepal's",
    heroTitleHighlight: "Green Future.",
    heroDesc: "Nepal's most advanced digital insurance platform for hardworking farmers. Secure your crops and livestock with AI-verified trust.",
    heroSubtitle: "Official Agri-InsurTech Portal",
    heroTagline: "Nepal's most advanced digital insurance platform for hardworking farmers. Secure your crops and livestock with AI-verified trust.",
    detectLoc: "Check Your Coverage",
    detectBtn: "Detect My Location",
    
    // Professional messaging
    officialPortal: "Official Agricultural Insurance Technology Portal",
    trustedPlatform: "Trusted by thousands of Nepali farmers",
    aiVerified: "AI-Verified Claims Processing",
    instantCoverage: "Instant Coverage Verification",
    
    // Farmer Empowerment Section
    farmerEmpowermentTitle: "Because Progress Happens When",
    farmerEmpowermentSubtitle: "The Country Progresses",
    farmerEmpowermentDesc: "Every farmer's hard work contributes to Nepal's agricultural revolution. Through digital insurance technology, we're building a stronger foundation for our farming communities. When farmers are protected, our nation's food security grows stronger. Our platform connects traditional farming wisdom with modern insurance solutions, ensuring that every crop planted and every livestock raised has the protection it deserves. Together, we're not just insuring farms - we're securing Nepal's agricultural future and empowering the backbone of our economy.",
    
    // Footer
    footerAbout: "About KrishiYug",
    footerAboutDesc: "Nepal's leading digital agricultural insurance platform, empowering farmers with AI-powered protection and instant claim processing.",
    footerQuickLinks: "Quick Links",
    footerServices: "Services",
    footerContact: "Contact Us",
    footerPartnerships: "Our Partners",
    footerSocial: "Follow Us",
    footerCopyright: "© 2024 KrishiYug. All rights reserved.",
    footerGovPartner: "In partnership with Government of Nepal",
    footerInsurancePartner: "Authorized Insurance Partners",
    
    // Footer Links
    aboutUs: "About Us",
    howItWorks: "How It Works",
    pricing: "Pricing",
    support: "Support",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    cropInsurance: "Crop Insurance",
    livestockInsurance: "Livestock Insurance",
    weatherProtection: "Weather Protection",
    claimSupport: "Claim Support",
    
    // Auth
    identifyRole: "Identify Yourself",
    roleDesc: "Select your role to access the Krishiyug ecosystem.",
    farmer: "Farmer",
    insurer: "Insurance Partner",
    admin: "KrishiYug Team",
    
    // Farmer Dashboard
    welcome: "Namaste",
    activePolicies: "Active Policies",
    totalCoverage: "Total Coverage",
    pendingClaims: "Pending Claims",
    riskAlert: "Risk Alert",
    monitoredLand: "Monitored Land Plots",
    recentClaims: "Recent Claims",
    
    // Insurer Dashboard
    marketOverview: "Market Overview",
    claimVelocity: "Claim Velocity",
    fraudAlerts: "High Risk Alerts",
  },
  ne: {
    // General
    login: "लग-इन",
    register: "दर्ता गर्नुहोस्",
    getStarted: "सुरु गर्नुहोस्",
    logout: "लग-आउट",
    home: "गृहपृष्ठ",
    back: "फिर्ता",
    
    // Landing Hero
    heroTitle: "नेपालको हराभरा",
    heroTitleHighlight: "भविष्य सुरक्षित गरौं।",
    heroDesc: "नेपालका मेहनती कृषकहरूका लागि एआई-प्रमाणित डिजिटल बीमा प्लेटफर्म। आफ्नो बाली र पशुधन सुरक्षित गर्नुहोस्।",
    heroSubtitle: "आधिकारिक कृषि-बीमा प्रविधि पोर्टल",
    heroTagline: "व्यावसायिक कृषिमा हाम्रो माटो गर्छौं उत्पादन शक्ति वृद्धि गर्छौं",
    detectLoc: "आफ्नो क्षेत्रको बीमा जाँच गर्नुहोस्",
    detectBtn: "मेरो स्थान पत्ता लगाउनुहोस्",
    
    // Professional messaging
    officialPortal: "आधिकारिक कृषि बीमा प्रविधि पोर्टल",
    trustedPlatform: "हजारौं नेपाली कृषकहरूको भरोसेमंद",
    aiVerified: "एआई-प्रमाणित दाबी प्रक्रिया",
    instantCoverage: "तत्काल कभरेज प्रमाणीकरण",
    
    // Farmer Empowerment Section
    farmerEmpowermentTitle: "किनकि तपाईंले प्रगति गरे",
    farmerEmpowermentSubtitle: "देशले प्रगति गर्नेछ",
    farmerEmpowermentDesc: "हरेक किसानको कडा परिश्रमले नेपालको कृषि क्रान्तिमा योगदान पुर्‍याउँछ। डिजिटल बीमा प्रविधिको माध्यमबाट, हामी हाम्रा कृषक समुदायहरूका लागि बलियो आधार निर्माण गरिरहेका छौं। जब किसानहरू सुरक्षित हुन्छन्, हाम्रो राष्ट्रको खाद्य सुरक्षा बलियो हुन्छ। हाम्रो प्लेटफर्मले परम्परागत कृषि ज्ञानलाई आधुनिक बीमा समाधानहरूसँग जोड्छ, यो सुनिश्चित गर्दै कि हरेक रोपिएको बाली र हरेक पालिएको पशुधनको योग्य सुरक्षा छ। सँगै, हामी केवल खेतहरूको बीमा गरिरहेका छैनौं - हामी नेपालको कृषि भविष्य सुरक्षित गर्दै हाम्रो अर्थतन्त्रको मेरुदण्डलाई सशक्त बनाइरहेका छौं।",
    
    // Footer
    footerAbout: "कृषियुगको बारेमा",
    footerAboutDesc: "नेपालको अग्रणी डिजिटल कृषि बीमा प्लेटफर्म, एआई-संचालित सुरक्षा र तत्काल दाबी प्रक्रियाको साथ किसानहरूलाई सशक्त बनाउँदै।",
    footerQuickLinks: "द्रुत लिङ्कहरू",
    footerServices: "सेवाहरू",
    footerContact: "सम्पर्क गर्नुहोस्",
    footerPartnerships: "हाम्रा साझेदारहरू",
    footerSocial: "हामीलाई फलो गर्नुहोस्",
    footerCopyright: "© २०२४ कृषियुग। सबै अधिकार सुरक्षित।",
    footerGovPartner: "नेपाल सरकारसँगको साझेदारीमा",
    footerInsurancePartner: "अधिकृत बीमा साझेदारहरू",
    
    // Footer Links
    aboutUs: "हाम्रो बारेमा",
    howItWorks: "यो कसरी काम गर्छ",
    pricing: "मूल्य निर्धारण",
    support: "सहयोग",
    privacy: "गोपनीयता नीति",
    terms: "सेवाका सर्तहरू",
    cropInsurance: "बाली बीमा",
    livestockInsurance: "पशुधन बीमा",
    weatherProtection: "मौसम सुरक्षा",
    claimSupport: "दाबी सहयोग",
    
    // Auth
    identifyRole: "आफ्नो पहिचान छनौट गर्नुहोस्",
    roleDesc: "कृषियुग प्रणालीमा पहुँच पाउन आफ्नो भूमिका छनौट गर्नुहोस्।",
    farmer: "कृषक",
    insurer: "बीमा साझेदार",
    admin: "कृषियुग टोली",

    // Farmer Dashboard
    welcome: "नमस्ते",
    activePolicies: "सक्रिय बीमा",
    totalCoverage: "कुल कभरेज",
    pendingClaims: "बाँकी दाबीहरू",
    riskAlert: "जोखिम सतर्कता",
    monitoredLand: "अनुगमन गरिएको जग्गा",
    recentClaims: "हालका दाबीहरू",

    // Insurer Dashboard
    marketOverview: "बजार अवलोकन",
    claimVelocity: "दाबी गति",
    fraudAlerts: "उच्च जोखिम सतर्कता",
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('krishiyug_lang') as Language) || 'en';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('krishiyug_lang', newLang);
  };

  const t = (key: string) => {
    return translations[lang][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
