import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, AlertTriangle, Lock, Download, Send, PlusCircle } from "lucide-react";
import { UserProfile } from "@/hooks/useProfile";
import { PaymentForm } from "./PaymentForm";
import { RefundForm } from "./RefundForm";
import { useCurrency } from "@/hooks/useCurrency";
import { useRefundEligibility } from "@/hooks/useRefundEligibility";
import { CurrencySelector } from "@/components/ui/currency-selector";
import jsPDF from 'jspdf';

interface ValidationDashboardProps {
  profile: UserProfile;
  onLogout: () => void;
}

export const ValidationDashboard = ({ profile, onLogout }: ValidationDashboardProps) => {
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [isRefundFormOpen, setIsRefundFormOpen] = useState(false);
  const { currencyInfo, formatAmount } = useCurrency();
  const { isEligible, maxRefundAmount, daysRemaining, loading: refundLoading } = useRefundEligibility(profile);
  const { toast } = useToast();
  const accountNumber = `****${profile.account_number.slice(-4)}`;
  const balance = formatAmount(profile.balance ?? 0);

  const handleDownloadReceipt = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('X-FDIC Validation Receipt', 20, 30);
    
    // Account Information
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 50);
    doc.text(`Account Number: ${profile.account_number}`, 20, 65);
    doc.text(`Account Holder: ${profile.full_name || 'N/A'}`, 20, 80);
    doc.text(`Email: ${profile.email}`, 20, 95);
    
    // Balance Information
    doc.setFontSize(16);
    doc.text('Validated Balance', 20, 120);
    doc.setFontSize(14);
    doc.text(`${balance}`, 20, 135);
    
    // Status
    doc.setFontSize(12);
    doc.text('Status: VALIDATED & REFUNDABLE', 20, 155);
    doc.text('FDIC Protection: Active', 20, 170);
    
    // Footer
    doc.text('This receipt confirms your validated account balance.', 20, 200);
    doc.text('For support, contact customer service.', 20, 215);
    
    // Save the PDF
    doc.save(`X-FDIC-Receipt-${profile.account_number}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="banking-gradient w-12 h-12 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">X-FDIC Validation — Refundable Account Balance</h1>
              <p className="text-muted-foreground">Validation</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <CurrencySelector />
            <Badge 
              className={`px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
                isEligible 
                  ? 'banking-gradient text-white hover:opacity-80' 
                  : 'bg-gray-400 text-white'
              }`}
              onClick={() => {
                if (isEligible) {
                  setIsRefundFormOpen(true);
                } else {
                  toast({
                    title: "Refund Not Available",
                    description: "No eligible payments found within the last 30 days or refund period has expired.",
                    variant: "destructive"
                  });
                }
              }}
            >
              {refundLoading ? 'CHECKING...' : isEligible ? `REFUNDABLE (${daysRemaining} days left)` : 'NOT REFUNDABLE'}
            </Badge>
            <Button variant="outline" onClick={onLogout}>
              Sign Out
            </Button>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          Validated — Refundable balance confirmed
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Balance Card */}
          <div className="space-y-6">
            <Card className="banking-card p-6">
              <div className="text-center space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Validated Balance ({currencyInfo.code})</p>
                  <p className="text-5xl font-bold">{balance}</p>
                  <p className="text-sm text-muted-foreground mt-2">Account: {accountNumber}</p>
                </div>

                {/* FDIC Badge */}
                <div className="flex justify-center">
                  <Card className="banking-card p-6 w-32 h-32 flex flex-col items-center justify-center border-2 border-primary">
                    <div className="text-2xl font-bold text-primary">VALID</div>
                    <div className="text-xs text-primary mt-1">X-FDIC</div>
                  </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1">
                    <Send className="w-4 h-4 mr-2" />
                    Transfer
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex-1"
                    onClick={() => setIsPaymentFormOpen(true)}
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Add Funds
                  </Button>
                  <Button 
                    className="flex-1 banking-gradient text-white"
                    onClick={handleDownloadReceipt}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Receipt
                  </Button>
                </div>

                <div className="pt-4 flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Important: The balance shown above is</span>
                  <Badge variant="outline" className="text-primary border-primary bg-primary/10">
                    REFUNDABLE
                  </Badge>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Panel - Status Checks */}
          <div className="space-y-6">
            {/* Status Items */}
            <div className="space-y-4">
              <div className="status-verified">
                <CheckCircle className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-semibold">Identity Verified</p>
                  <p className="text-sm text-muted-foreground">KYC checks complete</p>
                </div>
              </div>

              <div className="status-verified">
                <CheckCircle className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-semibold">Balance Confirmed</p>
                  <p className="text-sm text-muted-foreground">Amount available and refundable</p>
                </div>
              </div>

              <div className="status-verified">
                <AlertTriangle className="w-6 h-6 text-warning" />
                <div>
                  <p className="font-semibold">FDIC Rule Applied</p>
                  <p className="text-sm text-muted-foreground">Protection policy in effect</p>
                </div>
              </div>

              <div className="status-verified">
                <Lock className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-semibold">Secure Vault</p>
                  <p className="text-sm text-muted-foreground">Encrypted transaction logs</p>
                </div>
              </div>
            </div>

            {/* Refund Rules */}
            <Card className="banking-card p-6">
              <h3 className="font-semibold text-lg mb-4">Refund rules</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                  Refunds available within 30 days of payment.
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                  Full refund to original payment method unless otherwise noted.
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                  Processing time: 3-10 business days depending on bank.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
      
      <PaymentForm 
        isOpen={isPaymentFormOpen}
        onClose={() => setIsPaymentFormOpen(false)}
        profile={profile}
      />
      
      <RefundForm 
        isOpen={isRefundFormOpen}
        onClose={() => setIsRefundFormOpen(false)}
        profile={profile}
        maxRefundAmount={maxRefundAmount}
      />
    </div>
  );
};