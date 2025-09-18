import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { UserProfile } from "@/hooks/useProfile";
import { useCurrency } from "@/hooks/useCurrency";
import { CurrencySelector } from "@/components/ui/currency-selector";

interface RefundFormProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  maxRefundAmount: number;
}

export const RefundForm = ({ isOpen, onClose, profile, maxRefundAmount }: RefundFormProps) => {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { currencyInfo, formatAmount } = useCurrency();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Error",
        description: "Enter a valid refund amount greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (parseFloat(amount) > maxRefundAmount) {
      toast({
        title: "Error",
        description: `Amount exceeds maximum refundable (${formatAmount(maxRefundAmount)})`,
        variant: "destructive",
      });
      return;
    }

    if (!reason) {
      toast({
        title: "Error",
        description: "Please provide a refund reason",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("refund_requests").insert({
        user_id: profile.user_id,
        amount: parseFloat(amount),
        reason,
        email: profile.email,
      });

      if (error) throw error;

      toast({
        title: "Refund Request Submitted",
        description: "Your refund request has been submitted. You will be notified once processed.",
      });

      onClose();
      setAmount("");
      setReason("");
    } catch (error) {
      console.error("Error submitting refund request:", error);
      toast({
        title: "Error",
        description: "Failed to submit refund request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Request Refund
            <CurrencySelector />
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount Section */}
          <div className="space-y-2">
            <Label htmlFor="amount">Refund Amount ({currencyInfo.code})</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                {currencyInfo.symbol}
              </span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                max={maxRefundAmount}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8"
                placeholder="0.00"
              />
            </div>
            {amount && !isNaN(parseFloat(amount)) && (
              <p className="text-sm text-muted-foreground">
                You're requesting: {formatAmount(parseFloat(amount))} (Max:{" "}
                {formatAmount(maxRefundAmount)})
              </p>
            )}
          </div>

          {/* Reason */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Refund Reason</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="reason" className="text-xs text-muted-foreground">
                Provide details
              </Label>
              <Input
                id="reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for refund"
              />
            </CardContent>
          </Card>

          {/* Submit */}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Submitting..." : "Submit Refund Request"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
