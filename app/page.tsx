"use client"
import React, { useRef, useState } from 'react';
import { Sparkles, Watch, ArrowRight, XCircle } from 'lucide-react';
import Link from "next/link";
import { useLenis } from 'lenis/react';

// Define the shape of our filter state for TypeScript
interface WatchFilters {
    brand: string;
    model: string;
    gender: string;
    description: string;
    case_diameter: string;
    case_material: string;
    movement: string;
}

export default function Home() {
    const lenis = useLenis();
    // Using HTMLDivElement for the section ref
    const formRef = useRef<HTMLDivElement>(null);

    const [isDiameterEnabled, setIsDiameterEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [resultData, setResultData] = useState<any>(null);
    const [activeTab, setActiveTab] = useState(0);
    const [errorType, setErrorType] = useState<'limit' | 'overload' | null>(null);

    const [filters, setFilters] = useState<WatchFilters>({
        brand: '',
        model: '',
        gender: '',
        description: '',
        case_diameter: '40',
        case_material: '',
        movement: ''
    });

    const scrollToForm = (
        e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>
    ) => {
        e.preventDefault();
        if (!formRef.current) return;

        if (lenis) {
            lenis.scrollTo(formRef.current, { offset: 60 });
        } else {
            formRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setActiveTab(0);
        setErrorType(null);


        const { case_diameter, ...otherFilters } = filters;
        const finalFilters = isDiameterEnabled
            ? filters
            : otherFilters;

        try {
            const response = await fetch('/api/recommendations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalFilters),
            });

            if (response.status === 429) {
                setErrorType('limit');
                setIsLoading(false);
                return;
            }

            if (response.status === 500) {
                setErrorType('overload');
                setIsLoading(false);
                return;
            }

            const data = await response.json();

            if (data.success) {
                setResultData(data);
                setShowModal(true);
            }
        } catch (error) {
            console.error("Network Error:", error);
            setErrorType('overload');
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <>
            {errorType && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="relative w-full max-w-lg bg-[#0d0d0d] border border-white/5 p-10 text-center shadow-[0_0_50px_-12px_rgba(239,68,68,0.1)]">
                        <div className="flex justify-center mb-6">
                            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center border border-white/5">
                                <Watch className={`text-zinc-500 ${errorType === 'overload' ? 'animate-bounce' : ''}`} size={24} />
                            </div>
                        </div>
                        <h2 className="text-white font-serif italic text-3xl mb-4">
                            {errorType === 'limit' ? "Limit Reached" : "Systems Overloaded"}
                        </h2>
                        <p className="text-zinc-400 font-light leading-relaxed mb-8">
                            {errorType === 'limit'
                                ? "This is a free AI project and we've reached our daily capacity. Our horological archives need rest—please return tomorrow for your consultation."
                                : "The AI is currently processing a high volume of requests. Our gears are turning as fast as they can—please try again in a few moments."
                            }
                        </p>
                        <button
                            onClick={() => setErrorType(null)}
                            className="w-full cursor-pointer py-4 bg-zinc-100 text-black text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-amber-500 hover:text-white transition-all"
                        >
                            Understood
                        </button>
                    </div>
                </div>
            )}

            {isLoading && (
                <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl overflow-hidden transition-all duration-1000 animate-in fade-in">
                    <div className="absolute inset-0 pointer-events-none opacity-20">
                        <svg width="600" height="600" viewBox="0 0 100 100" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin-slow-reverse text-amber-900/40" opacity="0.3">
                            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.1" strokeDasharray="2 6" />
                            <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.05" />
                        </svg>
                        <div className="absolute top-[10%] left-[15%] text-zinc-800 animate-float opacity-40">
                            <Watch size={72} strokeWidth={0.5} />
                        </div>
                        <div className="absolute top-[60%] left-[80%] text-zinc-800 animate-float-reverse opacity-30">
                            <Watch size={96} strokeWidth={0.5} />
                        </div>
                        <div className="absolute bottom-[20%] left-[30%] text-zinc-900 animate-float opacity-50">
                            <Watch size={64} strokeWidth={0.5} />
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-950/20 rounded-full blur-[100px] animate-glow pointer-events-none" />
                    </div>
                    <div className="relative z-10 flex flex-col items-center text-center px-6">
                        <div className="relative mb-12 animate-in fade-in zoom-in duration-1000">
                            <div className="absolute inset-[-20px] rounded-full border border-amber-500/10 border-dashed animate-spin-slow-reverse"></div>
                            <div className="w-28 h-28 border-t-2 border-amber-500 border-solid rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center scale-in duration-500">
                                <Watch className="text-amber-500 animate-pulse" size={36} strokeWidth={1.5} />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 justify-center text-amber-600/60 mb-1">
                                <div className="w-6 h-[1px] bg-amber-600/30" />
                                <span className="text-[9px] font-bold uppercase tracking-[0.5em] animate-pulse">Request Active</span>
                                <div className="w-6 h-[1px] bg-amber-600/30" />
                            </div>
                            <h2 className="text-white font-serif italic text-3xl md:text-4xl animate-in fade-in slide-in-from-bottom-4 duration-700 leading-tight">
                                AI is <span className="text-amber-200">Analyzing</span>
                            </h2>
                            <p className="text-zinc-500 text-xs md:text-sm uppercase tracking-[0.3em] font-medium max-w-sm animate-in fade-in duration-1000 delay-500">
                                Scanning the horological archives for your perfect timepiece...
                            </p>
                        </div>
                        <div className="w-px h-16 bg-gradient-to-b from-amber-500 to-transparent mt-16 animate-in fade-in duration-1000 delay-700" />
                    </div>
                </div>
            )}

            {showModal && resultData?.recommendations && (
                <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8">
                    <div className="relative w-full max-w-6xl h-full max-h-[800px] bg-[#080808] border border-white/5 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-500">
                        <div className="flex items-center justify-between p-6 border-b border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                <span className="text-zinc-500 text-[10px] font-bold tracking-[0.4em] uppercase">Consultation Results</span>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-zinc-500 cursor-pointer hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"
                            >
                                Dismiss <XCircle size={14} />
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                            <div className="relative w-full lg:w-3/5 h-[250px] sm:h-[350px] lg:h-full flex-shrink-0 bg-zinc-900/50 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/5">
                                <div className="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent z-10" />

                                <img
                                    key={activeTab}
                                    referrerPolicy="no-referrer"
                                    src={resultData.recommendations[activeTab].imageUrl}
                                    className="w-full h-full object-cover animate-in fade-in zoom-in duration-1000"
                                    alt="Watch"
                                    onError={(e) => {
                                        e.currentTarget.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=1000";
                                    }}
                                />


                                <div className="absolute bottom-4 left-4 lg:bottom-8 lg:left-8 z-20">
                                    <span className="text-amber-500 text-4xl lg:text-6xl font-black opacity-20 block -mb-2 lg:-mb-4">0{activeTab + 1}</span>
                                    <span className="text-white/20 text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.5em]">Selected Reference</span>
                                </div>
                            </div>
                            <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-transparent to-zinc-900/20 p-6 overflow-hidden">
                                <div className="flex-1 flex flex-col min-h-0 overflow-hidden pr-2">
                                    <div className="flex-shrink-0 mb-6 animate-in slide-in-from-right-8 duration-700" key={`title-${activeTab}`}>
                                        <h3 className="text-amber-500 text-[10px] font-bold uppercase tracking-[0.4em] mb-3">
                                            {resultData.recommendations[activeTab].brand}
                                        </h3>
                                        <h4 className={`
        ${resultData.recommendations[activeTab].why_it_matches.length > 200
                                            ? 'text-xl md:text-3xl leading-snug'
                                            : 'text-3xl md:text-4xl leading-tight'
                                        } font-serif italic text-white transition-all duration-500
      `}>
                                            {resultData.recommendations[activeTab].model}
                                        </h4>
                                        <div className="w-12 h-[1px] bg-white/20 mt-4" />
                                    </div>
                                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                                        <div className="animate-in fade-in duration-1000 delay-300" key={`desc-${activeTab}`}>
                                            <p className={`
          ${resultData.recommendations[activeTab].why_it_matches.length > 200
                                                ? 'text-xs md:text-sm'
                                                : 'text-sm md:text-base'
                                            } text-zinc-400 font-light leading-relaxed italic py-2
        `}>
                                                "{resultData.recommendations[activeTab].why_it_matches}"
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-6 mt-4">
                                    <div>
                                        <p className="text-zinc-500 text-[8px] uppercase tracking-widest font-bold">Retail Price</p>
                                        <p className="text-white font-serif italic">{resultData.recommendations[activeTab].retail_price}</p>
                                    </div>
                                    <div>
                                        <p className="text-amber-500 text-[8px] uppercase tracking-widest font-bold">Est. Market Value</p>
                                        <p className="text-white font-serif italic">{resultData.recommendations[activeTab].market_price}</p>
                                    </div>
                                </div>
                                <div className="flex-shrink-0 pt-4 border-t border-white/5">
                                    <p className="text-zinc-600 text-[8px] uppercase tracking-[0.3em] mb-3 font-bold">Alternative Perspectives</p>
                                    <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 no-scrollbar">
                                        {resultData.recommendations.map((watch: any, idx: number) => (
                                            <button
                                                key={idx}
                                                onClick={() => setActiveTab(idx)}
                                                className={`group cursor-pointer relative w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 border transition-all duration-500 overflow-hidden shrink-0 ${
                                                    activeTab === idx ? 'border-amber-500 scale-105 z-10' : 'border-white/10 opacity-40 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={watch.imageUrl}
                                                    alt={watch.model}
                                                    referrerPolicy="no-referrer"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000";
                                                    }}
                                                />
                                                {activeTab === idx && (
                                                    <div className="absolute inset-0 border-2 border-amber-500/50 pointer-events-none" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-white/5 bg-zinc-950/50 flex justify-between items-center">
                            <div className="hidden md:block">
                                <p className="text-zinc-600 text-[10px] font-light">Ref: AI-H-2026-00{activeTab + 1}</p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-full cursor-pointer md:w-auto px-8 py-3 bg-zinc-100 text-black text-[10px] font-bold uppercase tracking-widest hover:bg-amber-500 hover:text-white transition-all"
                            >
                                New Consultation
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="scroll-smooth min-h-screen bg-[#050505] text-zinc-200 font-sans selection:bg-amber-900/50 selection:text-amber-200 overflow-x-hidden">
                <style dangerouslySetInnerHTML={{
                    __html: `
          @keyframes float { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(2deg); } }
          @keyframes float-reverse { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(20px) rotate(-2deg); } }
          @keyframes pulse-glow { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 0.6; transform: scale(1.05); } }
          @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes spin-slow-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
          .animate-float { animation: float 8s ease-in-out infinite; }
          .animate-float-reverse { animation: float-reverse 10s ease-in-out infinite; }
          .animate-glow { animation: pulse-glow 6s ease-in-out infinite; }
          .animate-spin-slow { animation: spin-slow 120s linear infinite; }
          .animate-spin-slow-reverse { animation: spin-slow-reverse 90s linear infinite; }
          select option { background-color: #0a0a0a; color: #e4e4e7; }
        `}} />

                <section className="scroll-smooth relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-900/10 rounded-full blur-[120px] animate-glow pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                        <svg width="800" height="800" viewBox="0 0 100 100" className="absolute animate-spin-slow text-amber-500">
                            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.1" strokeDasharray="1 3" />
                            <line x1="50" y1="5" x2="50" y2="8" stroke="currentColor" strokeWidth="0.5" />
                        </svg>
                    </div>
                    <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-400 text-sm font-medium tracking-wide mb-8 backdrop-blur-sm">
                            <Sparkles size={16} />
                            <span>AI-Powered Horology</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-white mb-6 uppercase">
                            Find Your <br />
                            <span className="font-serif italic text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-500 to-amber-700">Masterpiece</span>
                        </h1>
                        <p className="text-lg md:text-xl text-zinc-400 font-light max-w-2xl mb-12 leading-relaxed">
                            Discover the perfect timepiece engineered to your exact specifications.
                        </p>
                        <Link
                            href="#preference-form"
                            onClick={scrollToForm}
                            className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-zinc-100 text-black rounded-full overflow-hidden transition-transform hover:scale-105 active:scale-95"
                        >
                            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-amber-200 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out"></span>
                            <span className="relative font-medium tracking-wider uppercase text-sm">Begin Consultation</span>
                            <ArrowRight size={18} className="relative group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </section>

                <section ref={formRef} id="preference-form" className="relative py-32 px-6 bg-[#0a0a0a] border-t border-white/5">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-12 text-center">
                            <h2 className="text-3xl md:text-4xl font-light text-white mb-4 uppercase tracking-wide">Watch <span className="text-amber-500 font-serif italic">Specifications</span></h2>
                            <p className="text-zinc-500 font-light italic">Configure your parameters for a tailored search.</p>
                        </div>
                        <form className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10" onSubmit={handleGenerate}>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Brand</label>
                                <input
                                    name="brand"
                                    value={filters.brand}
                                    onChange={handleChange}
                                    type="text"
                                    placeholder="e.g. Vacheron Constantin"
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 rounded-none p-4 text-zinc-200 focus:border-amber-600 outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Model</label>
                                <input
                                    name="model"
                                    value={filters.model}
                                    onChange={handleChange}
                                    type="text"
                                    placeholder="e.g. Overseas"
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 rounded-none p-4 text-zinc-200 focus:border-amber-600 outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Description</label>
                                <textarea
                                    name="description"
                                    value={filters.description}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="Describe aesthetic details, dial colors, or unique features..."
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 rounded-none p-4 text-zinc-200 focus:border-amber-600 outline-none resize-none"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Target Audience</label>
                                <select
                                    name="gender"
                                    value={filters.gender}
                                    onChange={handleChange}
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 p-4 text-zinc-200 focus:border-amber-600 outline-none appearance-none cursor-pointer"
                                >
                                    <option value="">Select Audience</option>
                                    <option value="Men">Men's Timepiece</option>
                                    <option value="Women">Women's Timepiece</option>
                                    <option value="Unisex">Unisex / Universal</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Case Diameter</label>
                                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsDiameterEnabled(!isDiameterEnabled)}>
                                        <span className="text-[10px] uppercase tracking-tighter text-zinc-500">{isDiameterEnabled ? 'Enabled' : 'Disabled'}</span>
                                        <div className={`w-8 h-4 rounded-full transition-colors relative ${isDiameterEnabled ? 'bg-amber-600' : 'bg-zinc-800'}`}>
                                            <div className={`absolute top-1 w-2 h-2 rounded-full bg-white transition-all ${isDiameterEnabled ? 'left-5' : 'left-1'}`} />
                                        </div>
                                    </div>
                                </div>
                                <div className={`transition-opacity duration-300 ${isDiameterEnabled ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                    <input
                                        name="case_diameter"
                                        type="range"
                                        min="28"
                                        max="50"
                                        step="0.5"
                                        disabled={!isDiameterEnabled}
                                        value={filters.case_diameter}
                                        onChange={handleChange}
                                        className="w-full mt-4 cursor-pointer accent-amber-500"
                                    />
                                    <div className="text-amber-500 font-serif italic text-sm mt-2">
                                        {filters.case_diameter} mm
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Case Material</label>
                                <select
                                    name="case_material"
                                    value={filters.case_material}
                                    onChange={handleChange}
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 rounded-none p-4 text-zinc-200 focus:border-amber-600 outline-none appearance-none cursor-pointer"
                                >
                                    <option value="">Select Material</option>
                                    <option value="Steel">Stainless Steel</option>
                                    <option value="Gold">Rose / Yellow / White Gold</option>
                                    <option value="Titanium">Titanium</option>
                                    <option value="Platinum">Platinum</option>
                                    <option value="Ceramic">Ceramic</option>
                                    <option value="Carbon">Carbon Fiber</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Movement</label>
                                <select
                                    name="movement"
                                    value={filters.movement}
                                    onChange={handleChange}
                                    className="w-full bg-[#0d0d0d] border border-zinc-800 rounded-none p-4 text-zinc-200 focus:border-amber-600 outline-none appearance-none cursor-pointer"
                                >
                                    <option value="">Select Movement Type</option>
                                    <option value="Automatic">Automatic</option>
                                    <option value="Manual">Manual Wind</option>
                                    <option value="Quartz">Quartz</option>
                                    <option value="Spring Drive">Spring Drive</option>
                                </select>
                            </div>
                            <div className="md:col-span-2 flex justify-center mt-12">
                                <button
                                    type="submit"
                                    className="group relative inline-flex items-center justify-center gap-3 px-16 py-6 bg-zinc-100 text-black overflow-hidden transition-all hover:scale-105 active:scale-95"
                                >
                                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-amber-200 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                                    <span className="relative font-bold tracking-[0.25em] uppercase text-xs">Generate Recommendations</span>
                                    <Sparkles size={16} className="relative group-hover:rotate-12 transition-transform" />
                                </button>
                            </div>
                        </form>
                    </div>
                </section>

                <footer className="border-t border-white/5 py-8 bg-black text-center">
                    <p className="text-xs text-zinc-600 tracking-widest uppercase font-light">
                        © {new Date().getFullYear()} AI Horology. Elevating time.
                        <span className="mx-2">|</span>
                        Created by{' '}
                        <a
                            href="https://www.linkedin.com/in/ismayilzada-mahammad/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4 hover:text-zinc-400 transition-colors"
                        >
                            maga
                        </a>
                    </p>
                </footer>
            </div>
        </>
    );
}