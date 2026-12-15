import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Phone,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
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
              `${formattedTuition} tuition payment confirmed! Your enrollment and verification are active.`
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
              `M-Pesa prompt was canceled or did not complete. Send a new ${formattedTuition} tuition prompt below.`
          );
          return;
        }

        if (interactive) {
          setStatus("pending_pin");
          setMessage(
            response?.message ||
              `Payment not confirmed yet. Complete the ${formattedTuition} M-Pesa prompt on your phone, then confirm.`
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
              "Still waiting for M-Pesa confirmation. Try again in a moment."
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
        "Enter a valid Kenyan M-Pesa number (e.g., 0712 345 678 or 254712345678)."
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
            `M-Pesa prompt sent! Enter your PIN to settle the ${formattedTuition} tuition fee.`
        );
      } else {
        setStatus("error");
        setMessage(
          response?.message ||
            response?.error ||
            `Could not send ${formattedTuition} M-Pesa prompt. Please check your phone number and try again.`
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
          "Request rejected by server (400). Check phone number and backend logs."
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

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-5 text-slate-900 dark:text-slate-100 shadow-sm space-y-4 transition-colors duration-200">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-[#FACC15] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {status === "verified"
                ? "Tuition & Account Verified"
                : `Tuition Settlement (${formattedTuition})`}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {status === "verified"
                ? `${formattedTuition} tuition settled · Tier 2 enrollment active`
                : `${formattedTuition} program tuition via M-Pesa STK Push`}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 text-[11px] font-bold rounded-full border bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0 tabular-nums">
          {status === "verified" ? "VERIFIED" : formattedTuition}
        </span>
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 space-y-1 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-[#FACC15] shrink-0" />
          <span>
            {status === "verified"
              ? "Enrollment & Verification Active"
              : `Program Tuition Fee: ${formattedTuition}`}
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          {status === "verified"
            ? `Your ${formattedTuition} tuition fee is recorded. Proceed through training modules to qualify for live task queues.`
            : `Settle ${formattedTuition} via M-Pesa to verify your phone number and activate your training curriculum and Tier 2 enrollment.`}
        </p>
      </div>

      <form onSubmit={handleInitiateVerification} className="space-y-3.5">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="mpesa-verify-phone"
              className="font-bold text-slate-800 dark:text-slate-200"
            >
              M-Pesa Phone Number
            </label>
            {isValidKenyanPhone && (
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {formattedPhone}
              </span>
            )}
          </div>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="mpesa-verify-phone"
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="0712 345 678 or 254712345678"
              disabled={
                status === "initiating" ||
                status === "verifying" ||
                status === "verified"
              }
              className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15]"
            />
          </div>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-xs flex items-start gap-2 font-medium leading-relaxed ${
              status === "verified"
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                : status === "error"
                ? "bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300"
                : "bg-amber-400/15 border border-amber-400/30 text-amber-800 dark:text-amber-200"
            }`}
          >
            {status === "verified" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : status === "pending_pin" || status === "verifying" ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{message}</span>
          </div>
        )}

        {status !== "verified" && (
          <button
            type="submit"
            disabled={status === "initiating" || status === "verifying"}
            className="w-full py-3 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            {status === "initiating" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending {formattedTuition} Prompt...</span>
              </>
            ) : (
              <span>Pay Tuition via M-Pesa ({formattedTuition})</span>
            )}
          </button>
        )}

        {(status === "pending_pin" ||
          status === "verifying" ||
          status === "error") && (
          <div className="flex flex-col sm:flex-row gap-2">
            {status !== "error" && (
              <button
                type="button"
                onClick={handleCheckPaymentStatus}
                disabled={status === "verifying"}
                className="flex-1 py-2.5 px-4 rounded-xl font-bold text-xs bg-slate-100 dark:bg-[#1A2236] hover:bg-slate-200/80 dark:hover:bg-[#222C44] text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-700/70 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {status === "verifying" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                    <span>Checking M-Pesa Confirmation...</span>
                  </>
                ) : (
                  <span>I Have Paid — Confirm Payment</span>
                )}
              </button>
            )}

            {checkoutRequestId && status !== "verifying" && (
              <button
                type="button"
                onClick={handleResetPrompt}
                className="py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-[#1A2236] hover:bg-slate-200/80 dark:hover:bg-[#222C44] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Prompt</span>
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
};