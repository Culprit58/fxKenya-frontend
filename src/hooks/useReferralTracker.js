import { useEffect, useState } from 'react';

const REFERRAL_STORAGE_KEY = 'fxke_referrer_code';

export const getStoredReferralCode = () => {
  try {
    return localStorage.getItem(REFERRAL_STORAGE_KEY) || '';
  } catch {
    return '';
  }
};

export const clearStoredReferralCode = () => {
  try {
    localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

export const useReferralTracker = () => {
  const [referralCode, setReferralCode] = useState(() => getStoredReferralCode());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refFromUrl = (params.get('ref') || params.get('referral') || '').trim();

    if (refFromUrl) {
      try {
        localStorage.setItem(REFERRAL_STORAGE_KEY, refFromUrl);
      } catch {
        // ignore storage errors
      }
      setReferralCode(refFromUrl);
    }
  }, []);

  return { referralCode, clearStoredReferralCode };
};