import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Users,
  User
} from "lucide-react";
import freeYogaMatImg from "../assets/free_yoga_mat.jpg";

const PRICING_DATA = {
  india: {
    currencySymbol: "₹",
    currencyCode: "INR",
    trial: {
      amount: 199,
      classes: 1,
      description: "1-on-1 trial session via live Zoom with a certified trainer before taking any long-term plan."
    },
    individual: {
      title: "1 Participant (Individual)",
      subtitle: "Personalised 1-on-1 attention with a dedicated Yoga Teacher",
      plans: [
        {
          duration: "1 Month",
          months: 1,
          basePrice: 12000,
          fullPayment: 7500,
          discount: "37% Off",
          monthlyOptionTotal: 7500,
          installments: [
            { month: "Month 1", amount: 7500 }
          ],
          classesCount: 12,
          popular: false
        },
        {
          duration: "3 Months",
          months: 3,
          basePrice: 36000,
          fullPayment: 20700,
          discount: "42% Off",
          monthlyOptionTotal: 22500,
          installments: [
            { month: "Month 1", amount: 11250 },
            { month: "Month 2", amount: 11250 }
          ],
          classesCount: 36,
          popular: true
        },
        {
          duration: "6 Months",
          months: 6,
          basePrice: 72000,
          fullPayment: 39600,
          discount: "45% Off",
          monthlyOptionTotal: 44000,
          installments: [
            { month: "Month 1", amount: 11000 },
            { month: "Month 2", amount: 11000 },
            { month: "Month 3", amount: 11000 },
            { month: "Month 4", amount: 11000 }
          ],
          classesCount: 72,
          popular: false
        }
      ]
    },
    group_2_5: {
      title: "Small Groups (Batches of 8–12)",
      subtitle: "Live Yoga | Small Batches of 8–12 | Expert Guidance",
      plans: [
        {
          duration: "1 Month",
          months: 1,
          basePrice: null,
          fullPayment: 1500,
          discount: null,
          monthlyOptionTotal: 1500,
          installments: [
            { month: "Month 1", amount: 1500 }
          ],
          classesCount: 12,
          inclusionsText: "12 Yoga Classes",
          popular: false
        },
        {
          duration: "3 Months",
          months: 3,
          basePrice: 4500,
          fullPayment: 4200,
          discount: "Save ₹300 • Recommended ★",
          monthlyOptionTotal: 4500,
          installments: [
            { month: "Month 1", amount: 1500 },
            { month: "Month 2", amount: 1500 },
            { month: "Month 3", amount: 1500 }
          ],
          classesCount: 36,
          inclusionsText: "36 Yoga Classes, 1 Dietician Session, 1 Special Yoga Demo",
          extraInclusions: ["1 Dietician Session", "1 Special Yoga Demo"],
          popular: true
        },
        {
          duration: "6 Months",
          months: 6,
          basePrice: 9000,
          fullPayment: 8000,
          discount: "Save ₹1,000 • Recommended ★",
          monthlyOptionTotal: 9000,
          installments: [
            { month: "Month 1", amount: 1500 },
            { month: "Month 2", amount: 1500 },
            { month: "Month 3", amount: 1500 },
            { month: "Month 4", amount: 1500 },
            { month: "Month 5", amount: 1500 },
            { month: "Month 6", amount: 1500 }
          ],
          classesCount: 72,
          inclusionsText: "72 Yoga Classes, 2 Dietician Sessions, 2 Special Yoga Demos",
          extraInclusions: ["2 Dietician Sessions", "2 Special Yoga Demos"],
          popular: true
        }
      ]
    }
  },
  international: {
    currencySymbol: "$",
    currencyCode: "USD",
    trial: {
      amount: 10,
      classes: 1,
      description: "1-on-1 trial session via live Zoom with a certified trainer before taking any long-term plan."
    },
    individual: {
      title: "1 Participant (Individual)",
      subtitle: "Personalised 1-on-1 attention with a dedicated Yoga Teacher",
      plans: [
        {
          duration: "1 Month",
          months: 1,
          basePrice: null,
          fullPayment: 200,
          discount: null,
          monthlyOptionTotal: 200,
          installments: [
            { month: "Month 1", amount: 200 }
          ],
          classesCount: 12,
          popular: false
        },
        {
          duration: "3 Months",
          months: 3,
          basePrice: null,
          fullPayment: 525,
          discount: "Save $35 vs Monthly",
          monthlyOptionTotal: 560,
          installments: [
            { month: "Month 1", amount: 280 },
            { month: "Month 2", amount: 280 }
          ],
          classesCount: 36,
          popular: true
        },
        {
          duration: "6 Months",
          months: 6,
          basePrice: null,
          fullPayment: 950,
          discount: "Save $110 vs Monthly",
          monthlyOptionTotal: 1060,
          installments: [
            { month: "Month 1", amount: 265 },
            { month: "Month 2", amount: 265 },
            { month: "Month 3", amount: 265 },
            { month: "Month 4", amount: 265 }
          ],
          classesCount: 72,
          popular: false
        }
      ]
    },
    group_2_5: {
      title: "Small Groups (Batches of 8–12)",
      subtitle: "Live Yoga | Small Batches of 8–12 | Expert Guidance",
      plans: [
        {
          duration: "1 Month",
          months: 1,
          basePrice: null,
          fullPayment: 60,
          discount: null,
          monthlyOptionTotal: 60,
          installments: [
            { month: "Month 1", amount: 60 }
          ],
          classesCount: 12,
          inclusionsText: "12 Yoga Classes",
          popular: false
        },
        {
          duration: "3 Months",
          months: 3,
          basePrice: 180,
          fullPayment: 160,
          discount: "Save $20 • Recommended ★",
          monthlyOptionTotal: 180,
          installments: [
            { month: "Month 1", amount: 60 },
            { month: "Month 2", amount: 60 },
            { month: "Month 3", amount: 60 }
          ],
          classesCount: 36,
          inclusionsText: "36 Yoga Classes, 1 Dietician Session, 1 Special Yoga Demo",
          extraInclusions: ["1 Dietician Session", "1 Special Yoga Demo"],
          popular: true
        },
        {
          duration: "6 Months",
          months: 6,
          basePrice: 360,
          fullPayment: 300,
          discount: "Save $60 • Recommended ★",
          monthlyOptionTotal: 360,
          installments: [
            { month: "Month 1", amount: 60 },
            { month: "Month 2", amount: 60 },
            { month: "Month 3", amount: 60 },
            { month: "Month 4", amount: 60 },
            { month: "Month 5", amount: 60 },
            { month: "Month 6", amount: 60 }
          ],
          classesCount: 72,
          inclusionsText: "72 Yoga Classes, 2 Dietician Sessions, 2 Special Yoga Demos",
          extraInclusions: ["2 Dietician Sessions", "2 Special Yoga Demos"],
          popular: true
        }
      ]
    }
  }
};

const YogaCarePricing = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [region, setRegion] = useState("india"); // "india" | "international"
  const [participantType, setParticipantType] = useState(
    searchParams.get("type") === "group_2_5" ? "group_2_5" : "individual"
  );

  useEffect(() => {
    const qType = searchParams.get("type");
    if (qType === "group_2_5" || qType === "individual") {
      setParticipantType(qType);
    }
  }, [searchParams]);

  const currentRegionData = PRICING_DATA[region];
  const currentGroupData = currentRegionData[participantType];
  const symbol = currentRegionData.currencySymbol;
  const registrationRoute =
    participantType === "group_2_5" ? "/yogacare/small-groups" : "/yogacare/one-to-one";

  const handleRegisterClick = () => {
    navigate(registrationRoute);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8F5] via-[#F4F9EE] to-[#EAF3DE] text-[#1C2623] py-10 px-4 md:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Navigation & Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate(registrationRoute)}
            className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-gray-600 hover:text-[#3B6D11] bg-white/80 hover:bg-white border border-gray-200 px-4 py-2 rounded-xl transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#3B6D11]" /> Back to YogaCare Registration
          </button>

          <button
            onClick={handleRegisterClick}
            className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-white bg-[#3B6D11] hover:bg-[#2d540d] px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
          >
            Book Your Slot Now <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 bg-[#EAF3DE] text-[#3B6D11] text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-[#a3c97a]/30">
            <Sparkles className="w-3.5 h-3.5" /> Pricing Plans 
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-[#27500a] tracking-tight leading-tight">
            YogaCare Pricing Plans
          </h1>
        </div>

        {/* Region & Group Switcher Controls */}
        <div className="bg-white rounded-2xl p-3.5 md:p-4 border border-gray-100 shadow-lg w-fit max-w-full mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4">
            
            {/* Region Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                1. Select Location / Currency
              </label>
              <div className="inline-flex items-center gap-1.5 bg-[#FAF8F5] p-1 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setRegion("india")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    region === "india"
                      ? "bg-[#3B6D11] text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>🇮🇳</span> India (₹ INR)
                </button>
                <button
                  type="button"
                  onClick={() => setRegion("international")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    region === "international"
                      ? "bg-[#3B6D11] text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>🌍</span> Out of India ($ USD)
                </button>
              </div>
            </div>

            {/* Participant Type Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                2. Select Group Size
              </label>
              <div className="inline-flex items-center gap-1.5 bg-[#FAF8F5] p-1 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setParticipantType("individual")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    participantType === "individual"
                      ? "bg-[#3B6D11] text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <User className="w-3.5 h-3.5 shrink-0" /> 1 Participant (1-on-1)
                </button>
                <button
                  type="button"
                  onClick={() => setParticipantType("group_2_5")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    participantType === "group_2_5"
                      ? "bg-[#3B6D11] text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" /> Small Groups (8–12)
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Pricing Cards Comparison Grid */}
        <div className="space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-black text-gray-900">
              {currentGroupData.title} Membership Options
            </h2>
            <p className="text-xs md:text-sm text-gray-500">
              {currentGroupData.subtitle} • 12 classes per month
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {currentGroupData.plans.map((plan, idx) => {
              const fullAmt = `${symbol}${plan.fullPayment.toLocaleString()}`;
              const baseAmt = plan.basePrice ? `${symbol}${plan.basePrice.toLocaleString()}` : null;

              return (
                <div
                  key={idx}
                  className={`bg-white rounded-3xl p-6 border transition-all duration-300 shadow-md flex flex-col justify-between relative ${
                    plan.popular
                      ? "border-[#3B6D11] ring-2 ring-[#3B6D11]/20 shadow-xl scale-102"
                      : "border-gray-200 hover:shadow-lg"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#3B6D11] text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow-sm">
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Header */}
                    <div className="border-b border-gray-100 pb-2 text-center">
                      <h3 className="text-xl font-black text-gray-900 mb-0!" style={{ marginBottom: 0 }}>
                        {plan.duration}
                      </h3>
                    </div>

                    {/* One-Time Payment Price Box */}
                    <div className="bg-[#FAFDF6] border border-[#a3c97a]/40 rounded-2xl p-4 text-center space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-[11px] font-extrabold text-[#3B6D11] uppercase tracking-wider">
                          One-Time Payment
                        </span>
                        {plan.discount && (
                          <span className="bg-[#EAF3DE] text-[#3B6D11] text-[10px] font-black px-2.5 py-0.5 rounded-full border border-[#3B6D11]/20">
                            {plan.discount}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-center gap-2">
                        {baseAmt && (
                          <span className="text-gray-400 line-through text-sm md:text-base font-semibold">
                            {baseAmt}
                          </span>
                        )}
                        <span className="text-3xl md:text-4xl font-black text-[#27500a]">
                          {fullAmt}
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-500 font-medium">
                        Full payment for {plan.duration} - {plan.classesCount} live classes
                      </p>
                      {plan.months === 6 && (
                        <div className="mt-1 flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100 border-2 border-amber-400 rounded-xl p-2 shadow-xs text-left">
                          <img
                            src={freeYogaMatImg}
                            alt="Free 6mm Anti-Slip Yoga Mat"
                            className="w-10 h-12 object-contain rounded-lg bg-white p-0.5 border border-amber-200 shrink-0"
                          />
                          <span className="text-[11px] font-black text-amber-950 leading-snug">
                            🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Features list */}
                    <div className="space-y-2 pt-2 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#3B6D11] shrink-0" />
                        <span className="font-semibold text-gray-800">{plan.classesCount} live classes 45 min duration</span>
                      </div>
                      {plan.months === 6 && (
                        <div className="flex items-center gap-2 bg-amber-50/90 border border-amber-200 rounded-lg p-2">
                          <Check className="w-3.5 h-3.5 text-[#3B6D11] shrink-0" />
                          <span className="font-extrabold text-amber-950 leading-snug">
                            🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)
                          </span>
                        </div>
                      )}
                      {plan.extraInclusions && plan.extraInclusions.map((inc, incIdx) => (
                        <div key={incIdx} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#3B6D11] shrink-0" />
                          <span className="font-semibold text-[#27500a]">{inc}</span>
                        </div>
                      ))}
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#3B6D11] shrink-0" />
                        <span>Live classes on Zoom & direct teacher interaction</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#3B6D11] shrink-0" />
                        <span>Certified & experienced Yoga expert</span>
                      </div>
                    </div>
                  </div>

                  {/* Plan CTA */}
                  <div className="pt-5">
                    <button
                      onClick={handleRegisterClick}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        plan.popular
                          ? "bg-[#3B6D11] hover:bg-[#2d540d] text-white shadow-md shadow-[#3B6D11]/20"
                          : "bg-[#EAF3DE] hover:bg-[#d4edbc] text-[#27500a]"
                      }`}
                    >
                      Book Your Plan <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default YogaCarePricing;
