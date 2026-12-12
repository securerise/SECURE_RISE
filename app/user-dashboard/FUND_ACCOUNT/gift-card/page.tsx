"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Upload,
  Globe,
  DollarSign,
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Camera,
  FileText,
  Smartphone,
  ShoppingBag,
  Gamepad2,
  Gift,
  ChevronRight,
} from "lucide-react";

// ─── DESIGN TOKENS (near-black cards + dark-green glow from the top edge) ────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PRIMARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-emerald-400/30 " +
  "bg-[#0d3b2e] text-emerald-100 font-bold text-sm transition-all duration-200 cursor-pointer " +
  "hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground outline-none transition-all " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "placeholder:text-muted-foreground/60 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// ─── Types ────────────────────────────────────────────────────────────────────
interface GiftCardRecord {
  _id: string;
  cardType: string;
  country: string;
  amount: number;
  currency: string;
  code: string;
  status: "pending_review" | "processing" | "approved" | "rejected";
  createdAt: string;
  userId: string;
}

const GIFT_CARD_TYPES = [
  { name: "Apple", image: "https://i.postimg.cc/FzxYYWzf/apple.jpg" },
  { name: "Xbox", image: "https://i.postimg.cc/hGxPJyZH/XBOX.jpg" },
  { name: "Amazon", image: "https://i.postimg.cc/K8j1Y52S/amazon.jpg" },
  { name: "Steam", image: "https://i.postimg.cc/VNb5qL58/Steam.jpg" },
  { name: "Razer Gold", image: "https://i.postimg.cc/W1d4VbG3/Razer-Gold.jpg" },
  { name: "Google Play", image: "https://i.postimg.cc/3RXRqSg2/Google-Play.jpg" },
];

const COUNTRIES = [
  { name: "USA", currency: "USD", flag: "🇺🇸" },
  { name: "UK", currency: "GBP", flag: "🇬🇧" },
  { name: "Canada", currency: "CAD", flag: "🇨🇦" },
  { name: "Australia", currency: "AUD", flag: "🇦🇺" },

  { name: "Germany", currency: "EUR", flag: "🇩🇪" },
  { name: "France", currency: "EUR", flag: "🇫🇷" },
  // { name: "Netherlands", currency: "EUR", flag: "🇳🇱" },
  { name: "Italy", currency: "EUR", flag: "🇮🇹" },
  { name: "Spain", currency: "EUR", flag: "🇪🇸" },

  { name: "Ireland", currency: "EUR", flag: "🇮🇪" },
  // { name: "Switzerland", currency: "CHF", flag: "🇨🇭" },
  { name: "Sweden", currency: "SEK", flag: "🇸🇪" },

  { name: "UAE", currency: "AED", flag: "🇦🇪" },

  { name: "Japan", currency: "JPY", flag: "🇯🇵" },
  { name: "Singapore", currency: "SGD", flag: "🇸🇬" },

];

const STEP_LABELS = ["Card Type", "Country", "Amount", "Upload", "Code"];

const GiftCardPage = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCardType, setSelectedCardType] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [amount, setAmount] = useState("");
  const [cardCode, setCardCode] = useState("");
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const [backImage, setBackImage] = useState<File | null>(null);
  const [giftCards, setGiftCards] = useState<GiftCardRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [usdAmount, setUsdAmount] = useState<number | null>(null);
  const [converting, setConverting] = useState(false);

  useEffect(() => {
    fetchGiftCards();
  }, []);

  useEffect(() => {
    const convertToUSD = async () => {
      if (!amount || !selectedCountry) {
        setUsdAmount(null);
        return;
      }

      const currency = getSelectedCountryData()?.currency || 'USD';
      const numAmount = parseFloat(amount);

      if (isNaN(numAmount) || numAmount <= 0) {
        setUsdAmount(null);
        return;
      }

      if (currency === 'USD') {
        setUsdAmount(numAmount);
        return;
      }

      setConverting(true);
      try {
        const response = await fetch(`/api/currency-convert?amount=${numAmount}&from=${currency}`);
        const data = await response.json();
        if (data.success) {
          setUsdAmount(data.usdAmount);
        }
      } catch (error) {
        console.error('Currency conversion error:', error);
      } finally {
        setConverting(false);
      }
    };

    convertToUSD();
  }, [amount, selectedCountry]);

  const fetchGiftCards = async () => {
    try {
      const userResponse = await fetch("/api/user/info");
      if (!userResponse.ok) { setLoading(false); return; }
      const userData = await userResponse.json();
      if (!userData.success || !userData.user) { setLoading(false); return; }
      const user = userData.user;
      const response = await fetch(`/api/user-dashboard/gift-card?userId=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setGiftCards(data.giftCards || []);
      }
    } catch (error) {
      console.error("Error fetching gift cards:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalApproved = giftCards
    .filter((card) => card.status === "approved")
    .reduce((acc, curr) => acc + curr.amount, 0);

  const getStatusStyles = (status: string) => {
    switch (status) {
      case "approved":
        return { icon: <CheckCircle2 className="w-3 h-3 text-emerald-500" />, text: "text-emerald-500", label: "Approved" };
      case "rejected":
        return { icon: <XCircle className="w-3 h-3 text-red-500" />, text: "text-red-500", label: "Rejected" };
      case "processing":
        return { icon: <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />, text: "text-blue-500", label: "Processing" };
      default:
        return { icon: <Clock className="w-3 h-3 text-amber-500" />, text: "text-amber-500", label: "Pending" };
    }
  };

  const handleFrontImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFrontImage(file);
  };

  const handleBackImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setBackImage(file);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedCardType !== "";
      case 2: return selectedCountry !== "";
      case 3: return amount !== "" && parseFloat(amount) > 0 && !converting && usdAmount !== null;
      case 4: return frontImage !== null && backImage !== null;
      case 5: return cardCode !== "";
      default: return false;
    }
  };

  const nextStep = () => { if (canProceed() && currentStep < 5) setCurrentStep(currentStep + 1); };
  const prevStep = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };
  const getSelectedCountryData = () => COUNTRIES.find((c) => c.name === selectedCountry);

  return (
    <div className="w-full pt-4 md:pt-8">
          <div className="max-w-7xl mx-auto space-y-6 mb-5 lg:mb-0">

            {/* ── Page Header ─────────────────────────────────────────── */}
            <section className="space-y-1.5">
              <h1 className="text-2xl md:text-2xl font-extrabold tracking-tight leading-none flex items-center gap-4 text-foreground">
                Gift Card Deposit
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Gift className={`w-4 h-4 ${ACCENT}`} />
                Secure gift card verification system
              </p>
            </section>

            {/* ── Progress Bar ─────────────────────────────────────────── */}
            <div className={`${CARD} p-5`}>
              <div className="flex items-center">
                {STEP_LABELS.map((label, i) => {
                  const step = i + 1;
                  const isActive = currentStep === step;
                  const isDone = currentStep > step;
                  return (
                    <React.Fragment key={step}>
                      <div className="flex flex-col items-center gap-1.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black transition-all shrink-0 ${
                          isDone ? "bg-emerald-500 text-white" :
                          isActive ? "bg-[#0d3b2e] text-emerald-100 ring-4 ring-emerald-400/20" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : step}
                        </div>
                        <p className={`text-[9px] font-black uppercase tracking-widest hidden sm:block ${
                          isActive ? "text-foreground" : isDone ? ACCENT : "text-muted-foreground"
                        }`}>
                          {label}
                        </p>
                      </div>
                      {step < 5 && (
                        <div className={`flex-1 h-0.5 mx-2 mb-3 sm:mb-[1.2rem] transition-all ${
                          currentStep > step ? "bg-emerald-500" : "bg-muted"
                        }`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* ── Main Layout ──────────────────────────────────────────── */}
            <div className="flex flex-col lg:flex-row gap-5">

              {/* Left: Step Form */}
              <div className="flex-1">
                <div className={`${CARD} p-5 md:p-7`}>

                  {/* Step header pill */}
                  <div className={`${TILE} inline-flex items-center gap-2 px-3 py-1.5 mb-5`}>
                    <div className="w-4 h-4 rounded-full bg-[#0d3b2e] text-emerald-100 text-[9px] font-black flex items-center justify-center">
                      {currentStep}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      {STEP_LABELS[currentStep - 1]}
                    </span>
                  </div>

                  {/* ── Step 1: Card Type ── */}
                  {currentStep === 1 && (
                    <div className="space-y-3">
                      <p className="text-xs font-black uppercase tracking-tight">Select your gift card type</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
  {GIFT_CARD_TYPES.map((card) => {
    const isSelected = selectedCardType === card.name;

    return (
      <button
        key={card.name}
        onClick={() => setSelectedCardType(card.name)}
        className={`relative flex items-center justify-between gap-3 overflow-hidden cursor-pointer px-4 py-2 rounded-xl border transition-all duration-200 ${
          isSelected
            ? "border-emerald-500/40 bg-emerald-900/10 ring-1 ring-emerald-400/20 dark:border-emerald-400/30 dark:bg-[#0d3b2e]"
            : "border-border bg-muted/20 hover:border-emerald-400/30 hover:bg-emerald-500/5 dark:border-white/[0.08] dark:bg-white/[0.02]"
        }`}
      >
        {/* Left Content */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo */}
          <div
            className={`w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shrink-0 ${
              isSelected
                ? "bg-background/10 ring-1 ring-background/10"
                : "bg-muted"
            }`}
          >
            <img
              src={card.image}
              alt={card.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Name */}
          <p
            className={`text-xs font-black uppercase tracking-tight text-left leading-tight ${
              isSelected ? ACCENT : "text-foreground"
            }`}
          >
            {card.name}
          </p>
        </div>

        {/* Check */}
        {isSelected && (
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${ACCENT}`} />
        )}
      </button>
    );
  })}
</div>
                    </div>
                  )}

                  {/* ── Step 2: Country ── */}
                  {currentStep === 2 && (
                    <div className="space-y-3">
                      <p className="text-xs font-black uppercase tracking-tight">Select card region</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {COUNTRIES.map((country) => {
                          const isSelected = selectedCountry === country.name;
                          return (
                            <button
                              key={country.name}
                              onClick={() => setSelectedCountry(country.name)}
                              className={`flex items-center justify-between cursor-pointer px-4 py-3.5 rounded-2xl border transition-all duration-200 ${
                                isSelected
                                  ? "border-emerald-500/40 bg-emerald-900/10 ring-1 ring-emerald-400/20 dark:border-emerald-400/30 dark:bg-[#0d3b2e]"
                                  : "border-border bg-muted/20 hover:border-emerald-400/30 hover:bg-emerald-500/5 dark:border-white/[0.08] dark:bg-white/[0.02]"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-xl">{country.flag}</span>
                                <div className="text-left">
                                  <p className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? ACCENT : "text-muted-foreground"}`}>
                                    {country.currency}
                                  </p>
                                  <p className={`text-xs font-black uppercase tracking-tight ${isSelected ? ACCENT : "text-foreground"}`}>
                                    {country.name}
                                  </p>
                                </div>
                              </div>
                              {isSelected && <CheckCircle2 className={`w-3.5 h-3.5 ${ACCENT} shrink-0`} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ── Step 3: Amount ── */}
                  {currentStep === 3 && (
                    <div className="space-y-3">
                      <p className="text-xs font-black uppercase tracking-tight">Enter the card Amount</p>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground pointer-events-none z-10">
                          {getSelectedCountryData()?.currency || "USD"}
                        </span>
                        <input
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className={`${INPUT} p-3 pl-14 text-sm font-black tracking-tight`}
                          placeholder="0.00"
                        />
                      </div>

                      {/* USD Conversion Display */}
                      {usdAmount && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <DollarSign className={`w-4 h-4 ${ACCENT}`} />
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                              USD Value
                            </span>
                          </div>
                          <div className="text-right">
                            {converting ? (
                              <Loader2 className={`w-4 h-4 ${ACCENT} animate-spin`} />
                            ) : (
                              <span className={`text-sm font-black ${ACCENT}`}>
                                ${usdAmount.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                        Enter the exact denomination printed on the card
                      </p>
                    </div>
                  )}

                  {/* ── Step 4: Upload ── */}
                  {currentStep === 4 && (
                    <div className="space-y-3">
                      <p className="text-xs font-black uppercase tracking-tight">Upload card images</p>
                      
                      {/* Front and Back Image Upload in Flex Layout */}
                      <div className="flex gap-3">
                        {/* Front Image */}
                        <div className="flex-1">
                          <input type="file" id="frontImage" accept="image/*" onChange={handleFrontImageUpload} className="hidden" />
                          <label htmlFor="frontImage" className="cursor-pointer block">
                            <div className={`border-2 border-dashed rounded-2xl overflow-hidden transition-all h-40 ${
                              frontImage ? "border-emerald-400/50 bg-emerald-500/5" : "border-border bg-muted/10 hover:border-emerald-400/40 hover:bg-emerald-500/5"
                            }`}>
                              {frontImage ? (
                                <div className="w-full h-full relative">
                                  <img 
                                    src={URL.createObjectURL(frontImage)} 
                                    alt="Front preview" 
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 opacity-0 hover:opacity-100 transition-opacity">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                                    <p className="text-[10px] font-black text-white">Front Uploaded</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6">
                                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                    <Upload className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <div className="text-center">
                                    <p className="text-[10px] font-black text-foreground">Front Image</p>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">Upload front</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </label>
                        </div>

                        {/* Back Image */}
                        <div className="flex-1">
                          <input type="file" id="backImage" accept="image/*" onChange={handleBackImageUpload} className="hidden" />
                          <label htmlFor="backImage" className="cursor-pointer block">
                            <div className={`border-2 border-dashed rounded-2xl overflow-hidden transition-all h-40 ${
                              backImage ? "border-emerald-400/50 bg-emerald-500/5" : "border-border bg-muted/10 hover:border-emerald-400/40 hover:bg-emerald-500/5"
                            }`}>
                              {backImage ? (
                                <div className="w-full h-full relative">
                                  <img 
                                    src={URL.createObjectURL(backImage)} 
                                    alt="Back preview" 
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 opacity-0 hover:opacity-100 transition-opacity">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                                    <p className="text-[10px] font-black text-white">Back Uploaded</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6">
                                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                    <Upload className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <div className="text-center">
                                    <p className="text-[10px] font-black text-foreground">Back Image</p>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">Upload back</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {["Full card visible", "readable code", "No blur or crop", "Good lighting"].map((req) => (
                          <div key={req} className={`${TILE} flex items-center gap-1.5 px-3 py-2`}>
                            <CheckCircle2 className="w-3 h-3 text-muted-foreground shrink-0" />
                            <span className="text-[10px] font-black uppercase tracking-tight text-muted-foreground">{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Step 5: Code ── */}
                  {currentStep === 5 && (
                    <div className="space-y-4">
                      <p className="text-xs font-black uppercase tracking-tight">Enter the card code</p>
                      <input
                        type="text"
                        value={cardCode}
                        onChange={(e) => setCardCode(e.target.value.toUpperCase())}
                        className={`${INPUT} p-3 text-sm font-black tracking-[0.2em] text-center`}
                        placeholder="XXXX-XXXX-XXXX"
                        maxLength={19}
                      />
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest text-center">
                        Enter exactly as shown on the card
                      </p>

                      {/* Review summary */}
                      <div className="bg-[#0d3b2e] text-emerald-50 rounded-3xl p-4 space-y-2.5 relative overflow-hidden border border-emerald-400/20">
                        <Gift className="absolute -right-4 -top-4 w-16 h-16 text-emerald-300 opacity-10" />
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-200/60 mb-2">Submission Summary</p>
                        {[
                          { label: "Card Type", value: selectedCardType },
                          { label: "Region", value: `${selectedCountry} · ${getSelectedCountryData()?.currency}` },
                          { label: "Amount", value: `${getSelectedCountryData()?.currency} ${amount}` },
                          { label: "Code", value: cardCode || "—" },
                        ].map(({ label, value }) => (
                          <div key={label} className="flex items-center justify-between border-b border-emerald-400/15 pb-2 last:border-0 last:pb-0">
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200/50">{label}</span>
                            <span className="text-xs font-black tracking-tight">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Navigation Buttons ── */}
                  <div className="flex gap-3 mt-6">
                    {currentStep > 1 && (
                      <button
                        onClick={prevStep}
                        className={`${SECONDARY_BTN} flex-1 py-3`}
                      >
                        Back
                      </button>
                    )}
                    {currentStep < 5 ? (
                      <button
                        onClick={nextStep}
                        disabled={!canProceed()}
                        className={`${PRIMARY_BTN} flex-1 py-3`}
                      >
                        {converting && currentStep === 3 ? (
                          <>
                            Loading <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          </>
                        ) : (
                          <>
                            Continue <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={async () => {
                          if (!canProceed()) return;
                          
                          // Convert images to base64 and store in sessionStorage
                          let frontImageData = '';
                          let backImageData = '';
                          
                          if (frontImage) {
                            frontImageData = await new Promise<string>((resolve) => {
                              const reader = new FileReader();
                              reader.onloadend = () => resolve(reader.result as string);
                              reader.readAsDataURL(frontImage);
                            });
                          }
                          
                          if (backImage) {
                            backImageData = await new Promise<string>((resolve) => {
                              const reader = new FileReader();
                              reader.onloadend = () => resolve(reader.result as string);
                              reader.readAsDataURL(backImage);
                            });
                          }
                          
                          // Store image data in sessionStorage
                          sessionStorage.setItem('giftCardFrontImage', frontImageData);
                          sessionStorage.setItem('giftCardBackImage', backImageData);
                          
                          const params = new URLSearchParams({
                            cardType: selectedCardType,
                            country: selectedCountry,
                            amount: amount,
                            currency: getSelectedCountryData()?.currency || 'USD',
                            code: cardCode,
                          });
                          
                          router.push(`/user-dashboard/FUND_ACCOUNT/gift-card/submit?${params.toString()}`);
                        }}
                        disabled={!canProceed()}
                        className={`${PRIMARY_BTN} flex-1 py-3.5`}
                      >
                        Submit <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Right Sidebar ────────────────────────────────────────── */}
              <div className="w-full lg:w-[340px] space-y-4">

                {/* Total Value Card */}
                <div className={`${CARD} p-5 relative overflow-hidden group`}>
                  <Gift className="absolute -right-4 -top-4 w-20 h-20 text-emerald-400 opacity-[0.06]" />
                  <div className={`inline-flex w-fit rounded-full p-2.5 mb-3 ${GREEN_TILE}`}>
                    <Gift className={`w-5 h-5 ${ACCENT}`} />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground mb-1 relative z-10">
                    Total Approved Value
                  </p>
                  <h3 className={`text-3xl font-extrabold tracking-tight ${ACCENT} relative z-10`}>
                    {getSelectedCountryData()?.currency || "$"}
                    {totalApproved.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </h3>
                  <p className="text-[10px] font-semibold text-muted-foreground mt-1 relative z-10">
                    Lifetime approved deposits
                  </p>
                </div>

                {/* History */}
                <div className={`${CARD} p-4 md:p-5 space-y-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gift className={`w-4 h-4 ${ACCENT}`} />
                      <p className="text-sm font-bold text-foreground">
                        Card History
                      </p>
                    </div>
                    {giftCards.length > 5 && (
                      <Link
                        href="/user-dashboard/FUND_ACCOUNT/gift-card/history"
                        className={`text-xs font-semibold ${ACCENT} hover:underline`}
                      >
                        View all
                      </Link>
                    )}
                  </div>

                  <div className="space-y-2">
                    {loading ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin mx-auto mb-2" />
                        <p className="text-[10px] font-black uppercase tracking-widest">Loading...</p>
                      </div>
                    ) : giftCards.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <div className={`mx-auto mb-3 h-12 w-12 rounded-full ${GREEN_TILE} flex items-center justify-center`}>
                          <Gift className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-xs">No submissions yet</p>
                      </div>
                    ) : (
                      giftCards.map((card, index) => {
                        // Hide items beyond 5th on desktop (lg:hidden), show all on mobile
                        const isHiddenOnDesktop = index >= 5;
                        const style = getStatusStyles(card.status);
                        const formattedDate = new Date(card.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        });
                        return (
                          <div
                            key={card._id}
                            className={`${TILE} ${isHiddenOnDesktop ? 'lg:hidden' : ''} flex px-4 py-3 items-center justify-between hover:border-emerald-400/30 transition-all`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-full ${GREEN_TILE} shrink-0`}>
                                <Gift className={`w-4 h-4 ${ACCENT}`} />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-foreground">
                                  {card.cardType}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {formattedDate}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-sm font-black tracking-tight ${ACCENT}`}>
                                +{card.currency} {card.amount.toLocaleString()}
                              </p>
                              <div className="flex items-center justify-end gap-1 mt-0.5">
                                {style.icon}
                                <p className={`text-[10px] font-bold uppercase tracking-wider ${style.text}`}>
                                  {style.label}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

    </div>
  );
};

export default GiftCardPage;