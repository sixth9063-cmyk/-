import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GeolocationData {
  currency: string;
  country_code: string;
  country_name: string;
}

interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
}

// Fallback currency mappings for common countries
const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  'US': 'USD',
  'GB': 'GBP', 
  'DE': 'EUR',
  'FR': 'EUR',
  'IT': 'EUR',
  'ES': 'EUR',
  'NL': 'EUR',
  'JP': 'JPY',
  'KR': 'KRW',
  'CN': 'CNY',
  'IN': 'INR',
  'CA': 'CAD',
  'AU': 'AUD',
  'BR': 'BRL',
  'MX': 'MXN',
  'RU': 'RUB',
  'ZA': 'ZAR',
  'CH': 'CHF',
  'SE': 'SEK',
  'NO': 'NOK',
  'DK': 'DKK',
  'PL': 'PLN',
  'TR': 'TRY',
  'AE': 'AED',
  'SA': 'SAR',
  'EG': 'EGP',
  'NG': 'NGN',
  'KE': 'KES',
  'GH': 'GHS',
  'TH': 'THB',
  'VN': 'VND',
  'MY': 'MYR',
  'SG': 'SGD',
  'ID': 'IDR',
  'PH': 'PHP',
  'AR': 'ARS',
  'CL': 'CLP',
  'CO': 'COP',
  'PE': 'PEN',
  'IL': 'ILS',
  'HK': 'HKD',
  'TW': 'TWD',
  'NZ': 'NZD'
};

export const useCurrency = () => {
  const [currencyInfo, setCurrencyInfo] = useState<CurrencyInfo>({
    code: 'USD',
    symbol: '$',
    name: 'US Dollar'
  });
  const [loading, setLoading] = useState(true);
  const [userOverride, setUserOverride] = useState<string | null>(null);

  // Get currency symbol using Intl.NumberFormat
  const getCurrencySymbol = (currencyCode: string, locale?: string): string => {
    try {
      const userLocale = locale || navigator.language || 'en-US';
      const parts = new Intl.NumberFormat(userLocale, {
        style: 'currency',
        currency: currencyCode,
      }).formatToParts(1);

      const currencyPart = parts.find(part => part.type === 'currency');
      return currencyPart ? currencyPart.value : currencyCode;
    } catch {
      // Fallback for unsupported currencies
      const fallbackSymbols: Record<string, string> = {
        'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥', 'KRW': '₩',
        'CNY': '¥', 'INR': '₹', 'CAD': 'C$', 'AUD': 'A$', 'BRL': 'R$',
        'CHF': 'CHF', 'SEK': 'kr', 'NOK': 'kr', 'DKK': 'kr', 'PLN': 'zł',
        'RUB': '₽', 'TRY': '₺', 'ZAR': 'R', 'MXN': '$', 'AED': 'د.إ',
        'SAR': '﷼', 'EGP': '£', 'NGN': '₦', 'KES': 'KSh', 'GHS': '₵',
        'THB': '฿', 'VND': '₫', 'MYR': 'RM', 'SGD': 'S$', 'IDR': 'Rp',
        'PHP': '₱', 'HKD': 'HK$', 'TWD': 'NT$', 'NZD': 'NZ$', 'ILS': '₪'
      };
      return fallbackSymbols[currencyCode] || currencyCode;
    }
  };

  // Get currency name
  const getCurrencyName = (currencyCode: string): string => {
    try {
      const displayNames = new Intl.DisplayNames([navigator.language || 'en-US'], {
        type: 'currency'
      });
      return displayNames.of(currencyCode) || currencyCode;
    } catch {
      const fallbackNames: Record<string, string> = {
        'USD': 'US Dollar', 'EUR': 'Euro', 'GBP': 'British Pound', 
        'JPY': 'Japanese Yen', 'KRW': 'South Korean Won', 'CNY': 'Chinese Yuan',
        'INR': 'Indian Rupee', 'CAD': 'Canadian Dollar', 'AUD': 'Australian Dollar',
        'BRL': 'Brazilian Real', 'CHF': 'Swiss Franc', 'SEK': 'Swedish Krona',
        'NOK': 'Norwegian Krone', 'DKK': 'Danish Krone', 'PLN': 'Polish Złoty',
        'RUB': 'Russian Ruble', 'TRY': 'Turkish Lira', 'ZAR': 'South African Rand',
        'MXN': 'Mexican Peso', 'AED': 'UAE Dirham', 'SAR': 'Saudi Riyal'
      };
      return fallbackNames[currencyCode] || currencyCode;
    }
  };

  // Update currency info
  const updateCurrencyInfo = (currencyCode: string) => {
    const symbol = getCurrencySymbol(currencyCode);
    const name = getCurrencyName(currencyCode);
    
    setCurrencyInfo({
      code: currencyCode,
      symbol,
      name
    });
  };

  // Detect currency from IP geolocation
  const detectCurrency = async (force = false) => {
    // Check if user has manually overridden currency (unless forced)
    if (!force) {
      const saved = localStorage.getItem('userCurrency');
      if (saved) {
        updateCurrencyInfo(saved);
        setUserOverride(saved);
        setLoading(false);
        return;
      }
    }

    try {
      // Try ipapi.co first (free tier available)
      const response = await fetch('https://ipapi.co/json/', {
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('ipapi.co failed');
      }
      
      const data: GeolocationData = await response.json();
      
      if (data.currency) {
        updateCurrencyInfo(data.currency);
        localStorage.setItem('detectedCurrency', data.currency);
      } else if (data.country_code && COUNTRY_CURRENCY_MAP[data.country_code]) {
        const currency = COUNTRY_CURRENCY_MAP[data.country_code];
        updateCurrencyInfo(currency);
        localStorage.setItem('detectedCurrency', currency);
      }
    } catch (error) {
      console.warn('Primary geolocation service failed, trying fallback...', error);
      
      try {
        // Fallback to a different service
        const fallbackResponse = await fetch('https://freeipapi.com/api/json/');
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          if (fallbackData.countryCode && COUNTRY_CURRENCY_MAP[fallbackData.countryCode]) {
            const currency = COUNTRY_CURRENCY_MAP[fallbackData.countryCode];
            updateCurrencyInfo(currency);
            localStorage.setItem('detectedCurrency', currency);
          }
        }
      } catch (fallbackError) {
        console.warn('All geolocation services failed, using default USD', fallbackError);
        // Keep default USD
      }
    } finally {
      setLoading(false);
    }
  };

  // Set user's manual currency preference
  const setCurrency = (currencyCode: string) => {
    updateCurrencyInfo(currencyCode);
    setUserOverride(currencyCode);
    localStorage.setItem('userCurrency', currencyCode);
  };

  // Reset to auto-detected currency
  const resetToAutoDetected = () => {
    localStorage.removeItem('userCurrency');
    setUserOverride(null);
    const detected = localStorage.getItem('detectedCurrency');
    if (detected) {
      updateCurrencyInfo(detected);
    } else {
      detectCurrency();
    }
  };

  // Format amount with current currency
  const formatAmount = (amount: number, options?: { showSymbol?: boolean; locale?: string }) => {
    const { showSymbol = true, locale } = options || {};
    const userLocale = locale || navigator.language || 'en-US';
    
    try {
      if (showSymbol) {
        return new Intl.NumberFormat(userLocale, {
          style: 'currency',
          currency: currencyInfo.code,
        }).format(amount);
      } else {
        return new Intl.NumberFormat(userLocale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount);
      }
    } catch {
      // Fallback formatting
      const formattedNumber = amount.toFixed(2);
      return showSymbol ? `${currencyInfo.symbol}${formattedNumber}` : formattedNumber;
    }
  };

  useEffect(() => {
    // Listen to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // When a user signs in, trigger a fresh currency detection
        if (event === 'SIGNED_IN') {
          // Clear any cached detection to force a fresh detection
          localStorage.removeItem('detectedCurrency');
          detectCurrency(true); // `true` forces re-detection
        }
      }
    );

    // Initial detection for the first page load
    detectCurrency();

    return () => subscription.unsubscribe();
  }, []);

  return {
    currencyInfo,
    loading,
    userOverride: !!userOverride,
    setCurrency,
    resetToAutoDetected,
    formatAmount,
    detectCurrency: () => detectCurrency(true),
    // Utility functions
    getCurrencySymbol,
    getCurrencyName
  };
};