import { useQuery } from "@tanstack/react-query";
import { ReactNode, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { fetchCurrentUser } from "@/features/auth/authApi";
import { useAuthStore } from "@/features/auth/authStore";
import { LoadingState } from "@/shared/components/LoadingState";

type AuthGuardProps = {
  children: ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  const currentUserQuery = useQuery({
    queryKey: ["auth", "me", token],
    queryFn: () => fetchCurrentUser(token!),
    enabled: Boolean(token) && !user,
    retry: false,
    staleTime: 0,
  });

  useEffect(() => {
    if (currentUserQuery.data) {
      setUser(currentUserQuery.data);
    }
  }, [currentUserQuery.data, setUser]);

  useEffect(() => {
    if (currentUserQuery.isError) {
      clearSession();
    }
  }, [clearSession, currentUserQuery.isError]);

  if (!token || currentUserQuery.isError) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (!user && currentUserQuery.isLoading) {
    return <LoadingState label="認証状態を確認しています" testId="auth-loading" />;
  }

  return children;
}
