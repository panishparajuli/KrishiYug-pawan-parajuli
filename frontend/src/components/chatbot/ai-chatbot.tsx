import { useState, useRef, useEffect } from 'react';
import { Send, Bot, X, Loader2, Sparkles, Maximize2, Minimize2, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { aiAPI } from '@/services/api';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // Web View Maximize toggle
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'नमस्कार! म कृषियुग एआई सहायक हुँ। कृषि बीमा, बाली क्षति दाबी, र नीति बारे कसरी सहयोग गर्न सक्छु?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'मलाई उपयुक्त कृषि बीमा कुन हो?',
    'दाबी (Claim) कसरी दर्ता गर्ने?',
    'eSewa बाट भुक्तानी कसरी गर्ने?'
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || isLoading) return;
    
    const userMessage = { role: 'user', content: textToSend };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    if (!customText) setInput('');
    setIsLoading(true);

    try {
      const response: any = await aiAPI.chat(newMessages);
      const botReply = response?.data?.reply || response?.reply || 'माफ गर्नुहोस्, अहिले उत्तर दिन सकिनँ। कृपया फेरि प्रयास गर्नुहोस्।';
      setMessages(prev => [...prev, { role: 'bot', content: botReply }]);
    } catch (err) {
      const backendMessage = (err as any)?.message || (err as any)?.response?.data?.message;
      setMessages(prev => [...prev, {
        role: 'bot',
        content: backendMessage || 'माफ गर्नुहोस्, अहिले सेवा उपलब्ध छैन। कृपया पछि फेरि प्रयास गर्नुहोस्।'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn(
      "fixed z-[100] transition-all duration-300",
      isExpanded 
        ? "inset-4 md:inset-8" 
        : "bottom-4 right-4 md:bottom-8 md:right-8"
    )}>
      {/* Floating Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="w-14 h-14 md:w-16 md:h-16 rounded-[22px] shadow-2xl bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center p-0 transition-all hover:scale-110 active:scale-95 group relative"
            title="Open Krishiyug AI Assistant"
          >
            <Bot className="w-7 h-7 md:w-8 md:h-8 text-white group-hover:rotate-12 transition-transform" />
            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 md:w-6 md:h-6 bg-emerald-400 rounded-full flex items-center justify-center border-4 border-white shadow">
               <Sparkles className="w-2.5 h-2.5 text-white fill-white" />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={cn(
              "w-full h-full flex flex-col justify-end",
              !isExpanded && "w-[calc(100vw-2rem)] max-w-[440px] md:w-[500px] h-[calc(100vh-6rem)] max-h-[640px]"
            )}
          >
            <Card className={cn(
              "w-full h-full shadow-2xl flex flex-col border-emerald-100 bg-white rounded-[32px] overflow-hidden border",
              isExpanded && "rounded-[36px]"
            )}>
              {/* Header */}
              <CardHeader className="bg-emerald-950 p-5 md:p-6 flex flex-row items-center justify-between shrink-0 border-b border-emerald-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-emerald-900 rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-inner">
                    <Bot className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-base font-black tracking-tight flex items-center gap-2">
                      Krishiyug AI Assistant
                      <span className="text-[10px] bg-emerald-800 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Web & Mobile
                      </span>
                    </CardTitle>
                    <div className="flex items-center gap-1.5 mt-0.5">
                       <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                       <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Active Satellite AI</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Maximize / Minimize button for desktop web view */}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? "Collapse view" : "Expand Web View"}
                    className="text-emerald-300 hover:text-white hover:bg-white/10 rounded-xl h-10 w-10 hidden md:flex"
                  >
                    {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                  </Button>

                  {/* Close button */}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setIsOpen(false)}
                    className="text-white/60 hover:text-white hover:bg-white/10 rounded-xl h-10 w-10"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </CardHeader>
              
              {/* Messages Body */}
              <CardContent 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-5 md:p-6 space-y-6 bg-[#fcfdfc] custom-scrollbar"
              >
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={cn(
                      "max-w-[88%] md:max-w-[80%] p-4 text-sm leading-relaxed",
                      m.role === 'user' 
                        ? 'bg-emerald-600 text-white rounded-[24px] rounded-tr-none shadow-lg shadow-emerald-600/10 font-medium' 
                        : 'bg-white border border-slate-100 text-slate-800 rounded-[24px] rounded-tl-none shadow-sm font-medium'
                    )}>
                      {m.content}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-emerald-100 p-4 rounded-[24px] rounded-tl-none shadow-sm flex items-center gap-2">
                       <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                       <span className="text-xs text-slate-400 font-bold italic">Krishiyug AI is responding...</span>
                    </div>
                  </div>
                )}
              </CardContent>

              {/* Quick Prompts Suggestions */}
              {messages.length <= 2 && !isLoading && (
                <div className="px-5 py-2 bg-slate-50/80 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="flex gap-2">
                    {quickPrompts.map((qp, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(qp)}
                        className="text-[11px] font-bold bg-white text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-sm shrink-0 transition"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Footer */}
              <CardFooter className="p-4 border-t border-slate-100 bg-white">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="flex w-full gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200"
                >
                  <input 
                    placeholder="सोध्नुहोस् (Ask anything in Nepali/English)..." 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none px-3 text-sm font-medium text-slate-800 placeholder:text-slate-400"
                    disabled={isLoading}
                  />
                  <Button 
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-10 px-5 shadow-lg shadow-emerald-200 transition-all active:scale-95 font-bold text-xs"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIChatbot;
