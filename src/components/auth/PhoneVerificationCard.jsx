import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Smartphone,
  ArrowRight,
  Lock,
} from "lucide-react";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatKES } from "../../data/markets";

const DEFAULT_TUITION_FEE_KES = 2500;
const POLL_INTERVAL_MS = 4000;
const MAX_POLL_ATTEMPTS = 30;

const FAILED_STATUS_SET = new Set([
  "cancelled",
  "canceled",
  "failed",
  "fail",
  "rejected",
  "expired",
  "timeout",
  "timed_out",
]);

export const normalizeKenyanPhone = (rawInput = "") => {
  const digitsOnly = String(rawInput).replace(/\D/g, "");
  if (digitsOnly.startsWith("254") && digitsOnly.length === 12) {
    return digitsOnly;
  }
  if (digitsOnly.startsWith("0") && digitsOnly.length === 10) {
    return `254${digitsOnly.slice(1)}`;
  }
  if (
    (digitsOnly.startsWith("7") || digitsOnly.startsWith("1")) &&
    digitsOnly.length === 9
  ) {
    return `254${digitsOnly}`;
  }
  return digitsOnly;
};

export const PhoneVerificationCard = ({
  initialPhone = "",
  amountKES = DEFAULT_TUITION_FEE_KES,
  onVerifiedSuccess,
}) => {
  const { user, refreshUser } = useAuth() || {};

  const tuitionAmount =
    Number.isFinite(Number(amountKES)) && Number(amountKES) > 0
      ? Number(amountKES)
      : DEFAULT_TUITION_FEE_KES;
  const formattedTuition = formatKES(tuitionAmount);

  const isAlreadyVerifiedUser = Boolean(
    user?.phone_verified ||
      user?.phoneVerified ||
      String(user?.kyc_status || user?.kycStatus || "").toLowerCase() ===
        "verified"
  );

  const defaultPhone =
    initialPhone || user?.verified_phone || user?.phone || "";

  const [phoneInput, setPhoneInput] = useState(defaultPhone);
  const [status, setStatus] = useState(() =>
    isAlreadyVerifiedUser ? "verified" : "idle"
  );
  const [message, setMessage] = useState(() =>
    isAlreadyVerifiedUser
      ? `${formattedTuition} tuition fee confirmed. Your training enrollment is active.`
      : ""
  );
  const [checkoutRequestId, setCheckoutRequestId] = useState("");

  const isMountedRef = useRef(true);
  const pollCountRef = useRef(0);
  const verifiedCallbackFiredRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!phoneInput && defaultPhone) {
      setPhoneInput(defaultPhone);
    }
  }, [defaultPhone, phoneInput]);

  useEffect(() => {
    if (isAlreadyVerifiedUser && status !== "verified") {
      setStatus("verified");
      setMessage(
        `${formattedTuition} tuition fee confirmed. Your training enrollment is active.`
      );
    }
  }, [isAlreadyVerifiedUser, status, formattedTuition]);

  const formattedPhone = normalizeKenyanPhone(phoneInput);
  const isValidKenyanPhone = /^254[17]\d{8}$/.test(formattedPhone);

  const queryVerificationStatus = useCallback(
    async ({ interactive = false } = {}) => {
      if (!isValidKenyanPhone) return;

      if (interactive && isMountedRef.current) {
        setMessage("");
        setStatus("verifying");
      }

      try {
        const response = await API.post("/auth/verify-phone/status", {
          phone: formattedPhone,
          phone_number: formattedPhone,
          checkout_request_id: checkoutRequestId || undefined,
        });

        if (!isMountedRef.current) return;

        const txStatus = String(response?.status || "")
          .toLowerCase()
          .trim();

        if (response?.verified === true) {
          setStatus("verified");
          setMessage(
            response?.message ||
              `${formattedTuition} payment confirmed! Your training curriculum and Tier 2 enrollment are now unlocked.`
          );
          if (typeof refreshUser === "function") {
            refreshUser();
          }
          if (onVerifiedSuccess && !verifiedCallbackFiredRef.current) {
            verifiedCallbackFiredRef.current = true;
            onVerifiedSuccess(response);
          }
          return;
        }

        if (FAILED_STATUS_SET.has(txStatus)) {
          setStatus("error");
          setMessage(
            response?.message ||
              "M-Pesa prompt was canceled or timed out. Send a new prompt below."
          );
          return;
        }

        if (interactive) {
          setStatus("pending_pin");
          setMessage(
            response?.message ||
              `Payment not detected yet. Complete the ${formattedTuition} M-Pesa prompt on your phone, then tap Confirm.`
          );
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        const backendMsg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message;
        if (interactive) {
          setStatus("pending_pin");
          setMessage(
            backendMsg ||
              "Still waiting for M-Pesa confirmation. Try again in a few seconds."
          );
        }
      }
    },
    [
      checkoutRequestId,
      formattedPhone,
      formattedTuition,
      isValidKenyanPhone,
      onVerifiedSuccess,
      refreshUser,
    ]
  );

  useEffect(() => {
    if (status !== "pending_pin" || !isValidKenyanPhone) {
      return undefined;
    }

    pollCountRef.current = 0;
    const intervalId = setInterval(() => {
      pollCountRef.current += 1;
      if (pollCountRef.current > MAX_POLL_ATTEMPTS) {
        clearInterval(intervalId);
        if (isMountedRef.current) {
          setStatus("error");
          setMessage(
            "Confirmation timed out. If you already paid, tap 'Check Status' or send a new prompt."
          );
        }
        return;
      }
      queryVerificationStatus({ interactive: false });
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [status, isValidKenyanPhone, queryVerificationStatus]);

  const handleInitiateVerification = async (e) => {
    e.preventDefault();
    setMessage("");
    verifiedCallbackFiredRef.current = false;

    if (isAlreadyVerifiedUser) {
      setStatus("verified");
      setMessage(
        `${formattedTuition} tuition fee confirmed. Your training enrollment is active.`
      );
      return;
    }

    if (!isValidKenyanPhone) {
      setStatus("error");
      setMessage(
        "Enter a valid Kenyan mobile number (e.g. 0712 345 678 or 0110 123 456)."
      );
      return;
    }

    setStatus("initiating");
    try {
      const response = await API.post("/auth/verify-phone/stk-push", {
        phone: formattedPhone,
        phone_number: formattedPhone,
        amount_kes: tuitionAmount,
        amount: tuitionAmount,
      });

      if (!isMountedRef.current) return;

      if (response?.alreadyVerified || response?.verified === true) {
        setStatus("verified");
        setMessage(
          response?.message ||
            `${formattedTuition} tuition fee confirmed. Your training enrollment is active.`
        );
        if (typeof refreshUser === "function") {
          refreshUser();
        }
        if (onVerifiedSuccess && !verifiedCallbackFiredRef.current) {
          verifiedCallbackFiredRef.current = true;
          onVerifiedSuccess(response);
        }
        return;
      }

      if (
        response?.success !== false &&
        (response?.success ||
          response?.checkout_request_id ||
          response?.CheckoutRequestID ||
          response?.reference)
      ) {
        setCheckoutRequestId(
          response.checkout_request_id ||
            response.CheckoutRequestID ||
            response.reference ||
            ""
        );
        setStatus("pending_pin");
        setMessage(
          response.message ||
            `Check your phone (+${formattedPhone}) and enter your M-Pesa PIN to pay ${formattedTuition}.`
        );
      } else {
        setStatus("error");
        setMessage(
          response?.message ||
            response?.error ||
            "Could not send M-Pesa prompt. Please verify your number and try again."
        );
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message;
      setStatus("error");
      setMessage(
        backendMsg ||
          "Unable to reach M-Pesa service right now. Please try again."
      );
    }
  };

  const handleCheckPaymentStatus = async () => {
    await queryVerificationStatus({ interactive: true });
  };

  const handleResetPrompt = () => {
    verifiedCallbackFiredRef.current = false;
    setCheckoutRequestId("");
    setMessage("");
    setStatus("idle");
  };

  const isLockedInput =
    status === "initiating" ||
    status === "pending_pin" ||
    status === "verifying" ||
    status === "verified";

  const isAwaitingPin = status === "pending_pin" || status === "verifying";

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden text-slate-900 dark:text-slate-100 shadow-lg shadow-slate-950/5 dark:shadow-black/30 transition-all duration-200">
      {/* Top Accent Bar */}
      <div
        className={`h-1.5 w-full transition-colors duration-300 ${
          status === "verified"
            ? "bg-emerald-500"
            : status === "error"
            ? "bg-rose-500"
            : "bg-gradient-to-r from-[#43B02A] via-emerald-500 to-[#FACC15]"
        }`}
      />

      <div className="p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 transition-colors ${
                status === "verified"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-400/15 border-amber-400/30 text-amber-600 dark:text-[#FACC15]"
              }`}
            >
              {status === "verified" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {status === "verified"
                    ? "Enrollment Verified"
                    : "Activate Training"}
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {status === "verified"
                  ? "Tier 2 curriculum & task queue unlocked"
                  : "Verify phone & settle program tuition"}
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 text-[11px] font-extrabold tracking-wide rounded-full border shrink-0 tabular-nums ${
              status === "verified"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                : "bg-[#43B02A]/10 text-[#2E851B] dark:text-[#6EE755] border-[#43B02A]/30"
            }`}
          >
            {status === "verified" ? "ACTIVE" : "M-PESA"}
          </span>
        </div>

        {/* Amount Summary Box */}
        <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800/90 space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              One-Time Program Tuition
            </span>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formattedTuition}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {status === "verified"
              ? "Your tuition is settled. Proceed through your training modules to qualify for live task queues."
              : "Unlocks your full Tier 2 training curriculum and verifies your M-Pesa payout number in one step."}
          </p>
        </div>

        {/* Form & Actions */}
        <form onSubmit={handleInitiateVerification} className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label
                htmlFor="mpesa-verify-phone"
                className="font-bold text-slate-700 dark:text-slate-200"
              >
                Safaricom M-Pesa Number
              </label>
              {phoneInput.trim().length > 0 && (
                <span
                  className={`text-[11px] font-semibold flex items-center gap-1 tabular-nums ${
                    isValidKenyanPhone
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {isValidKenyanPhone ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />+{formattedPhone}
                    </>
                  ) : (
                    "Format: 07XX or 01XX"
                  )}
                </span>
              )}
            </div>

            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center gap-1.5 text-slate-400 dark:text-slate-500 pointer-events-none">
                <Smartphone className="w-4 h-4" />
              </div>
              <input
                id="mpesa-verify-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="0712 345 678"
                disabled={isLockedInput}
                className="w-full pl-10 pr-10 py-3 text-sm font-semibold tracking-wide bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700/90 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] disabled:opacity-70 transition-all"
              />
              {isValidKenyanPhone && !isLockedInput && (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3.5 pointer-events-none" />
              )}
            </div>
          </div>

          {/* Status Banner */}
          {message && (
            <div
              role="status"
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 font-medium leading-relaxed transition-all ${
                status === "verified"
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
                  : status === "error"
                  ? "bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300"
                  : "bg-amber-400/15 border border-amber-400/35 text-amber-900 dark:text-amber-200"
              }`}
            >
              {status === "verified" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : isAwaitingPin ? (
                <Loader2 className="w-4 h-4 text-amber-600 dark:text-[#FACC15] animate-spin shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              )}
              <span>{message}</span>
            </div>
          )}

          {/* Primary Action Area */}
          {status !== "verified" && !isAwaitingPin && (
            <button
              type="submit"
              disabled={status === "initiating" || !isValidKenyanPhone}
              className="w-full py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {status === "initiating" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending M-Pesa Prompt...</span>
                </>
              ) : (
                <>
                  <span>Pay {formattedTuition} via M-Pesa</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}

          {/* Pending PIN Actions */}
          {isAwaitingPin && (
            <div className="space-y-2.5 pt-0.5">
              <button
                type="button"
                onClick={handleCheckPaymentStatus}
                disabled={status === "verifying"}
                className="w-full py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {status === "verifying" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Payment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>I've Entered My PIN — Confirm</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetPrompt}
                disabled={status === "verifying"}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A2236] border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resend Prompt or Change Number</span>
              </button>
            </div>
          )}

          {/* Footer Trust Note */}
          {status !== "verified" && (
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 pt-1">
              <Lock className="w-3 h-3" />
              <span>Instant STK Push · Safe & encrypted M-Pesa checkout</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};