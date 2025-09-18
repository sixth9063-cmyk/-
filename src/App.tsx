import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { User, Session } from '@supabase/supabase-js';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { Auth } from "@/pages/Auth";
import { EmailConfirmed } from "@/pages/EmailConfirmed";
import { ValidationDashboard } from "@/components/Dashboard/ValidationDashboard";
import { AdminDashboard } from "@/components/Admin/AdminDashboard";

const queryClient = new QueryClient();

const AppContent = () => {
  const { user, loading: authLoading, signOut, signIn, signUp, signInWithGoogle } = useAuth();
  const { profile, role, loading: profileLoading } = useProfile(user);
  const { toast } = useToast();

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Logged Out",
      description: "You have been securely logged out"
    });
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <Auth 
      onSignIn={signIn} 
      onSignUp={signUp}
      onGoogleSignIn={signInWithGoogle}
    />;
  }

  if (role === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return <ValidationDashboard profile={profile} onLogout={handleLogout} />;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router>
          <div className="dark">
            <Routes>
              <Route path="/email-confirmed" element={<EmailConfirmed />} />
              <Route path="/*" element={<AppContent />} />
            </Routes>
          </div>
          <Toaster />
          <Sonner />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
