import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Shield } from 'lucide-react';

export const EmailConfirmed = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto redirect to main page after 10 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigate]);

  const handleContinue = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
      <Card className="w-full max-w-md animate-scale-in banking-card text-center">
        <CardHeader>
          <div className="banking-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl animate-slide-in-up text-success">
            Email Confirmed Successfully!
          </CardTitle>
        </CardHeader>
        <CardContent className="animate-slide-in-up space-y-6">
          <div className="status-verified">
            <Shield className="w-6 h-6 text-success" />
            <div className="text-left">
              <p className="font-semibold text-success">Account Verified</p>
              <p className="text-sm text-muted-foreground">Your email has been successfully confirmed</p>
            </div>
          </div>
          
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              Welcome to X-FDIC Banking Platform! Your account is now fully activated and ready to use.
            </p>
            
            <Button 
              onClick={handleContinue}
              className="w-full banking-gradient text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              Continue to Banking Platform
            </Button>
            
            <p className="text-xs text-muted-foreground">
              You will be automatically redirected in 10 seconds
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};