import { useGetMe } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, error } = useGetMe({ 
    query: { 
      retry: false,
      staleTime: 5 * 60 * 1000 // 5 mins
    } 
  });

  useEffect(() => {
    if (!isLoading) {
      if (error || !user) {
        setLocation("/");
      } else if (requireAdmin && !user.isAdmin) {
        setLocation("/dashboard");
      }
    }
  }, [user, isLoading, error, setLocation, requireAdmin]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading your workspace...</p>
      </div>
    );
  }

  if (error || !user || (requireAdmin && !user.isAdmin)) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}
