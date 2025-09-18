import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from './useProfile';

interface RefundEligibility {
  isEligible: boolean;
  maxRefundAmount: number;
  eligiblePayments: any[];
  daysRemaining: number;
  loading: boolean;
}

export const useRefundEligibility = (profile: UserProfile | null) => {
  const [eligibility, setEligibility] = useState<RefundEligibility>({
    isEligible: false,
    maxRefundAmount: 0,
    eligiblePayments: [],
    daysRemaining: 0,
    loading: true
  });

  useEffect(() => {
    if (!profile) {
      setEligibility({
        isEligible: false,
        maxRefundAmount: 0,
        eligiblePayments: [],
        daysRemaining: 0,
        loading: false
      });
      return;
    }

    checkRefundEligibility();
  }, [profile]);

  const checkRefundEligibility = async () => {
    if (!profile) return;

    try {
      setEligibility(prev => ({ ...prev, loading: true }));

      // Get all approved payments and processed refunds for this user within the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: recentTransactions, error } = await supabase
        .from('payment_requests')
        .select('amount, status, processed_at')
        .eq('user_id', profile.user_id)
        .in('status', ['approved', 'refund_approved'])
        .gte('processed_at', thirtyDaysAgo.toISOString())
        .order('processed_at', { ascending: false });

      if (error) {
        console.error('Error fetching payment history:', error);
        setEligibility({
          isEligible: false,
          maxRefundAmount: 0,
          eligiblePayments: [],
          daysRemaining: 0,
          loading: false
        });
        return;
      }

      // Calculate net refundable amount (deposits + refunds, since refunds are negative)
      const transactions = recentTransactions || [];
      const maxRefundAmount = transactions.reduce((total, payment) => total + payment.amount, 0);
      
      // Filter to only original approved payments to find eligible payments and calculate days
      const eligiblePayments = transactions.filter(t => t.status === 'approved');
      
      // Find the oldest eligible payment to calculate days remaining
      let daysRemaining = 0;
      if (eligiblePayments.length > 0) {
        const oldestPayment = eligiblePayments[eligiblePayments.length - 1];
        const paymentDate = new Date(oldestPayment.processed_at);
        const expiryDate = new Date(paymentDate);
        expiryDate.setDate(expiryDate.getDate() + 30);
        const today = new Date();
        daysRemaining = Math.max(0, Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
      }

      setEligibility({
        isEligible: maxRefundAmount > 0 && daysRemaining > 0,
        maxRefundAmount,
        eligiblePayments,
        daysRemaining,
        loading: false
      });
    } catch (error) {
      console.error('Error checking refund eligibility:', error);
      setEligibility({
        isEligible: false,
        maxRefundAmount: 0,
        eligiblePayments: [],
        daysRemaining: 0,
        loading: false
      });
    }
  };

  return {
    ...eligibility,
    refetch: checkRefundEligibility
  };
};