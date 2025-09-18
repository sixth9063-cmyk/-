import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, RotateCcw } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';

interface CurrencySelectorProps {
  className?: string;
}

const POPULAR_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
  { code: 'PLN', name: 'Polish Złoty', symbol: 'zł' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' }
];

export const CurrencySelector = ({ className }: CurrencySelectorProps) => {
  const { currencyInfo, userOverride, setCurrency, resetToAutoDetected } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [customCurrency, setCustomCurrency] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState(currencyInfo.code);

  // Keep selected currency in sync with the detected currency
  useEffect(() => {
    setSelectedCurrency(currencyInfo.code);
  }, [currencyInfo.code]);

  const handleSave = () => {
    if (selectedCurrency) {
      setCurrency(selectedCurrency);
      setIsOpen(false);
    }
  };

  const handleCustomCurrency = () => {
    if (customCurrency && customCurrency.length === 3) {
      setCurrency(customCurrency.toUpperCase());
      setCustomCurrency('');
      setIsOpen(false);
    }
  };

  const handleReset = () => {
    resetToAutoDetected();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Settings className="w-4 h-4 mr-2" />
          {currencyInfo.symbol} {currencyInfo.code}
          {userOverride && <span className="ml-1 text-xs text-muted-foreground">(Manual)</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Currency Settings</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              Current: <strong>{currencyInfo.symbol} {currencyInfo.code}</strong> ({currencyInfo.name})
              {userOverride && <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Manual Override</span>}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Popular Currencies</Label>
              <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a currency" />
                </SelectTrigger>
                <SelectContent>
                  {POPULAR_CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.code} - {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Custom Currency Code</Label>
              <div className="flex gap-2">
                <Input
                  value={customCurrency}
                  onChange={(e) => setCustomCurrency(e.target.value.toUpperCase())}
                  placeholder="e.g., SGD"
                  maxLength={3}
                  className="uppercase"
                />
                <Button onClick={handleCustomCurrency} disabled={!customCurrency || customCurrency.length !== 3}>
                  Set
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Enter a 3-letter ISO currency code
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handleSave} className="flex-1">
              Save Changes
            </Button>
            {userOverride && (
              <Button onClick={handleReset} variant="outline">
                <RotateCcw className="w-4 h-4 mr-2" />
                Auto-detect
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};