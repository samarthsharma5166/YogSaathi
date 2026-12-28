import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  User,
  Mail,
  Phone,
  ArrowRight,
  ArrowLeft,
  Lock,
  ShieldCheck,
  CreditCard,
  CheckCircle,
  HelpCircle,
  Clock,
  Home,
  Tv,
  Globe,
  Users,
  ExternalLink
} from "lucide-react";
import CustomPhoneInput from "../components/CustomPhoneInput";
import { YOGA_CARE_PLANS, YOGA_CARE_PROGRAMS } from "../config/yogaCarePlans.js";
import { createYogaCareRegistration, verifyYogaCarePayment } from "../services/api.js";
import SEO from "../components/SEO";
import freeYogaMatImg from "../assets/free_yoga_mat.jpg";

const YogaCare = ({ participantMode = "individual" }) => {
  const isSmallGroup = participantMode === "group_2_5";
  const navigate = useNavigate();

  // Wizard Steps:
  // 0: Program overview and selections (Hero / Intro / Benefits / Program Selection)
  // 1: User Info
  // 2: Plan Selection and Checkout
  // 3: Success Screen
  const [step, setStep] = useState(0);

  // Form State
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    region: "india", // default based on initial selection or auto-detect if desired
    participantType: participantMode // fixed per page ("individual" or "group_2_5")
  });
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  // Loading States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(""); // "creating_order", "awaiting_payment", "verifying", "success", "failed"
  const [paymentDetails, setPaymentDetails] = useState(null);

  // Sync mode when switching between One-to-One and Small Groups routes
  useEffect(() => {
    setFormData((prev) => ({ ...prev, participantType: participantMode }));
    setStep(0);
    setSelectedPlanId(null);
    setPaymentStatus("");
    setIsSubmitting(false);
  }, [participantMode]);

  // Reset page position on step change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // Step 1 Validation
  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
  };

  const proceedToStep2 = () => {
    if (!selectedProgram) {
      toast.error("Please select a YogaCare programme to continue.");
      return;
    }
    setStep(1);
  };

  // Step 2 Validation
  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const proceedToStep3 = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    const trimmedEmail = formData.email.trim();
    if (trimmedEmail && !/\S+@\S+\.\S+/.test(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!formData.phone || formData.phone.length < 10) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    // Auto-detect region based on phone number prefix
    const phoneClean = formData.phone.replace(/\D/g, "");
    const isIndian = phoneClean.startsWith("91") || phoneClean.length === 10;
    const detectedRegion = isIndian ? "india" : "international";

    setFormData((prev) => ({
      ...prev,
      region: detectedRegion
    }));

    setStep(2);
  };

  // Get active plans based on region & group type
  const activePlansConfig = YOGA_CARE_PLANS[formData.region]?.[formData.participantType] || {};

  // Formatted Pricing options
  const planOptions = Object.keys(activePlansConfig).map((key) => {
    const p = activePlansConfig[key];
    return {
      id: key,
      ...p
    };
  });

  const handleCheckout = async () => {
    if (!selectedPlanId) {
      toast.error("Please select a pricing plan.");
      return;
    }

    setIsSubmitting(true);
    setPaymentStatus("creating_order");

    try {
      const cleanEmail = formData.email.trim();
      const payload = {
        programId: selectedProgram.id,
        participantType: participantMode,
        region: formData.region,
        planId: selectedPlanId,
        name: formData.name.trim(),
        email: cleanEmail,
        phone: formData.phone
      };

      const response = await createYogaCareRegistration(payload);
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || "Failed to initialize registration order.");
      }

      const orderData = response.data;
      setPaymentStatus("awaiting_payment");

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "YogSaathi YogaCare",
        description: `${selectedProgram.name} - ${selectedPlanId} plan`,
        order_id: orderData.orderId,
        prefill: {
          name: formData.name.trim(),
          ...(cleanEmail ? { email: cleanEmail } : {}),
          contact: formData.phone
        },
        theme: {
          color: "#3B6D11"
        },
        handler: async function (paymentResponse) {
          setPaymentStatus("verifying");
          try {
            const verifyRes = await verifyYogaCarePayment({
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_signature: paymentResponse.razorpay_signature
            });

            if (verifyRes.data && verifyRes.data.success) {
              setPaymentDetails(verifyRes.data.registration);
              setPaymentStatus("success");
              setIsSubmitting(false);
              setStep(3);
              toast.success("Payment successful!");
            } else {
              setPaymentStatus("failed");
              setIsSubmitting(false);
              toast.error("Payment verification failed.");
            }
          } catch (err) {
            console.error(err);
            setPaymentStatus("failed");
            setIsSubmitting(false);
            toast.error("Error verifying payment.");
          }
        },
        modal: {
          ondismiss: function () {
            setPaymentStatus("failed");
            setIsSubmitting(false);
            toast.error("Payment cancelled.");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.error || error.response?.data?.message || error.message || "Failed to initiate payment. Please try again.";
      toast.error(errMsg);
      setPaymentStatus("failed");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8F5] via-[#F4F9EE] to-[#EAF3DE] text-[#1C2623] py-12 px-4 md:px-8 font-sans">
      <SEO
        title={
          isSmallGroup
            ? "YogaCare Small Groups (Batches of 8–12) | YogSaathi"
            : "YogaCare One-to-One (Individual) Yoga Therapy | YogSaathi"
        }
        description={
          isSmallGroup
            ? "Live interactive small group YogaCare batches (8–12 participants) with expert yoga guidance, dietician sessions, and special yoga demos."
            : "Personalized 1-on-1 online yoga therapy for back pain, diabetes, hypertension, weight management, and lifestyle health conditions."
        }
        canonical={isSmallGroup ? "/yogacare/small-groups" : "/yogacare/one-to-one"}
        keywords="yoga therapy, personalized yoga, online yoga care, small group yoga, one to one yoga, YogSaathi yoga care"
      />
      <div className="max-w-6xl mx-auto">

        {/* Step Indicator */}
        {step < 3 && (
          <div className="mb-8 max-w-xl mx-auto">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
              <span className={step === 0 ? "text-[#3B6D11]" : ""}>1. Select Programme</span>
              <span className={step === 1 ? "text-[#3B6D11]" : ""}>2. Your Details</span>
              <span className={step === 2 ? "text-[#3B6D11]" : ""}>3. Plan & Payment</span>
            </div>
            <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2 relative overflow-hidden">
              <div
                className="bg-[#3B6D11] h-full transition-all duration-300"
                style={{ width: `${(step + 1) * 33.33}%` }}
              ></div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 0: Landing Content & Program Selection */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12"
            >
              {/* Hero Banner */}
              <div className="text-center space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2">
                 
                  <button
                    onClick={() => navigate(`/yogacare/pricing?type=${participantMode}`)}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAFDF6] text-[#3B6D11] text-xs font-bold px-3 py-1 rounded-full border border-[#a3c97a] transition shadow-xs cursor-pointer"
                  >
                    <span>💳</span> Full Pricing & Installment Guide <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-[#27500a] leading-tight">
                  {isSmallGroup
                    ? "YOGACARE PROGRAM SMALL GROUPS"
                    : "YOGACARE ONE-TO-ONE (INDIVIDUAL)"}
                </h1>
                <p className="text-gray-600 italic max-w-2xl mx-auto text-sm md:text-base">
                  {isSmallGroup
                    ? "💚 Live Yoga | Small Batches of 8–12 | Expert Guidance"
                    : "💚 Your Personal 1-on-1 Yoga Partner for Health & Wellness"}
                </p>
              </div>

              {/* Benefits Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                  <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                    🧘
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight">Personalised attention</h3>
                    <p className="text-gray-500 text-xs leading-tight mt-[-13px]">From experienced and certified Yoga Teachers.</p>
                  </div>
                </div>

                  <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                    <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                      {isSmallGroup ? "👥" : "👤"}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-gray-900 leading-tight">
                        {isSmallGroup ? "Small Batches of 8–12" : "Dedicated 1-on-1 Sessions"}
                      </h3>
                      <p className="mt-[-13px] text-gray-500 text-xs leading-tight ">
                        {isSmallGroup
                          ? "Interactive small group live classes with direct teacher attention."
                          : "Exclusive one-to-one live sessions tailored only to you."}
                      </p>
                    </div>
                  </div>

                <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                  <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                    🎯
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight">Aligned to Your Goals</h3>
                    <p className="text-gray-500 text-xs leading-tight mt-[-13px]">Practices based on your specific health concerns.</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                  <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                    🏠
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight">Comfort of Your Home</h3>
                    <p className="text-gray-500 text-xs leading-tight mt-[-13px]">Practice safely and comfortably in your own space.</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                  <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                    ⏰
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight">Preferred Time Slots</h3>
                    <p className="text-gray-500 text-xs leading-tight mt-[-13px]">Flexible scheduling that fits your lifestyle.</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl py-2 px-3.5 border border-gray-100 shadow-sm flex gap-3 items-center">
                  <div className="w-8 h-8 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center shrink-0 text-sm">
                    💻
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 leading-tight">Live Online Sessions</h3>
                    <p className="text-gray-500 text-xs leading-tight mt-[-13px]">Highly interactive and convenient zoom classes.</p>
                  </div>
                </div>
              </div>
              

              {/* Selector Section */}
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    🧘‍♀️ Please select the YogaCare Programe that suits your requirement:
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Select one focus area to proceed with registration.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {YOGA_CARE_PROGRAMS.map((program) => {
                    const isSelected = selectedProgram?.id === program.id;
                    return (
                      <div
                        key={program.id}
                        onClick={() => handleSelectProgram(program)}
                        className={`cursor-pointer bg-white border-2 rounded-2xl p-3 transition-all shadow-sm flex flex-col justify-between h-fit hover:scale-101 hover:shadow-md ${isSelected ? "border-[#3B6D11] bg-[#FAFDF6] ring-2 ring-[#3B6D11]/10" : "border-gray-100"
                          }`}
                      >
                        <div className="flex gap-2 items-center">
                          <div className="text-3xl">{program.emoji}</div>
                          <h4 className="font-bold text-sm text-gray-900 leading-snug">{program.name}</h4>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold self-center mt-0">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "bg-[#3B6D11] border-[#3B6D11]" : "border-gray-300"
                              }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 text-white" strokeWidth={4} />}
                          </div>
                          <span className={isSelected ? "text-[#3B6D11]" : "text-gray-400"}>
                            {isSelected ? "Selected" : "Select"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={proceedToStep2}
                    className="inline-flex items-center gap-2 bg-[#3B6D11] hover:bg-[#2d540d] text-white font-bold py-3 px-8 rounded-full shadow-md shadow-[#3B6D11]/10 hover:shadow-lg transition cursor-pointer text-sm"
                  >
                    Continue to Registration <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/yogacare/pricing?type=${participantMode}`)}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-50 text-[#3B6D11] border border-[#a3c97a] font-bold py-3 px-6 rounded-full shadow-xs transition cursor-pointer text-sm"
                  >
                    View Complete Pricing & Installment Guide <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Program Details Callout */}
              <div className="bg-white/80 border border-[#a3c97a]/20 rounded-2xl p-6 md:p-8 space-y-4">
                <h3 className="text-lg font-bold text-[#27500a] flex items-center gap-2">
                  <span>✨</span> The Programme Includes:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  <div className="py-2 px-3.5 bg-white/60 border border-gray-100 rounded-xl space-y-0.5">
                    <span className="text-gray-500 text-2xs block">Duration</span>
                    <strong className="text-xs sm:text-sm font-bold text-gray-800 leading-snug block">45-minute live sessions</strong>
                  </div>
                  <div className="py-2 px-3.5 bg-white/60 border border-gray-100 rounded-xl space-y-0.5">
                    <span className="text-gray-500 text-2xs block">Frequency</span>
                    <strong className="text-xs sm:text-sm font-bold text-gray-800 leading-snug block">3 sessions per week</strong>
                  </div>
                  <div className="py-2 px-3.5 bg-white/60 border border-gray-100 rounded-xl space-y-0.5">
                    <span className="text-gray-500 text-2xs block">Format</span>
                    <strong className="text-xs sm:text-sm font-bold text-gray-800 leading-snug block">
                      {isSmallGroup ? "Small Batches of 8–12" : "One-to-One (1 Participant)"}
                    </strong>
                  </div>
                  <div className="py-2 px-3.5 bg-white/60 border border-gray-100 rounded-xl space-y-0.5">
                    <span className="text-gray-500 text-2xs block">
                      {isSmallGroup ? "Dietician & Demos" : "Bonus"}
                    </span>
                    {isSmallGroup ? (
                      <div>
                        <strong className="text-xs sm:text-sm font-bold text-gray-800 leading-snug block">
                          Dietician Sessions &amp; Yoga Demos*
                        </strong>
                        <span className="text-[10px] font-medium text-gray-400 block mt-0.5 leading-tight">
                          (applicable on 3 Months / 6 Months plans)
                        </span>
                      </div>
                    ) : (
                      <strong className="text-xs sm:text-sm font-bold text-gray-800 leading-snug block">
                        Complimentary wellness benefits
                      </strong>
                    )}
                  </div>
                </div>
                
                <div className="mt-3 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100 border border-amber-300 rounded-xl p-3 flex items-center gap-3 shadow-xs">
                  <img
                    src={freeYogaMatImg}
                    alt="Free 6mm Anti-Slip Yoga Mat"
                    className="w-12 h-14 object-contain rounded-lg bg-white p-1 border border-amber-200 shrink-0"
                  />
                  <div>
                    <div className="text-xs sm:text-sm font-black text-amber-950">
                      🎁 Free 6mm Anti-Slip Yoga Mat (Till 26 Jan)
                    </div>
                    <p className="text-[11px] font-semibold text-amber-900/80">
                      Included free on 6-Month {isSmallGroup ? "Small Groups" : "One-to-One"} plans!
                    </p>
                  </div>
                </div>

                <p className="text-[#3B6D11]  italic text-xs font-semibold pt-2">
                  ✨ Personalised Yoga. Individual Attention. Your Wellness Journey.
                </p>

              </div>
             
            </motion.div>
          )}

          {/* STEP 1: Registration Form */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="max-w-xl mx-auto bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
                <button
                  onClick={() => setStep(0)}
                  className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-gray-700 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <h2 className="text-lg font-bold text-gray-900">Your Information</h2>
                <div className="w-6"></div> {/* spacer */}
              </div>

              <div className="space-y-5">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#3B6D11]" /> Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-11 border border-gray-300 rounded-lg text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#3B6D11] focus:ring-2 focus:ring-[#3B6D11]/15 transition"
                  />
                </div>

                {/* Email (Optional) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#3B6D11]" /> Email Address <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email (optional)"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-11 border border-gray-300 rounded-lg text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#3B6D11] focus:ring-2 focus:ring-[#3B6D11]/15 transition"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#3B6D11]" /> WhatsApp Number *
                  </label>
                  <CustomPhoneInput
                    value={formData.phone}
                    onChange={(phone) => setFormData((prev) => ({ ...prev, phone: `${phone}` }))}
                    placeholder="Enter phone number"
                  />
                </div>


                {/* Selected Program & Batch Summary */}
                <div className="bg-[#FAFDF6] border border-[#a3c97a]/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-gray-500 font-medium">Programme: </span>
                    <strong className="text-[#27500a]">{selectedProgram?.name}</strong>
                  </div>
                  <span className="bg-[#EAF3DE] text-[#3B6D11] font-bold px-2.5 py-0.5 rounded-full">
                    {isSmallGroup ? "Small Groups (Batches of 8–12)" : "One-to-One (Individual)"}
                  </span>
                </div>
              </div>

              <div className="text-center pt-6 border-t border-gray-100 mt-6">
                <button
                  onClick={proceedToStep3}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#3B6D11] hover:bg-[#2d540d] text-white font-bold py-3 px-6 rounded-lg shadow-md shadow-[#3B6D11]/10 hover:shadow-lg transition cursor-pointer text-xs"
                >
                  Continue to Plans <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Plan Selection and Payment */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* Back Link */}
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to details
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Plans Selection List */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Select Membership Plan</h2>
                    <p className="text-xs text-gray-500 mt-1">Choose a duration option below to activate your slot.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {planOptions.map((plan) => {
                      const isSelected = selectedPlanId === plan.id;
                      const formattedPrice = plan.currency === "INR" ? `₹${plan.amount.toLocaleString()}` : `$${plan.amount}`;
                      const formattedOriginal = plan.originalAmount
                        ? (plan.currency === "INR" ? `₹${plan.originalAmount.toLocaleString()}` : `$${plan.originalAmount}`)
                        : null;

                      return (
                        <div
                          key={plan.id}
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`cursor-pointer bg-white border-2 rounded-2xl p-5 transition-all shadow-sm hover:scale-101 hover:shadow-md flex flex-col justify-between min-h-[155px] ${isSelected ? "border-[#3B6D11] bg-[#FAFDF6] ring-2 ring-[#3B6D11]/10" : "border-gray-100"
                            }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <h4 className="font-bold text-sm text-gray-900">{plan.label}</h4>
                              <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                                {plan.inclusionsText || "12 classes / month"}
                              </p>
                            </div>
                            {plan.discount && (
                              <span className="bg-[#d97757] text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                                {plan.discount}
                              </span>
                            )}
                          </div>

                          <div className="my-2.5">
                            {formattedOriginal && !plan.savingsText && (
                              <span className="text-[10px] text-gray-400 line-through mr-1.5 block">
                                Regular Price: {formattedOriginal}
                              </span>
                            )}
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="text-2xl font-black text-[#c2410c]">{formattedPrice}</span>
                              {plan.savingsText && (
                                <span className="text-xs font-bold text-[#c2410c]">
                                  ({plan.savingsText})
                                </span>
                              )}
                            </div>
                            {plan.freeGiftText && (
                              <div className="mt-2.5 flex items-center gap-2 bg-gradient-to-r from-amber-50 to-yellow-100 border border-amber-400 rounded-xl p-2">
                                <img
                                  src={freeYogaMatImg}
                                  alt="Free 6mm Anti-Slip Yoga Mat"
                                  className="w-9 h-11 object-contain rounded-lg bg-white p-0.5 border border-amber-200 shrink-0"
                                />
                                <span className="text-[10.5px] font-black text-amber-950 leading-tight">
                                  {plan.freeGiftText}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-xs font-semibold self-end mt-1">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "bg-[#3B6D11] border-[#3B6D11]" : "border-gray-300"
                                }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 text-white" strokeWidth={4} />}
                            </div>
                            <span className={isSelected ? "text-[#3B6D11]" : "text-gray-400"}>
                              {isSelected ? "Selected" : "Select"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isSmallGroup && (
                    <div className="bg-[#EAF3DE]/70 border border-[#a3c97a]/50 rounded-2xl p-4 space-y-2">
                      <h4 className="font-extrabold text-xs uppercase tracking-wider text-gray-900">
                        EVERY PLAN INCLUDES
                      </h4>
                      <ul className="space-y-1.5 text-xs text-gray-800 font-medium">
                        <li>• Yoga focused on {selectedProgram?.name?.replace(/^YogaCare\s*[–-]\s*/i, "") || "your wellness goal"}</li>
                        <li>• Live classes on Zoom</li>
                        <li>• Direct interaction with the Yoga Teacher</li>
                      </ul>
                    </div>
                  )}

                  {/* Monthly Installment Callout Box */}
                  <div className="bg-[#FAFDF6] border border-[#a3c97a]/50 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-xs text-[#27500a] flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-[#3B6D11]" /> Prefer Monthly Installments?
                      </h4>
                      <p className="text-[11px] text-gray-500 leading-tight">
                        Check our full fee breakdown, installment schedules, and country-wise pricing matrix.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/yogacare/pricing?type=${participantMode}`)}
                      className="shrink-0 text-xs font-bold text-[#3B6D11] hover:text-[#27500a] bg-white border border-[#a3c97a] hover:bg-[#EAF3DE] px-3.5 py-1.5 rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1"
                    >
                      View Complete Pricing Guide <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>

                  {!isSmallGroup && (
                    <p className="text-[13px] text-gray-500 italic">
                      ℹ️ You may take a Trial Class and attend it thru zoom link with teacher before actually taking the Plan.
                    </p>
                  )}
                </div>

                {/* Checkout Summary Box */}
                <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-gray-100 shadow-xl space-y-6">
                  <div>
                    <h3 className="font-extrabold text-sm uppercase text-[#3B6D11] tracking-wider mb-4">
                      Registration Summary
                    </h3>
                    <div className="space-y-3.5 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-gray-100">
                        <span className="text-gray-400">Programme:</span>
                        <strong className="text-gray-800 text-right">{selectedProgram.name}</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-gray-100">
                        <span className="text-gray-400">Batch Format:</span>
                        <strong className="text-gray-800">
                          {isSmallGroup ? "Small Groups (Batches of 8–12)" : "One-to-One (Individual)"}
                        </strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-gray-100">
                        <span className="text-gray-400">Customer:</span>
                        <strong className="text-gray-800">{formData.name}</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-gray-100">
                        <span className="text-gray-400">Email:</span>
                        <strong className="text-gray-800">{formData.email.trim() || "—"}</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-gray-100">
                        <span className="text-gray-400">Phone:</span>
                        <strong className="text-gray-800">{formData.phone}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Payment Checkout triggers */}
                  <div className="pt-4 border-t border-gray-100 space-y-4">
                    {paymentStatus === "creating_order" && (
                      <div className="text-center py-2 text-xs font-semibold text-gray-500 animate-pulse">
                        Preparing secure payment order...
                      </div>
                    )}
                    {paymentStatus === "awaiting_payment" && (
                      <div className="text-center py-2 text-xs font-semibold text-gray-500 animate-pulse">
                        Opening Razorpay payment portal...
                      </div>
                    )}
                    {paymentStatus === "verifying" && (
                      <div className="text-center py-2 text-xs font-semibold text-gray-500 animate-pulse">
                        Confirming payment transaction...
                      </div>
                    )}

                    {!isSubmitting ? (
                      <button
                        onClick={handleCheckout}
                        disabled={!selectedPlanId}
                        className={`w-full bg-[#3B6D11] hover:bg-[#2d540d] text-white font-bold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer text-xs flex items-center justify-center gap-1.5 ${!selectedPlanId ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Proceed to Payment
                      </button>
                    ) : (
                      <div className="w-full bg-gray-100 text-gray-400 font-bold py-3 px-6 rounded-lg text-xs text-center">
                        Processing Secure Payment...
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-gray-400 text-[9px] font-semibold pt-2">
                      <span className="flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5 text-gray-400" /> SSL Encrypted
                      </span>
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-2.5 h-2.5 text-gray-400" /> Secure Checkout
                      </span>
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-2.5 h-2.5 text-gray-400" /> Razorpay
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Success Screen */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-xl text-center space-y-6"
            >
              <div className="w-16 h-16 bg-[#EAF3DE] text-[#3B6D11] rounded-full flex items-center justify-center mx-auto text-3xl">
                ✓
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-black text-gray-900">Registration Successful!</h1>
                <p className="text-gray-500 text-xs">
                  Thank you for registering for YogSaathi YogaCare. Your slot is booked successfully.
                </p>
              </div>

              <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-gray-100 text-left space-y-3.5 text-xs max-w-sm mx-auto">
                <div className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Programme:</span>
                  <strong className="text-gray-800 text-right">{selectedProgram.name}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Selected Plan:</span>
                  <strong className="text-gray-800 capitalize">
                    {selectedPlanId === "trial" ? "Trial Class" : `${selectedPlanId.replace("_", " ")}`}
                  </strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Customer Name:</span>
                  <strong className="text-gray-800">{formData.name}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Email:</span>
                  <strong className="text-gray-800">{formData.email.trim() || "—"}</strong>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-gray-400">Payment Status:</span>
                  <strong className="text-[#3B6D11] flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Successful
                  </strong>
                </div>
              </div>

              <p className="text-[10px] text-gray-400 max-w-xs mx-auto">
                Our support team will contact you shortly to coordinate scheduling and allot your dedicated trainer.
              </p>

              <div className="pt-4">
                <button
                  onClick={() => navigate("/")}
                  className="bg-[#3B6D11] hover:bg-[#2d540d] text-white font-bold py-2.5 px-6 rounded-lg text-xs transition cursor-pointer"
                >
                  Return to Home
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default YogaCare;
