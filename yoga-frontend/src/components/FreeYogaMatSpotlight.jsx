import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Layers,
  ShieldCheck,
  Droplets,
  Sparkles,
  CheckCircle2,
  User,
  Users,
  Award,
  Briefcase
} from "lucide-react";
import freeYogaMatImg from "../assets/free_yoga_mat.jpg";

const QUALIFYING_PATHS = [
  {
    id: "membership-12",
    tabLabel: "12M Membership",
    badge: "Best Value • Daily Live Yoga",
    title: "12 Months Live Membership",
    subtitle: "7 flexible daily slots (5:00 AM – 7:30 PM) + 3 Dietician Webinars + 3 Yoga Demos",
    priceHighlight: "₹3,099",
    ctaLabel: "Claim Free Mat on 12M Plan",
    route: "/price",
    icon: Award,
  },
  {
    id: "yogacare-1on1",
    tabLabel: "6M YogaCare (1-on-1)",
    badge: "Personalised 1-on-1 Therapy",
    title: "6 Months YogaCare One-to-One",
    subtitle: "72 personal live sessions (45 mins) tailored to your health goal & schedule",
    priceHighlight: "₹39,600",
    ctaLabel: "Claim Free Mat on 1-on-1",
    route: "/yogacare/one-to-one",
    icon: User,
  },
  {
    id: "yogacare-group",
    tabLabel: "6M YogaCare (Groups)",
    badge: "Small Batches (8–12) • Save ₹1,000",
    title: "6 Months YogaCare Small Groups",
    subtitle: "72 Live Classes + 2 Dietician Sessions + 2 Special Yoga Demos on Zoom",
    priceHighlight: "₹8,000",
    ctaLabel: "Claim Free Mat on Small Groups",
    route: "/yogacare/small-groups",
    icon: Users,
  },
];

const MAT_HOTSPOTS = [
  {
    id: "thickness",
    label: "6mm Cushioning",
    detail: "High-density 6mm thickness protects knees, elbows & spine on hard floors without losing stability.",
    icon: Layers,
  },
  {
    id: "grip",
    label: "Anti-Slip Surface",
    detail: "Double-sided textured mandala grip keeps your posture grounded through every flow and balance pose.",
    icon: ShieldCheck,
  },
  {
    id: "sweat",
    label: "Sweat-Resistant",
    detail: "Moisture-repellent, easy-wipe surface built for comfortable daily yoga sessions.",
    icon: Droplets,
  },
  {
    id: "carry",
    label: "Carry Strap Included",
    detail: "Lightweight ~650g roll-up design with included carry strap for effortless storage and travel.",
    icon: Briefcase,
  },
];

function getOfferCountdown() {
  const now = new Date();
  let targetYear = now.getFullYear();
  let target = new Date(`${targetYear}-01-26T23:59:59+05:30`);
  if (now > target) {
    target = new Date(`${targetYear + 1}-01-26T23:59:59+05:30`);
  }
  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const FreeYogaMatSpotlight = () => {
  const navigate = useNavigate();
  const [activePathIdx, setActivePathIdx] = useState(0);
  const [activeSpecId, setActiveSpecId] = useState("thickness");
  const [countdown, setCountdown] = useState(getOfferCountdown);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getOfferCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentPath = QUALIFYING_PATHS[activePathIdx];
  const currentSpec = MAT_HOTSPOTS.find((s) => s.id === activeSpecId) || MAT_HOTSPOTS[0];
  const CurrentPathIcon = currentPath.icon;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-8 md:py-12 max-w-7xl mx-auto">
      <div
        className="relative overflow-hidden rounded-[2rem] text-[#1D4735] shadow-xl border border-[#DCE6D5]"
        style={{
          background:
            "linear-gradient(135deg, #FAF8EF 0%, #F5F2E6 52%, #EDF1E3 100%)",
        }}
      >
        {/* Soft Botanical Sage Halos matching poster background */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#DCEAD7]/70 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 right-8 -translate-y-1/2 w-[26rem] h-[26rem] rounded-full bg-[#D9E8D3]/75 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#E8DFCF]/60 blur-3xl" />
        {/* Subtle Paper Grain / Dot Texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, rgba(29, 71, 53, 0.08) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 lg:p-12">
          {/* Left Column: Offer Copy + Interactive Plan Switcher */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top Offer Pill & Countdown */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-[#D9785F] text-white text-xs font-black px-4 py-1.5 rounded-full shadow-sm tracking-wide">
                🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)
              </span>

              <div className="inline-flex items-center gap-1.5 bg-[#DCEAD7] border border-[#C3DAB9] px-3 py-1.5 rounded-full text-[11px] font-extrabold text-[#1D4735] tabular-nums shadow-xs">
                <Clock className="w-3.5 h-3.5 text-[#568B5F]" />
                <span>
                  Ends in {countdown.days}d : {String(countdown.hours).padStart(2, "0")}h :{" "}
                  {String(countdown.minutes).padStart(2, "0")}m : {String(countdown.seconds).padStart(2, "0")}s
                </span>
              </div>
            </div>

            {/* Bold Editorial Heading */}
            <div className="space-y-2.5">
              <h2 className="text-[26px]! sm:text-4xl lg:text-[40px] font-black tracking-tight leading-[1.15] text-[#1D4735]">
                Roll Out Your Practice with a{" "}
                <span className="text-[#6F2A3B]">
                  FREE 6mm Yoga Mat
                </span>
              </h2>
              <p className="text-[#3C4F43] text-sm sm:text-base max-w-2xl leading-relaxed font-medium">
                Enroll in <strong className="text-[#1D4735]">12-Month Membership</strong> or{" "}
                <strong className="text-[#1D4735]">6-Month YogaCare Plan</strong> before{" "}
                <strong className="text-[#6F2A3B]">26 Jan 2027</strong> and get a premium 6mm anti-slip Yoga Mat.
              </p>
            </div>

            {/* Interactive Qualifying Plan Switcher */}
            <div className="space-y-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4735]/85 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#568B5F]" /> Select and Unlock your free yoga mat:
              </div>

              <div className="flex flex-wrap gap-2">
                {QUALIFYING_PATHS.map((item, idx) => {
                  const isActive = activePathIdx === idx;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePathIdx(idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer border ${
                        isActive
                          ? "bg-[#1D4735] text-white border-[#1D4735] shadow-md scale-[1.02]"
                          : "bg-white/85 text-[#1D4735] border-[#D4E2CD] hover:bg-[#DCEAD7]/70"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.tabLabel}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Plan Preview Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPath.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/95 backdrop-blur-md border border-[#DCE6D5] rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-[#DCEAD7] text-[#1D4735] border border-[#C3DAB9] px-2.5 py-0.5 rounded-full">
                        <CurrentPathIcon className="w-3 h-3" /> {currentPath.badge}
                      </span>
                      <span className="text-xs font-black text-[#D9785F]">
                        Starting {currentPath.priceHighlight}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#1D4735] !mb-0" style={{ color: "#1D4735", marginBottom: 0 }}>
                      {currentPath.title}
                    </h3>
                    <p className="text-xs text-[#4C5F53] leading-relaxed">
                      {currentPath.subtitle}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1D4735] bg-[#EAF3E5] px-2.5 py-1 rounded-lg pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#568B5F] shrink-0" />
                      Includes 🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(currentPath.route)}
                    className="shrink-0 bg-[#568B5F] hover:bg-[#43724B] text-white font-black text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{currentPath.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Interactive Mat Showcase Pedestal */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-sm bg-white rounded-3xl p-4 sm:p-5 shadow-xl border border-[#DCE6D5] text-gray-900 relative">
              {/* Floating Value Ribbon */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="bg-[#DCEAD7] text-[#1D4735] text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                  Navy Blue • 6mm Thick
                </span>
                <span className="bg-[#D9785F] text-white text-[10px] font-black px-2.5 py-1 rounded-full">
                  FREE GIFT
                </span>
              </div>

              {/* Animated Floating Product Image */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.04, rotate: -1 }}
                className="relative bg-white rounded-2xl p-2 flex items-center justify-center overflow-hidden cursor-pointer"
                onClick={() => navigate(currentPath.route)}
              >
                <div className="pointer-events-none absolute inset-0 bg-radial from-[#DCEAD7]/50 via-transparent to-transparent" />
                <img
                  src={freeYogaMatImg}
                  alt="Free 6mm Anti-Slip Yoga Mat (Navy Blue)"
                  className="h-52 sm:h-60 w-auto object-contain relative z-10 drop-shadow-md"
                />
              </motion.div>

              {/* Interactive Spec Chips */}
              <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {MAT_HOTSPOTS.map((spec) => {
                    const SpecIcon = spec.icon;
                    const isSelected = activeSpecId === spec.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onMouseEnter={() => setActiveSpecId(spec.id)}
                        onClick={() => setActiveSpecId(spec.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-[#1D4735] text-white border-[#1D4735] shadow-xs"
                            : "bg-[#F6F5EE] text-[#3C4F43] border-[#DCE6D5] hover:bg-[#DCEAD7] hover:text-[#1D4735]"
                        }`}
                      >
                        <SpecIcon className="w-3 h-3" />
                        {spec.label}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-center text-[#4C5F53] font-medium min-h-[32px] px-1 leading-snug">
                  {currentSpec.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FreeYogaMatSpotlight;
