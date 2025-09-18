import { useAuth } from '@/hooks/useAuth';
import { useProfile } from "@/hooks/useProfile";
import { Auth } from "@/pages/Auth";
import { ValidationDashboard } from "@/components/Dashboard/ValidationDashboard";
import { AdminDashboard } from "@/components/Admin/AdminDashboard";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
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

export default Index;
