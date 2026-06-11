/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Zap, 
  Gauge, 
  Activity, 
  Compass, 
  Settings2, 
  Flame, 
  Shield, 
  Scale, 
  MessageSquare, 
  Phone, 
  User, 
  Check, 
  Clock, 
  ArrowRight, 
  X, 
  Lock, 
  Copy, 
  HelpCircle, 
  MapPin, 
  CheckCircle2, 
  Sparkles,
  Info
} from "lucide-react";
import { PORSCHE_MODELS, MARKETING_REPS, PorscheModel, CarColor, WheelConfig, CaliperColor } from "./data/porscheData";

export default function App() {
  // Configurator State
  const [selectedModel, setSelectedModel] = useState<PorscheModel>(PORSCHE_MODELS[0]);
  const [selectedColor, setSelectedColor] = useState<CarColor>(PORSCHE_MODELS[0].colors[0]);
  const [selectedWheel, setSelectedWheel] = useState<WheelConfig>(PORSCHE_MODELS[0].wheels[0]);
  const [selectedCaliper, setSelectedCaliper] = useState<CaliperColor>(PORSCHE_MODELS[0].calipers[0]);
  const [hasDecal, setHasDecal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"paint" | "wheels" | "brakes">("paint");

  // Chat State
  const [chatInput, setChatInput] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "model"; content: string }>>([
    { 
      role: "model", 
      content: "Selamat datang di **Porsche Experience Studio Indonesia**. Saya adalah *Porsche Intelligent Assistant* Anda. \n\nAda yang bisa saya bantu hari ini? Anda bisa menanyakan tentang spesifikasi teknis kustom, ketersediaan unit, simulasi kredit kustom, atau kustomisasi khusus **Porsche Exclusive Manufaktur**." 
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatKeyMissing, setChatKeyMissing] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("bca_va");
  const [bookingResponse, setBookingResponse] = useState<any>(null);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [paymentCompleted, setPaymentCompleted] = useState<boolean>(false);

  // Time-state for Payment countdown
  const [minutesLeft, setMinutesLeft] = useState<number>(119);
  const [secondsLeft, setSecondsLeft] = useState<number>(59);

  // Sync state if model changes
  useEffect(() => {
    setSelectedColor(selectedModel.colors[0]);
    setSelectedWheel(selectedModel.wheels[0]);
    setSelectedCaliper(selectedModel.calipers[0]);
    setHasDecal(false);
  }, [selectedModel]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Payment Countdown Timer Simulation
  useEffect(() => {
    if (bookingResponse && !paymentCompleted) {
      const interval = setInterval(() => {
        if (secondsLeft > 0) {
          setSecondsLeft(secondsLeft - 1);
        } else if (minutesLeft > 0) {
          setMinutesLeft(minutesLeft - 1);
          setSecondsLeft(59);
        } else {
          clearInterval(interval);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [bookingResponse, minutesLeft, secondsLeft, paymentCompleted]);

  // Price Calculation helper
  const calculateTotalPrice = () => {
    const decalPrice = hasDecal ? 45000000 : 0;
    return selectedModel.basePrice + selectedColor.price + selectedWheel.price + decalPrice;
  };

  // Chat message sending
  const handleSendMessage = async (customMessage?: string) => {
    const textToSend = customMessage || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    // Clear main input if not preset
    if (!customMessage) setChatInput("");

    const newHistory = [...chatHistory, { role: "user", content: textToSend }];
    setChatHistory(newHistory as any);
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory
        })
      });
      const data = await res.json();
      
      setChatHistory(prev => [...prev, { role: "model", content: data.reply }]);
      if (data.keyMissing) {
        setChatKeyMissing(true);
      }
    } catch (err) {
      setChatHistory(prev => [
        ...prev, 
        { 
          role: "model", 
          content: "Maaf, terjadi gangguan jaringan. Silakan hubungi konsultan pemasaran kami via panggilan langsung di widget Kontak Marketing." 
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Submit Booking Down Payment
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone) return;

    setIsBookingSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelName: selectedModel.name,
          colorName: selectedColor.name,
          wheelName: selectedWheel.name,
          caliperName: selectedCaliper.name,
          customerName,
          phone: customerPhone,
          paymentMethod
        })
      });
      const data = await res.json();
      if (data.success) {
        setBookingResponse(data);
        setMinutesLeft(119);
        setSecondsLeft(59);
      }
    } catch (error) {
      alert("Sistem booking sedang padat. Silakan coba kembali sesaat lagi.");
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleSimulateSuccess = () => {
    setPaymentCompleted(true);
  };

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  // Get matching icon for technical specs dynamically
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Zap": return <Zap className="w-5 h-5 text-amber-400" />;
      case "Timer": return <Clock className="w-5 h-5 text-emerald-400" />;
      case "Gauge": return <Gauge className="w-5 h-5 text-rose-500" />;
      case "Settings2": return <Settings2 className="w-5 h-5 text-blue-400" />;
      case "Flame": return <Flame className="w-5 h-5 text-red-500" />;
      case "Activity": return <Activity className="w-5 h-5 text-purple-400" />;
      case "Scale": return <Scale className="w-5 h-5 text-slate-400" />;
      case "Compass": return <Compass className="w-5 h-5 text-teal-400" />;
      case "Shield": return <Shield className="w-5 h-5 text-indigo-400" />;
      default: return <Info className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-[#f5f5f7] font-sans antialiased selection:bg-red-600 selection:text-white">
      
      {/* Decorative Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none ambient-glow"></div>
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[150px] mix-blend-screen pointer-events-none"></div>

      {/* Exquisite Top Bar */}
      <header className="border-b border-[#1b1e28] bg-[#090a0f]/90 backdrop-blur-md sticky top-0 z-30 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Agency Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 border-2 border-red-600 rounded-md flex items-center justify-center font-bold text-lg text-white bg-gradient-to-br from-neutral-900 to-[#121314] overflow-hidden group">
              <span className="group-hover:scale-110 transition-transform duration-300">P</span>
            </div>
            <div>
              <div className="tracking-[4px] font-extrabold text-sm text-white font-mono">PORSCHE</div>
              <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans flex items-center space-x-1">
                <span>Experience Studio</span>
                <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse ml-1"></span>
              </div>
            </div>
          </div>

          {/* Model Selector Pill */}
          <nav className="hidden md:flex items-center space-x-1 bg-[#12141c] p-1 rounded-full border border-[#252838]">
            {PORSCHE_MODELS.map((car) => (
              <button
                key={car.id}
                onClick={() => setSelectedModel(car)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider transition-all duration-300 ${
                  selectedModel.id === car.id 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {car.name}
              </button>
            ))}
          </nav>

          {/* Booking Shortcut Button */}
          <div className="flex items-center space-x-3">
            <div className="hidden lg:block text-right pr-2">
              <p className="text-[10.5px] text-zinc-500 uppercase tracking-widest font-mono">Pricelist OTR Jakarta</p>
              <p className="text-sm font-bold text-white font-mono tracking-tight">{formatIDR(calculateTotalPrice())}</p>
            </div>
            <button
              onClick={() => setIsBookingOpen(true)}
              className="relative overflow-hidden group px-5 py-2.5 rounded-lg bg-white text-[#090a0f] text-xs font-extrabold tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-white/5 active:bg-zinc-200"
            >
              <span className="relative z-10 flex items-center space-x-2">
                <span>Pesan Sekarang</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">

        {/* Dynamic Model Banner on Mobile */}
        <div className="md:hidden flex overflow-x-auto pb-4 mb-4 gap-2 scrollbar-none snap-x">
          {PORSCHE_MODELS.map((car) => (
            <button
              key={car.id}
              onClick={() => setSelectedModel(car)}
              className={`flex-shrink-0 snap-center px-4 py-3 rounded-xl border text-left transition-all ${
                selectedModel.id === car.id
                  ? "bg-gradient-to-r from-red-950/40 to-neutral-900 border-red-600/50 text-white"
                  : "bg-[#111218] border-[#1e212b] text-zinc-400"
              }`}
              style={{ minWidth: "180px" }}
            >
              <p className="text-[10px] text-zinc-500 uppercase tracking-tight">{car.subName}</p>
              <p className="text-xs font-bold font-mono tracking-wide">{car.name}</p>
            </button>
          ))}
        </div>

        {/* 2.5D INTERACTIVE CONFIGURATOR STAGE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* VISUALIZER FIELD (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            
            {/* Ambient Title & Sub */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 px-1">
              <div>
                <span className="px-2.5 py-1 text-[9.5px] font-bold font-mono tracking-widest text-[#f5f5f7] bg-red-950/60 border border-red-500/35 rounded-full uppercase">
                  {selectedModel.subName}
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-2.5 text-white bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                  {selectedModel.name}
                </h1>
                <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-xl">
                  &ldquo;{selectedModel.tagline}&rdquo;
                </p>
              </div>

              <div className="text-left md:text-right">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-mono">Estimasi OTR Mulai Dari</span>
                <span className="text-xl md:text-2xl font-black text-rose-500 font-mono tracking-tight">
                  {formatIDR(selectedModel.basePrice)}
                </span>
              </div>
            </div>

            {/* Interactive Visualizer Canvas Box */}
            <div className="relative bg-gradient-to-b from-[#11131c] via-[#0e0f14] to-[#090a0f] border border-[#212433] rounded-3xl overflow-hidden shadow-2xl p-4 md:p-8 flex flex-col justify-between min-h-[320px] md:min-h-[480px]">
              
              {/* Dynamic Overlay Color Light Grid */}
              <div 
                className="absolute inset-0 transition-all duration-[800ms] pointer-events-none opacity-40 mix-blend-color-burn"
                style={{ 
                  background: `radial-gradient(circle at 50% 40%, ${selectedColor.hex}55, transparent 70%)` 
                }}
              />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#282b3d] text-[10px] font-mono tracking-wider flex items-center space-x-1.5 z-10 text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: selectedColor.hex }} />
                <span>Customization Studio Active</span>
              </div>

              {/* Real-time configuration list badge */}
              <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 z-10">
                <div className="bg-black/80 backdrop-blur-md px-3 py-1 rounded-md border border-[#26283b] text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: selectedColor.hex }} />
                  <span>Paint: {selectedColor.name} ({selectedColor.type})</span>
                </div>
                <div className="bg-black/80 backdrop-blur-md px-3 py-1 rounded-md border border-[#26283b] text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full inline-block bg-zinc-600" />
                  <span>Velg: {selectedWheel.name}</span>
                </div>
                {hasDecal && (
                  <div className="bg-red-950/80 backdrop-blur-md px-3 py-1 rounded-md border border-red-700/30 text-[10px] text-rose-300 font-mono">
                    ✦ Decal Racing Active
                  </div>
                )}
              </div>

              {/* Main Car Render (Perspective view overlaid with custom glow state) */}
              <div className="relative my-auto flex items-center justify-center z-10 select-none py-6">
                
                {/* Simulated Glow Floor Shadow underneath car */}
                <div 
                  className="absolute bottom-1 w-[80%] h-10 filter blur-[20px] rounded-full opacity-60 transition-all duration-500"
                  style={{ 
                    background: `radial-gradient(ellipse, ${selectedColor.hex} 0%, transparent 70%)` 
                  }}
                />

                {/* Main Beautiful Unsplash Showcase Backdrop (Gives high realism + color vibe) */}
                <div className="relative group transition-all duration-700 transform hover:scale-[1.02] w-full max-w-lg md:max-w-2xl overflow-hidden rounded-2xl border border-neutral-800 bg-[#121318]/90">
                  <img 
                    src={selectedModel.featuredImg} 
                    alt={selectedModel.name}
                    className="w-full h-[220px] md:h-[360px] object-cover mix-blend-normal transition-all duration-500"
                    style={{
                      filter: `saturate(1.05) contrast(1.02)`
                    }}
                  />

                  {/* High Quality Intelligent overlay filters to simulate active color shift */}
                  <div 
                    className="absolute inset-0 mix-blend-color opacity-30 pointer-events-none transition-all duration-700"
                    style={{ backgroundColor: selectedColor.hex }}
                  />

                  {/* Shadow Gradient for floating elegant text */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/40 to-transparent p-4 md:p-6 flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Model Visualizer 2.5D</p>
                      <h4 className="text-sm md:text-lg font-bold text-white tracking-wide">{selectedModel.name}</h4>
                    </div>

                    <div className="flex flex-col items-end">
                      <p className="text-xs text-zinc-300 font-bold font-mono bg-black/60 px-2 py-1 rounded border border-[#2b2d3d]">
                        Warna: {selectedColor.name}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">Refleksi {selectedColor.type}</p>
                    </div>
                  </div>

                  {/* Wheel Spec Icon inside visualizer */}
                  <div className="absolute bottom-4 left-4">
                    <span className="flex items-center space-x-1 bg-black/80 px-2.5 py-1 rounded-full text-[9px] text-zinc-300 font-mono border border-zinc-800">
                      <Settings2 className="w-3 h-3 text-red-500 animate-spin-slow" />
                      <span>{selectedWheel.name.split(' (')[0]}</span>
                    </span>
                  </div>

                  {/* Caliper overlay marker */}
                  <div className="absolute top-1/2 left-1/3 flex items-center space-x-1.5 bg-black/80 border border-[#252838] p-1 px-2 rounded-full transform -translate-x-1/2 shadow-lg">
                    <span className="w-2.5 h-2.5 rounded-full block animate-pulse" style={{ backgroundColor: selectedCaliper.hex }} />
                    <span className="text-[8px] text-zinc-300 font-mono uppercase tracking-widest">{selectedCaliper.name.split(' (')[1] || "Custom"}</span>
                  </div>
                </div>

              </div>

              {/* Stage Floor and specs shortcut */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-t border-[#161821] pt-4 gap-3 z-10">
                <div className="flex items-center space-x-3 text-xs text-zinc-400 font-mono">
                  <div className="flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 text-yellow-500" />
                    <span>{selectedModel.specs[0].value}</span>
                  </div>
                  <div className="w-1.5 h-1.5 bg-[#252838] rounded-full hidden sm:block"></div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>0-100: {selectedModel.specs[1].value}</span>
                  </div>
                </div>

                <div className="text-[11px] text-zinc-400 bg-[#12141d] px-3.5 py-1.5 border border-[#222533] rounded-full flex items-center space-x-2">
                  <span className="text-zinc-500">Harga Terbuka:</span>
                  <span className="text-white font-bold font-mono">{formatIDR(calculateTotalPrice())}</span>
                </div>
              </div>
            </div>

            {/* EXPANDED DETAILED TECHNICAL SPECIFICATIONS GRID */}
            <div className="bg-[#111218] border border-[#212433] rounded-3xl p-6 md:p-8">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-1.5 h-6 bg-red-600 rounded-full" />
                <h3 className="text-lg md:text-xl font-bold tracking-tight text-white">Spesifikasi Teknis Detil</h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {selectedModel.specs.map((spec, idx) => (
                  <div 
                    key={idx} 
                    className="p-4 bg-gradient-to-br from-[#161822] to-[#12141c] rounded-2xl border border-zinc-800/40 hover:border-zinc-700/60 transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="p-2 bg-black/40 rounded-lg group-hover:scale-110 transition-transform">
                        {getIcon(spec.icon)}
                      </span>
                      <span className="text-[9px] uppercase tracking-widest text-[#29A549] font-mono bg-[#29A549]/10 px-2 py-0.5 rounded-full">
                        {spec.category}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 tracking-wider uppercase font-mono">{spec.label}</p>
                    <p className="text-sm md:text-base font-bold text-white mt-1 group-hover:text-red-500 transition-colors duration-300">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Informative disclamer */}
              <div className="mt-6 flex items-start space-x-2.5 bg-black/40 p-4 rounded-xl border border-[#1e202e] text-xs text-zinc-400">
                <Shield className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Dimensi dan performa yang tertera merupakan spesifikasi standar Porsche AG. Opsi penambahan paket <strong className="text-white">Weissach Package</strong> atau suku cadang magnesium kustom akan mempengaruhi bobot total kendaraaan, koefisien aerodis, dan catatan waktu putaran sirkuit.
                </p>
              </div>
            </div>

          </div>

          {/* CUSTOMIZER SELECTION & RETAIL INTERFACE (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col space-y-6">
            
            {/* STAGE CONFIG MODULE CARD */}
            <div className="bg-[#111218] border border-[#212433] rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              
              <div>
                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 font-mono">
                  Personalisasi Kendaraan
                </h3>

                {/* Sub configuration options headers */}
                <div className="grid grid-cols-3 gap-1 bg-black/40 border border-[#212433] rounded-xl p-1 mb-6">
                  <button
                    onClick={() => setActiveTab("paint")}
                    className={`py-2 text-[11px] font-bold tracking-wider rounded-lg transition-all ${
                      activeTab === "paint" 
                        ? "bg-[#1f2231] text-white text-shadow-sm border border-zinc-800" 
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Cat Body
                  </button>
                  <button
                    onClick={() => setActiveTab("wheels")}
                    className={`py-2 text-[11px] font-bold tracking-wider rounded-lg transition-all ${
                      activeTab === "wheels" 
                        ? "bg-[#1f2231] text-white text-shadow-sm border border-zinc-800" 
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Velg & Decal
                  </button>
                  <button
                    onClick={() => setActiveTab("brakes")}
                    className={`py-2 text-[11px] font-bold tracking-wider rounded-lg transition-all ${
                      activeTab === "brakes" 
                        ? "bg-[#1f2231] text-white text-shadow-sm border border-zinc-800" 
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Rem / Kaliper
                  </button>
                </div>

                {/* TAB 1: PAINTS */}
                {activeTab === "paint" && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-zinc-400 mb-3">Pilih Varian Cat Porsche Exclusive:</p>
                      
                      <div className="grid grid-cols-4 gap-3">
                        {selectedModel.colors.map((color) => (
                          <button
                            key={color.id}
                            onClick={() => setSelectedColor(color)}
                            className={`group relative rounded-full w-12 h-12 flex items-center justify-center border-2 transition-all p-0.5 ${
                              selectedColor.id === color.id 
                                ? "border-white scale-110 shadow-lg" 
                                : "border-transparent hover:border-zinc-700 hover:scale-105"
                            }`}
                          >
                            {/* Color Core Circle */}
                            <span 
                              className="w-full h-full rounded-full block shadow-inner"
                              style={{ backgroundColor: color.hex }}
                            />
                            {/* Color Tag Hover Popup */}
                            <span className="absolute bottom-full mb-1.5 hidden group-hover:block bg-black text-white text-[9px] font-mono whitespace-nowrap px-2 py-0.5 rounded border border-zinc-700 z-20">
                              {color.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-black/30 rounded-2xl border border-zinc-800/60 mt-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-xs font-semibold text-white">{selectedColor.name}</p>
                          <p className="text-[10px] text-zinc-500 font-mono">Tipe: {selectedColor.type}</p>
                        </div>
                        <span className="text-xs font-bold text-rose-400 font-mono">
                          {selectedColor.price === 0 ? "Default OTR" : `+ ${formatIDR(selectedColor.price)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: WHEELS & DECALS */}
                {activeTab === "wheels" && (
                  <div className="space-y-4">
                    <p className="text-xs text-zinc-400 mb-1">Set Alloy Velg Sport:</p>
                    <div className="space-y-2.5">
                      {selectedModel.wheels.map((wheel) => (
                        <button
                          key={wheel.id}
                          onClick={() => setSelectedWheel(wheel)}
                          className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex justify-between items-center ${
                            selectedWheel.id === wheel.id 
                              ? "bg-[#1c1e2a] border-red-600 text-white font-semibold" 
                              : "bg-black/20 border-zinc-800/80 hover:bg-[#121319] text-zinc-400"
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className={`w-2 h-2 rounded-full block ${selectedWheel.id === wheel.id ? "bg-red-500" : "bg-transparent"}`} />
                            <span className="max-w-[180px] break-words">{wheel.name}</span>
                          </div>
                          <span className="font-mono text-[10.5px] text-zinc-300">
                            {wheel.price === 0 ? "Standard" : `+${formatIDR(wheel.price)}`}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Decal Options (For models support decals like 911 GT3 RS) */}
                    {selectedModel.hasDecalOption && (
                      <div className="mt-5 pt-4 border-t border-[#1e202d]">
                        <p className="text-xs text-zinc-400 mb-2.5">Opsi Karakter Track:</p>
                        <label className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-zinc-800 hover:border-zinc-700 cursor-pointer transition-all">
                          <div className="flex items-center space-x-2.5">
                            <input 
                              type="checkbox" 
                              checked={hasDecal}
                              onChange={() => setHasDecal(!hasDecal)}
                              className="accent-red-600 w-4 h-4 rounded"
                            />
                            <div>
                              <p className="text-xs font-semibold text-white">GT3 RS Lateral Decals</p>
                              <p className="text-[10px] text-zinc-500">Stiker olahraga balap resmi samping body</p>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-rose-400">+ Rp 45.000.000</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: CALIPERS */}
                {activeTab === "brakes" && (
                  <div className="space-y-4">
                    <p className="text-xs text-zinc-400">Pilihan Kaliper Sistem Pengereman:</p>
                    
                    <div className="space-y-2.5">
                      {selectedModel.calipers.map((caliper) => (
                        <button
                          key={caliper.id}
                          onClick={() => setSelectedCaliper(caliper)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between ${
                            selectedCaliper.id === caliper.id 
                              ? "bg-[#1c1e2a] border-red-500 text-white font-semibold" 
                              : "bg-black/20 border-zinc-800/80 hover:bg-[#121319] text-zinc-400"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-5 h-5 rounded-md flex items-center justify-center border border-zinc-700" style={{ backgroundColor: caliper.hex }}>
                              <span className="text-[8px] text-black font-extrabold">P</span>
                            </span>
                            <div>
                              <p className="font-semibold">{caliper.name}</p>
                              <p className="text-[10px] text-zinc-500">Kategori: {caliper.type}</p>
                            </div>
                          </div>
                          {selectedCaliper.id === caliper.id && <Check className="w-4 h-4 text-red-500" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* ESTIMATED SUMMARY LIST */}
              <div className="mt-8 pt-6 border-t border-[#1f2231] space-y-3">
                <div className="flex justify-between text-xs text-zinc-500 font-mono">
                  <span>Model Base:</span>
                  <span>{formatIDR(selectedModel.basePrice)}</span>
                </div>
                {selectedColor.price > 0 && (
                  <div className="flex justify-between text-xs text-zinc-500 font-mono">
                    <span>Catbody ({selectedColor.name}):</span>
                    <span>+{formatIDR(selectedColor.price)}</span>
                  </div>
                )}
                {selectedWheel.price > 0 && (
                  <div className="flex justify-between text-xs text-zinc-500 font-mono">
                    <span>Pelek ({selectedWheel.name.split(' (')[0]}):</span>
                    <span>+{formatIDR(selectedWheel.price)}</span>
                  </div>
                )}
                {hasDecal && (
                  <div className="flex justify-between text-xs text-zinc-500 font-mono">
                    <span>Decal GT3 RS Sport:</span>
                    <span>+Rp 45.000.000</span>
                  </div>
                )}

                <div className="p-3 bg-red-950/20 rounded-xl border border-red-500/15 flex justify-between items-center mt-4">
                  <div>
                    <span className="text-[10px] text-[#ffbfbf] uppercase font-mono tracking-wider font-extrabold block">TOTAL ESTIMASI OTR</span>
                    <span className="text-[9px] text-zinc-400">Termasuk VAT & PPNBM</span>
                  </div>
                  <span className="text-base md:text-lg font-black text-white font-mono tracking-tight">
                    {formatIDR(calculateTotalPrice())}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setIsBookingOpen(true)}
                    className="w-full bg-red-650 hover:bg-red-600 text-white font-bold text-xs py-3.5 px-4 rounded-xl transition-all shadow-md shadow-red-900/30 active:scale-95 text-center flex items-center justify-center space-x-2"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Booking OTR & Slot Produksi</span>
                  </button>
                  <p className="text-[9.5px] text-center text-zinc-500 font-mono">
                    Uang jaminan refund aman Rp 100.000.000 untuk penguncian kuota alokasi.
                  </p>
                </div>
              </div>

            </div>

            {/* MARKETING DIRECT REPS DETAILS */}
            <div className="bg-[#111218] border border-[#212433] rounded-3xl p-6">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 font-mono flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-rose-500" />
                <span>Kontak Layanan Pemasaran</span>
              </h3>

              <div className="space-y-4">
                {MARKETING_REPS.map((rep, idx) => (
                  <div 
                    key={idx} 
                    className="p-3 bg-black/40 rounded-2xl border border-zinc-800/80 flex items-start space-x-3.5 group hover:border-zinc-700 transition-all"
                  >
                    <img 
                      src={rep.avatar} 
                      alt={rep.name}
                      className="w-12 h-12 rounded-xl object-cover filter brightness-95 grayscale" 
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-white tracking-wide truncate">{rep.name}</h4>
                        <span className="flex items-center space-x-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                          <span className="text-[8px] text-green-400 font-mono">Online</span>
                        </span>
                      </div>
                      <p className="text-[9px] text-zinc-400 font-mono mt-0.5">{rep.role}</p>
                      
                      <div className="flex items-center space-x-1.5 mt-1">
                        <MapPin className="w-3 h-3 text-zinc-500 flex-shrink-0" />
                        <span className="text-[9.5px] text-zinc-500 truncate font-sans">{rep.location}</span>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <a 
                          href={`https://wa.me/${rep.phone.replace(/[^0-9]/g, "")}?text=Halo%20${encodeURIComponent(rep.name)},%20saya%20tertarik%20dengan%20Porsche%20${encodeURIComponent(selectedModel.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-[9px] font-bold rounded-lg transition-all"
                        >
                          WhatsApp
                        </a>
                        <a 
                          href={`mailto:${rep.email}`}
                          className="px-2.5 py-1.5 bg-black hover:bg-neutral-900 border border-zinc-800 text-zinc-300 text-[9px] rounded-lg text-center"
                        >
                          Email
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </section>

        {/* AI PORSCHE DIGITAL CONSULTANT INTEGRATION (Full-width below showcase) */}
        <section className="mt-12 bg-gradient-to-r from-[#11131c] to-[#0d0e14] border border-[#212433] rounded-3xl p-6 md:p-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sales Consultant Brief */}
            <div className="lg:col-span-4 flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 text-[9px] font-bold font-mono tracking-widest text-emerald-400 bg-emerald-950/40 border border-emerald-950 rounded-full uppercase inline-block mb-3">
                  AI CONSULTANT ACTIVE
                </span>
                <h3 className="text-xl md:text-2xl font-bold tracking-tight text-white font-sans">
                  Porsche Intelligent Assistant
                </h3>
                <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed">
                  Layanan kecerdasan buatan Porsche untuk menjawab detail spesifikasi teknis, kalkulasi kredit, custom paket aksesoris Exclusive Manufaktur, ataupun detail legalitas OTR Indonesia.
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-black/40 border border-zinc-800/80">
                  <p className="text-[11px] text-zinc-500 font-serif italic leading-relaxed">
                    &ldquo;Konsultan kami dilatih menggunakan standar data manual pabrik Porsche AG untuk menyajikan rincian konfigurator paling mutakhir.&rdquo;
                  </p>
                </div>
              </div>

              <div className="mt-6 md:mt-0">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Pertanyaan Sering Diajukan:</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <button 
                    onClick={() => handleSendMessage(`Berapa cicilan untuk Porsche ${selectedModel.name}?`)}
                    className="text-[10px] text-zinc-300 hover:text-white bg-[#1a1c27] hover:bg-[#252839] border border-[#2a2d3e] px-3 py-1.5 rounded-lg text-left"
                  >
                    ✏️ Simulasi cicilan {selectedModel.name}
                  </button>
                  <button 
                    onClick={() => handleSendMessage(`Apa saja yang didapat di paket Weissach Package?`)}
                    className="text-[10px] text-zinc-300 hover:text-white bg-[#1a1c27] hover:bg-[#252839] border border-[#2a2d3e] px-3 py-1.5 rounded-lg text-left"
                  >
                    ✏️ Detail Weissach Package
                  </button>
                  <button 
                    onClick={() => handleSendMessage(`Bagaimana dengan sistem pengisian baterai 800V Taycan Turbo S di Indonesia?`)}
                    className="text-[10px] text-zinc-300 hover:text-white bg-[#1a1c27] hover:bg-[#252839] border border-[#2a2d3e] px-3 py-1.5 rounded-lg text-left"
                  >
                    ✏️ Charging Taycan di RI
                  </button>
                </div>
              </div>
            </div>

            {/* Chat Interactive Box */}
            <div className="lg:col-span-8 flex flex-col h-[400px] border border-[#252837] rounded-2xl bg-[#090a0f] overflow-hidden">
              
              {/* Header Box Status */}
              <div className="bg-[#12141c] p-3.5 border-b border-[#202334] flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse block" />
                  <span className="text-xs font-bold text-white tracking-wide">Live Porsche AI Consultant</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">Model: Gemini 3.5 Flash</span>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {chatHistory.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl p-4.5 text-xs md:text-sm leading-relaxed ${
                        msg.role === "user" 
                          ? "bg-red-650 text-white rounded-br-none font-medium ml-4"
                          : "bg-[#141622] text-zinc-100 rounded-bl-none border border-zinc-800 mr-4"
                      }`}
                    >
                      {/* Standard conversion of double asterisks to bold text in react */}
                      <p className="whitespace-pre-line">
                        {msg.content.split("**").map((part, i) => (
                          i % 2 === 1 ? <strong key={i} className="text-[#ffffff] font-extrabold">{part}</strong> : part
                        ))}
                      </p>
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#141622] text-zinc-450 border border-zinc-800 rounded-2xl rounded-bl-none p-4 text-xs flex items-center space-x-2">
                      <span className="inline-block w-2- h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
                      <span className="inline-block w-2- h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
                      <span className="inline-block w-2- h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
                      <span className="text-zinc-400 ml-1">Konsultan mengetik...</span>
                    </div>
                  </div>
                )}
                
                {chatKeyMissing && (
                  <div className="p-3 bg-amber-950/20 rounded-xl border border-amber-550/30 text-[11px] text-amber-300 mt-2 flex items-start space-x-2">
                    <span className="text-base">💡</span>
                    <div>
                      <strong>Tips Pengembang:</strong> Hubungi dengan AI seutuhnya aktif setelah Anda mendefinisikan kunci rahasia <strong>GEMINI_API_KEY</strong> di Secrets panel kanan atas aplikasi. Layanan chat sekarang menggunakan penjelasan pra-konfigurasi.
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 bg-[#111218] border-t border-[#212433] flex items-center gap-2">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage();
                  }}
                  placeholder="Ketik pertanyaan untuk Porsche AI Consultant Anda disini..."
                  className="flex-1 bg-black text-xs md:text-sm text-white rounded-xl py-3 px-4 focus:outline-none border border-zinc-800 focus:border-red-650"
                  disabled={isChatLoading}
                />
                <button
                  onClick={() => handleSendMessage()}
                  className="bg-white hover:bg-zinc-200 text-[#090a0f] text-xs font-bold py-3 px-5 rounded-xl transition-all disabled:opacity-50"
                  disabled={isChatLoading || !chatInput.trim()}
                >
                  Kirim
                </button>
              </div>

            </div>

          </div>
        </section>

      </main>

      {/* SECURE PAYMENT & BOOKING SLOT MODAL */}
      {isBookingOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          
          <div className="bg-[#0e1017] border border-[#25283a] rounded-3xl max-w-xl w-full text-left overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="bg-[#12141c] p-6 border-b border-[#212436] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-red-950/60 p-2.5 rounded-lg border border-red-500/30">
                  <Lock className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-bold text-white tracking-wide">Pemesanan & Alokasi Slot Porsche</h3>
                  <p className="text-[10px] text-zinc-400 font-mono text-shadow-sm">Sistem Transaksi Aman Terenkripsi</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsBookingOpen(false);
                  setBookingResponse(null);
                  setPaymentCompleted(false);
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto max-h-[80vh] space-y-6">
              
              {!bookingResponse ? (
                // STEP 1: Enter form details
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-zinc-800/80">
                    <p className="text-[11px] text-zinc-400 uppercase tracking-widest font-mono">Ringkasan Konfigurator:</p>
                    <div className="mt-2 text-xs space-y-1 text-zinc-200">
                      <p>🚙 Model: <strong className="text-white">{selectedModel.name}</strong> ({selectedModel.subName})</p>
                      <p>🎨 Exterior: <strong className="text-white">{selectedColor.name}</strong> ({selectedColor.type})</p>
                      <p>🛞 Pelek: <strong className="text-white">{selectedWheel.name}</strong></p>
                      <p>🛑 Kaliper: <strong className="text-white">{selectedCaliper.name.split(' (')[0]}</strong></p>
                      {hasDecal && <p>✦ Opsi: <strong className="text-white">GT3 RS Lateral Decals</strong></p>}
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-zinc-900 flex justify-between items-center">
                      <span className="text-xs text-zinc-400">Total Harga OTR:</span>
                      <span className="text-sm font-bold text-red-400 font-mono">{formatIDR(calculateTotalPrice())}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Nama Lengkap Pemesan (Sesuai KTP)</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-500" />
                      <input 
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Raden Satria"
                        className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:border-red-600 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Nomor Telepon / WhatsApp</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-zinc-500" />
                      <input 
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Contoh: 08119113xxx"
                        className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:border-red-600 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Pilih Bank Pembayaran Down Payment</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "bca_va", name: "BCA Virtual Account", code: "BCA" },
                        { id: "mandiri_va", name: "Mandiri Bill Payment", code: "Mandiri" },
                        { id: "bni_va", name: "BNI Virtual Account", code: "BNI" },
                        { id: "permata_va", name: "Permata Virtual Account", code: "Permata" },
                      ].map((bank) => (
                        <button
                          type="button"
                          key={bank.id}
                          onClick={() => setPaymentMethod(bank.id)}
                          className={`p-3 text-left rounded-xl border text-xs flex justify-between items-center transition-all ${
                            paymentMethod === bank.id 
                              ? "bg-[#1f2231] border-red-600 text-white font-bold" 
                              : "bg-black/40 border-zinc-800 hover:bg-neutral-900 text-zinc-400"
                          }`}
                        >
                          <span>{bank.name}</span>
                          <span className="text-[9px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300">{bank.code}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-orange-950/20 border border-orange-600/20 text-xs text-orange-200">
                    <p className="leading-snug">
                      <strong>Ketentuan Refund:</strong> Booking Fee sebesar Rp 100.000.000 dijamin aman dan sepenuhnya bersifat 100% refundable jika pemesan membatalkan pesanan sebelum penandatanganan SPK resmi di Porsche Centre terdekat.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isBookingSubmitting || !customerName || !customerPhone}
                    className="w-full mt-4 bg-white hover:bg-zinc-200 text-[#090a0f] font-bold text-xs py-3.5 px-4 rounded-xl transition-all shadow-md active:scale-95 text-center flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {isBookingSubmitting ? (
                      <span>Memproses Pengajuan...</span>
                    ) : (
                      <>
                        <span>Minta Kode Virtual Account Segera</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                // STEP 2: Payment Details with copyable Virtual Account
                <div className="space-y-6">
                  
                  {paymentCompleted ? (
                    // PAYMENT SUCCESS PANEL
                    <div className="py-6 text-center space-y-4 animate-fade-in">
                      <div className="w-16 h-16 bg-emerald-950/60 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-white">Pembayaran Booking Berhasil Diterima</h4>
                        <p className="text-xs text-zinc-400 mt-1">ID Transaksi: {bookingResponse.bookingId}</p>
                      </div>

                      <div className="bg-black/40 p-4 rounded-2xl border border-zinc-800 text-left text-xs max-w-sm mx-auto space-y-2">
                        <div className="flex justify-between border-b border-zinc-900 pb-2">
                          <span className="text-zinc-500">Nama Pembayar:</span>
                          <span className="text-white font-semibold">{customerName}</span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-2">
                          <span className="text-zinc-500">Model Porsche:</span>
                          <span className="text-white font-semibold">{selectedModel.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Uang Jaminan:</span>
                          <span className="text-white font-bold text-emerald-400">Rp 100.000.000</span>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        Representatif Porsche (Adrian Satya / Clarissa Wijaya) akan menghubungi nomor seluler Anda (<strong className="text-white">{customerPhone}</strong>) dalam waktu 1x24 jam untuk verifikasi dokumen dan pengiriman tanda terima resmi fisik ke alamat Anda.
                      </p>

                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setIsBookingOpen(false);
                            setBookingResponse(null);
                            setPaymentCompleted(false);
                          }}
                          className="px-6 py-2.5 bg-[#1a1c27] text-white text-xs font-bold rounded-xl hover:bg-zinc-800 border border-zinc-800 transition-all"
                        >
                          Kembali Ke Showroom
                        </button>
                      </div>
                    </div>
                  ) : (
                    // PAYMENT PENDING & INSTRUCTIONS
                    <div className="space-y-4">
                      
                      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 text-center">
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">BATAS WAKTU PEMBAYARAN</p>
                        <div className="text-2xl font-black text-rose-500 font-mono tracking-wider mt-1">
                          {String(minutesLeft).padStart(2, "0")}:{String(secondsLeft).padStart(2, "0")}
                        </div>
                        <p className="text-[9.5px] text-zinc-500 mt-1">Segera transfer sebelum jam {bookingResponse.expiryTime}</p>
                      </div>

                      <div className="p-4 bg-[#141621] border border-zinc-800/80 rounded-2xl">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Virtual Account Number ({paymentMethod.toUpperCase().replace("_VA", "")})</p>
                            <p className="text-xl font-mono font-bold text-white mt-1 select-all">{bookingResponse.virtualAccountNumber}</p>
                          </div>
                          <button
                            onClick={() => handleCopyCode(bookingResponse.virtualAccountNumber)}
                            className="p-2 bg-black hover:bg-neutral-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-all flex items-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">{copiedText ? "Tersalin" : "Salin"}</span>
                          </button>
                        </div>

                        <div className="mt-4 pt-4 border-t border-zinc-900 flex justify-between items-center text-xs">
                          <span className="text-zinc-500">Nilai Transfer Booking Fee:</span>
                          <span className="text-lg font-black text-white font-mono">Rp 100.000.000</span>
                        </div>
                      </div>

                      {/* Simulation Helpers for testing the safe transaction */}
                      <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-600/30 space-y-3">
                        <div className="flex items-center space-x-2 text-teal-400">
                          <Sparkles className="w-4 h-4 animate-spin-slow" />
                          <h5 className="text-xs font-bold">Simulator Pembayaran Virtual Account (Sandbox)</h5>
                        </div>
                        <p className="text-[11px] text-teal-300">
                          Anda sedang berada di lingkungan demo studio. Anda dapat melakukan simulasi pemicu keberhasilan pembayaran down payment ini instan dengan mengeklik tombol di bawah ini.
                        </p>
                        <button
                          type="button"
                          onClick={handleSimulateSuccess}
                          className="w-full bg-teal-650 hover:bg-teal-600 text-white font-bold py-2.5 rounded-lg text-[10.5px] transition-all tracking-wide"
                        >
                          ✓ Simulasikan Pembayaran Berhasil Instan
                        </button>
                      </div>

                      {/* Standard Step instructions */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Instruksi Pembayaran Singkat:</p>
                        <ol className="text-xs text-zinc-400 list-decimal list-inside space-y-1.5 leading-relaxed bg-black/35 p-4 rounded-xl border border-zinc-900">
                          <li>Buka Aplikasi mobile banking m-banking Anda.</li>
                          <li>Pilih menu <strong className="text-white">Transfer &gt; Virtual Account</strong>.</li>
                          <li>Masukkan kode Virtual Account diatas sesuai instruksi bank.</li>
                          <li>Pastikan nominal transfer tertera tepat <strong className="text-white">Rp 100.000.000</strong> dengan tujuan <strong className="text-white">PORSCHE STUDIO BOOKING</strong>.</li>
                          <li>Konfirmasi transaksi Anda & status akan langsung terverifikasi otomatis.</li>
                        </ol>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* Decorative footer */}
      <footer className="bg-[#07080b] border-t border-[#12131b] py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex justify-center space-x-4">
            <span className="text-xs text-zinc-500 font-mono">911 GT3 RS</span>
            <span className="text-zinc-700 font-mono">|</span>
            <span className="text-xs text-zinc-500 font-mono">Taycan Turbo S</span>
            <span className="text-zinc-700 font-mono">|</span>
            <span className="text-xs text-zinc-500 font-mono">Cayenne Turbo E-Hybrid</span>
          </div>
          <p className="text-xs text-zinc-650 max-w-2xl mx-auto leading-relaxed">
            Aplikasi Pemesanan Porsche Indonesia. © 2026 Porsche Experience Studio Centre Jakarta. Porsche, Porsche Crest, dan 911 merupakan merek dagang terdaftar dari Dr. Ing. h.c. F. Porsche AG.
          </p>
          <div className="text-[10px] text-zinc-700 font-mono">
            Timezone: UTC 2026-06-11
          </div>
        </div>
      </footer>

    </div>
  );
}
