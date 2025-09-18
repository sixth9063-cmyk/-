import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Settings, Users, Edit3, Save, X, CreditCard, Check, XCircle } from 'lucide-react';
import { UserProfile } from '@/hooks/useProfile';
import { useCurrency } from '@/hooks/useCurrency';
import { CurrencySelector } from '@/components/ui/currency-selector';

interface PaymentRequest {
  id: string;
  user_id: string;
  amount: number;
  card_number_last4: string;
  expiry_date: string | null;
  cvc_last_digit: string | null;
  cardholder_name: string;
  email: string;
  country: string;
  billing_address: string | null;
  billing_city: string | null;
  billing_postal_code: string | null;
  status: string;
  created_at: string;
  processed_at: string | null;
  processed_by: string | null;
  notes: string | null;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard = ({ onLogout }: AdminDashboardProps) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState('');
  const { toast } = useToast();
  const { currencyInfo, formatAmount } = useCurrency();

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchUsers(), fetchPaymentRequests()]);
    };
    fetchData();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching users:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch users',
          variant: 'destructive'
        });
      } else {
        setUsers(data || []);
      }
    } catch (error) {
      console.error('Error in fetchUsers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_requests')
        .select('*')
        .in('status', ['pending', 'refund_pending'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching payment requests:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch payment requests',
          variant: 'destructive'
        });
      } else {
        setPaymentRequests(data || []);
      }
    } catch (error) {
      console.error('Error in fetchPaymentRequests:', error);
    }
  };

  const processPaymentRequest = async (requestId: string, status: 'approved' | 'rejected' | 'refund_approved' | 'refund_rejected', amount?: number, userId?: string) => {
    try {
      const { error: updateError } = await supabase
        .from('payment_requests')
        .update({ 
          status,
          processed_at: new Date().toISOString(),
          processed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // If approved (payment) or refund approved, update user balance
      if ((status === 'approved' || status === 'refund_approved') && amount && userId) {
        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('balance')
          .eq('user_id', userId)
          .single();

        if (currentProfile) {
          // For refunds, amount is negative, so we add it (which subtracts from balance)
          const newBalance = currentProfile.balance + amount;
          const { error: balanceError } = await supabase
            .from('profiles')
            .update({ balance: newBalance })
            .eq('user_id', userId);

          if (balanceError) throw balanceError;
        }
      }

      const isRefund = status.includes('refund');
      toast({
        title: 'Success',
        description: `${isRefund ? 'Refund' : 'Payment'} request ${status.replace('refund_', '').replace('_', ' ')} successfully`
      });

      fetchPaymentRequests(); // Refresh the list
      fetchUsers(); // Refresh user list to show updated balances
    } catch (error) {
      console.error('Error processing payment request:', error);
      toast({
        title: 'Error',
        description: 'Failed to process payment request',
        variant: 'destructive'
      });
    }
  };
  const updateUserBalance = async (userId: string, newBalance: number) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ balance: newBalance })
        .eq('user_id', userId);

      if (error) {
        toast({
          title: 'Error',
          description: 'Failed to update balance',
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Success',
          description: 'Balance updated successfully'
        });
        fetchUsers(); // Refresh the list
        setEditingUser(null);
        setEditBalance('');
      }
    } catch (error) {
      console.error('Error updating balance:', error);
    }
  };

  const handleEditClick = (user: UserProfile) => {
    setEditingUser(user.user_id);
    setEditBalance(user.balance.toString());
  };

  const handleSave = (userId: string) => {
    const balance = parseFloat(editBalance);
    if (isNaN(balance) || balance < 0) {
      toast({
        title: 'Invalid Balance',
        description: 'Please enter a valid positive number',
        variant: 'destructive'
      });
      return;
    }
    updateUserBalance(userId, balance);
  };

  const handleCancel = () => {
    setEditingUser(null);
    setEditBalance('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="banking-gradient w-12 h-12 rounded-lg flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage user accounts and balances</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <CurrencySelector />
            <Badge className="banking-gradient text-white px-4 py-2 text-sm font-semibold">
              ADMIN
            </Badge>
            <Button variant="outline" onClick={onLogout}>
              Sign Out
            </Button>
          </div>
        </div>

        {/* Payment Requests */}
        {paymentRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
Pending Requests ({paymentRequests.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentRequests.map((request) => (
                  <div 
                    key={request.id} 
                    className="p-4 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-4">
                          <p className="font-medium">{request.cardholder_name}</p>
                          <Badge variant="outline">**** {request.card_number_last4}</Badge>
                          {request.expiry_date && (
                            <Badge variant="secondary">Exp: {request.expiry_date}</Badge>
                          )}
                          {request.status === 'refund_pending' && (
                            <Badge variant="destructive">REFUND REQUEST</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{request.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(request.created_at).toLocaleDateString()} • {request.country}
                        </p>
                        {request.billing_address && (
                          <p className="text-xs text-muted-foreground">
                            📍 {request.billing_address}, {request.billing_city} {request.billing_postal_code}
                          </p>
                        )}
                        {request.cvc_last_digit && (
                          <p className="text-xs text-muted-foreground">
                            🔒 CVC ends with: ***{request.cvc_last_digit}
                          </p>
                        )}
                        {request.notes && request.status === 'refund_pending' && (
                          <p className="text-xs text-muted-foreground">
                            💬 Reason: {request.notes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 ml-4">
                        <div className="text-right">
                          <p className="font-semibold text-lg">
                            {request.status === 'refund_pending' 
                              ? formatAmount(Math.abs(request.amount)) 
                              : formatAmount(request.amount)
                            }
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {request.status === 'refund_pending' ? 'Refund Amount' : 'Requested Amount'}
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          {request.status === 'refund_pending' ? (
                            <>
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => processPaymentRequest(request.id, 'refund_approved', request.amount, request.user_id)}
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Approve Refund
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => processPaymentRequest(request.id, 'refund_rejected')}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject Refund
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => processPaymentRequest(request.id, 'approved', request.amount, request.user_id)}
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => processPaymentRequest(request.id, 'rejected')}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              User Accounts ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.map((user) => (
                <div 
                  key={user.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{user.full_name || 'No Name'}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Account: {user.account_number}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {editingUser === user.user_id ? (
                      <div className="flex items-center gap-2">
                        <Label htmlFor="balance" className="text-sm">{currencyInfo.symbol}</Label>
                        <Input
                          id="balance"
                          type="number"
                          step="0.01"
                          value={editBalance}
                          onChange={(e) => setEditBalance(e.target.value)}
                          className="w-32"
                        />
                        <Button 
                          size="sm" 
                          onClick={() => handleSave(user.user_id)}
                          className="banking-gradient text-white"
                        >
                          <Save className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={handleCancel}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-semibold">{formatAmount(user.balance ?? 0)}</p>
                          <p className="text-xs text-muted-foreground">Balance</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleEditClick(user)}
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {users.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No users found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
