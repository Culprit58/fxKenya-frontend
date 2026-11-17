import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HelpCircle, 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  CheckCircle2, 
  MessageSquare,
  Clock
} from 'lucide-react';

export const SupportPage = () => {
  const { user } = useAuth();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('deposit');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => {
      setSubject('');
      setMessage('');
    }, 1000);
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-10 pb-16">
      
      {/* Title */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Help Centre & Customer Support
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Our dedicated Nairobi-based client services desk is available 24/7 to assist you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Contact Info (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Direct Contacts</h3>
            
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Email Support Desk</strong>
                  <span className="text-slate-400 font-mono">support@fxkenya.co.ke</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Safaricom Direct Helpline</strong>
                  <span className="text-slate-400 font-mono">+254 700 892 040</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Operating Hours</strong>
                  <span className="text-slate-400">24 Hours / 7 Days a Week</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Nairobi Office</strong>
                  <span className="text-slate-400">Delta Corner Annex, Ring Road Westlands, Nairobi, Kenya</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 bg-[#0e1422] border border-slate-800 rounded-2xl space-y-2 text-xs text-slate-400">
            <h4 className="font-bold text-white">Need immediate M-Pesa assistance?</h4>
            <p>
              Quote your Daraja reference code (e.g. QHK82937JD) on any transaction-related inquiry for expedited resolution within 10 minutes.
            </p>
          </div>
        </div>

        {/* Support Ticket Submission Form (7 cols) */}
        <div className="lg:col-span-7 p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">Submit a Support Ticket</h3>
          </div>

          {isSent && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Ticket #FXK-{Math.floor(100000 + Math.random() * 900000)} submitted. A client specialist will respond shortly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  defaultValue={user?.email || 'cheruiyote518@gmail.com'}
                  className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Inquiry Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="deposit">M-Pesa Deposit / STK Push</option>
                  <option value="withdrawal">Withdrawal / B2C Payout</option>
                  <option value="trading">Trading Mechanics / Execution</option>
                  <option value="account">Account & KYC Verification</option>
                  <option value="technical">Technical / Charting</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your inquiry"
                className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Detailed Message
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Provide relevant details such as Transaction reference or instrument symbol..."
                className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Ticket</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};