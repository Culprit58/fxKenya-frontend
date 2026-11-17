import React, { useState } from "react";
import { useTrading } from "../../context/TradingContext";
import { formatKES } from "../../data/markets";
import API from "../../services/api";
import {
  Smartphone,
  CheckCircle2,
  X,
  Loader2,
  Lock,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";

export const MpesaModal = ({ isOpen, onClose }) => {
  const { refreshWallet } = useTrading();
  const [phoneNumber, setPhoneNumber] = useState("0712345678");
  const [amount, setAmount] = useState(2500);
  const [customAmount, setCustomAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState("input");
  const [receiptCode, setReceiptCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000, 25000, 50000];

  const handleAmountSelect = (val) => {
    setAmount(val);
    setCustomAmount("");
    setErrorMsg("");
  };

  const handleCustomChange = (e) => {
    const val = Number(e.target.value);
    setCustomAmount(e.target.value);
    if (!isNaN(val) && val > 0) {
      setAmount(val);
    }
    setErrorMsg("");
  };

  const handleInitiateSTK = () => {
    const cleanPhone = phoneNumber.replace(/\s+/g, "");
    const kenyaRegex =
      /^(?:254|\+254|0)?(7(?:(?:[0-24-9][0-9])|(?:5[7-9]))\d{6}|1(?:[1][0-5])\d{6})$/;

    if (!kenyaRegex.test(cleanPhone)) {
      setErrorMsg(
        "Please enter a valid Safaricom M-Pesa phone number (e.g. 0712345678 or 254712345678)",
      );
      return;
    }

    if (amount < 1) {
      setErrorMsg("Minimum M-Pesa deposit is KSh 10.00");
      return;
    }

    if (amount > 300000) {
      setErrorMsg("Maximum single M-Pesa Daraja transaction is KSh 300,000.00");
      return;
    }

    setErrorMsg("");
    setStep("phone_prompt");
  };

  const handleConfirmStkPush = async () => {
    setIsProcessing(true);
    setErrorMsg("");
    try {
      // Calls your Flask backend PayHero M-Pesa STK push endpoint
      const response = await API.post("/deposits/initiate", {
        amount,
        phone: phoneNumber, // Make sure this matches your input state variable name (e.g., phoneNumber, mobile, etc.)
        method: "mpesa",
      });

      if (response.success) {
        setReceiptCode(response.reference || "MPX-SUCCESS");
        setIsProcessing(false);
        setStep("success");
        if (refreshWallet) await refreshWallet();
      } else {
        setIsProcessing(false);
        setErrorMsg(
          response.message || "Failed to trigger PayHero M-Pesa STK Push.",
        );
        setStep("input");
      }
    } catch (err) {
      setIsProcessing(false);
      setErrorMsg(
        err.message || "Network or gateway error communicating with server.",
      );
      setStep("input");
    }
  };

  const handleReset = () => {
    setStep("input");
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#101726] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#0d1320]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                PayHero M-Pesa Deposit
              </h3>
              <p className="text-[11px] text-slate-400">
                Instant STK Push Gateway
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body content based on step */}
        <div className="p-5">
          {step === "input" && (
            <div className="space-y-4">
              {/* Phone input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  M-Pesa Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-mono">
                    🇰🇪 +254
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="712345678"
                    className="w-full pl-20 pr-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Ensure this phone is registered and active to receive the
                  M-Pesa PIN prompt.
                </p>
              </div>

              {/* Amount Presets */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Deposit Stake Amount
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {formatKES(amount)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {PRESET_AMOUNTS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleAmountSelect(val)}
                      className={`py-1.5 px-2 text-xs font-mono rounded-lg transition-colors text-center ${
                        amount === val && !customAmount
                          ? "bg-emerald-600 text-white font-bold shadow-sm shadow-emerald-500/20"
                          : "bg-[#141b2d] text-slate-300 hover:bg-slate-800 border border-slate-700/60"
                      }`}
                    >
                      {val >= 1000 ? `${val / 1000}k` : val}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-mono">
                    KSh
                  </span>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={handleCustomChange}
                    placeholder="Or enter custom amount (e.g. 15000)"
                    min={10}
                    max={300000}
                    className="w-full pl-12 pr-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Security guarantee */}
              <div className="p-3 bg-[#0d1424] border border-slate-800 rounded-xl space-y-1 text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Secured via PayHero Gateway</span>
                </div>
                <p>
                  Funds are credited securely to your Real Live Trading Account
                  with zero gateway deposit fees.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleInitiateSTK}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                <span>Trigger PayHero STK Push</span>
              </button>
            </div>
          )}

          {step === "phone_prompt" && (
            <div className="space-y-4 text-center py-2">
              <div className="p-4 bg-slate-900 border-2 border-emerald-500/50 rounded-2xl shadow-xl max-w-xs mx-auto text-left relative overflow-hidden space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>PayHero STK Gateway</span>
                </div>
                <div className="text-xs text-slate-200 leading-snug">
                  Dispatching M-Pesa STK push of{" "}
                  <strong>{formatKES(amount)}</strong> to phone number{" "}
                  <strong>{phoneNumber}</strong>.
                </div>

                <div className="text-[11px] text-slate-400">
                  Please check your phone and enter your M-Pesa PIN when
                  prompted by Safaricom.
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px]">
                  <button
                    onClick={() => setStep("input")}
                    className="text-slate-400 hover:text-white"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleConfirmStkPush}
                    disabled={isProcessing}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-500 flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending STK...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm & Send Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-xs max-w-xs mx-auto text-left">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}

          {step === "success" && (
            <div className="text-center py-3 space-y-4">
              <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  STK Push Triggered!
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Complete the payment on your phone. Your balance will update
                  automatically.
                </p>
              </div>

              <div className="p-3 bg-[#0d1424] border border-slate-800 rounded-xl space-y-2 text-xs font-mono text-left">
                <div className="flex justify-between text-slate-400">
                  <span>Amount Requested:</span>
                  <span className="text-white font-bold">
                    {formatKES(amount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>PayHero Reference:</span>
                  <span className="text-emerald-400 font-bold">
                    {receiptCode}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Phone Number:</span>
                  <span className="text-slate-200">{phoneNumber}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Gateway Status:</span>
                  <span className="text-emerald-400">PENDING M-PESA PIN</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors"
              >
                Done / Return to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
