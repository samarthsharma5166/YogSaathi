import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  BellOff,
  HeartHandshake,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getTrialInterestStatus,
  submitTrialInterestPreference,
} from "../services/api";

const TrialInterestPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [userName, setUserName] = useState("");
  const [messagesBlock, setMessagesBlock] = useState(false);
  const [savedChoice, setSavedChoice] = useState(null); // "yes" | "no" | null

  useEffect(() => {
    if (!token) {
      setErrorMsg("Missing or invalid link. Please use the exact link sent to you on WhatsApp.");
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchStatus = async () => {
      try {
        const res = await getTrialInterestStatus(token);
        if (!isMounted) return;
        const user = res.data?.user;
        setUserName(user?.name || "Member");
        setMessagesBlock(Boolean(user?.messagesBlock));
      } catch (err) {
        if (!isMounted) return;
        setErrorMsg(
          err.response?.data?.error ||
            "This link appears invalid. Please contact YogSaathi support if you need help."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStatus();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleChoice = async (interested) => {
    if (!token || submitting) return;
    setSubmitting(true);
    try {
      const res = await submitTrialInterestPreference(token, interested);
      const isBlocked = Boolean(res.data?.messagesBlock);
      setMessagesBlock(isBlocked);
      setSavedChoice(interested ? "yes" : "no");
      toast.success(res.data?.message || "Preference saved successfully.");
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not save your response. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-70px)] flex items-center justify-center px-4 py-12"
      style={{
        background:
          "linear-gradient(135deg, #FAF8EF 0%, #F4F1E4 55%, #EAF1E2 100%)",
      }}
    >
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-[#DCE6D5] overflow-hidden">
        {/* Top Accent Strip */}
        <div className="bg-gradient-to-r from-[#1D4735] via-[#27500A] to-[#568B5F] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HeartHandshake className="w-6 h-6 text-amber-300 shrink-0" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 m-0">
                YogSaathi Free Trial Check-In
              </p>
              <h1 className="text-lg sm:text-xl font-extrabold m-0 text-white">
                Are you interested in continuing your yoga journey?
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#27500A]" />
              <p className="text-sm font-medium text-gray-600">
                Verifying your YogSaathi link...
              </p>
            </div>
          ) : errorMsg ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Link Could Not Be Verified</h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">{errorMsg}</p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-2 bg-[#1D4735] hover:bg-[#143326] text-white text-sm font-bold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Go to Home <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 bg-[#DCEAD7] text-[#1D4735] text-xs font-extrabold px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" /> Namaste, {userName}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D4735]">
                  Would you like to continue receiving yoga session reminders & updates?
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">
                  We noticed you haven&apos;t joined a live class during your 14-day free trial yet. Let us know if you&apos;d like to stay connected or opt out from future messages.
                </p>
              </div>

              {/* Current Status Notice if already blocked or just submitted */}
              {(savedChoice === "no" || (!savedChoice && messagesBlock)) && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                  <BellOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm space-y-1">
                    <p className="font-bold m-0">Future messages have been turned off.</p>
                    <p className="m-0 text-amber-800/90">
                      You will not receive any further automated WhatsApp reminders from YogSaathi. If this was unintentional, click <strong>Yes</strong> below anytime.
                    </p>
                  </div>
                </div>
              )}

              {savedChoice === "yes" && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm space-y-2">
                    <p className="font-bold m-0">Awesome! Your yoga updates remain active.</p>
                    <p className="m-0 text-emerald-800/90">
                      Pick any of our 7 daily live time slots (5:00 AM – 7:30 PM IST) and start whenever you&apos;re ready.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => navigate("/class/join")}
                        className="bg-[#1D4735] text-white text-xs font-bold px-3.5 py-2 rounded-lg hover:bg-[#143326] transition cursor-pointer"
                      >
                        Join Today&apos;s Class
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/price")}
                        className="bg-white border border-emerald-300 text-[#1D4735] text-xs font-bold px-3.5 py-2 rounded-lg hover:bg-emerald-100 transition cursor-pointer"
                      >
                        Explore Membership Plans
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Two Clear Action Buttons: Yes / No */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleChoice(true)}
                  className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-extrabold transition-all shadow-sm cursor-pointer disabled:opacity-60 ${
                    savedChoice === "yes" || (!messagesBlock && savedChoice !== "no")
                      ? "bg-[#1D4735] hover:bg-[#153628] text-white ring-2 ring-[#568B5F]/30"
                      : "bg-[#568B5F] hover:bg-[#43724B] text-white"
                  }`}
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                  <span>Yes, I&apos;m Interested</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleChoice(false)}
                  className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-extrabold transition-all border cursor-pointer disabled:opacity-60 ${
                    messagesBlock || savedChoice === "no"
                      ? "bg-red-600 text-white border-red-600 shadow-sm"
                      : "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                  }`}
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                  <span>No, Stop Messages</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrialInterestPage;
