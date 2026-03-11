import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserConstraints } from "@shared/identity";

export interface User {
  id: string;
  username: string;
  role?: string;
  years?: string;
  domain?: string;
  self_desc?: string;
  become?: string;
  build?: string;
  frontier?: string;
  portfolio?: string;
  past_projects?: string;
  skills?: string;
  identity_profile?: Record<string, unknown> | null;
  constraints?: UserConstraints | null;
  onboarding_complete?: boolean | string | null;
}

export function isOnboardingComplete(user?: Pick<User, "onboarding_complete"> | null) {
  return user?.onboarding_complete === true || user?.onboarding_complete === "true";
}

export function useUser() {
  const queryClient = useQueryClient();
  const syncUserCache = (nextUser: User) => {
    queryClient.setQueryData(["user"], nextUser);
  };

  const { data: user, isLoading, refetch } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const res = await fetch("/api/user");
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json() as Promise<User>;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const updateOnboarding = async (data: Partial<User>) => {
    try {
      const res = await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      if (!res.ok) throw new Error("Failed to update onboarding");
      const updated = await res.json() as User;
      syncUserCache(updated);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      return updated;
    } catch (error) {
      console.error("Error updating onboarding:", error);
      throw error;
    }
  };

  const updateUser = async (data: Partial<User>) => {
    const res = await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update user");
    const updated = await res.json() as User;
    syncUserCache(updated);
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["identity"] });
    return updated;
  };

  const resetOnboarding = async () => {
    try {
      const res = await fetch("/api/user/onboarding/reset", {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to reset onboarding");
      const updated = await res.json() as User;
      syncUserCache(updated);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      return updated;
    } catch (error) {
      console.error("Error resetting onboarding:", error);
      throw error;
    }
  };

  return {
    user,
    isLoading,
    updateUser,
    updateOnboarding,
    resetOnboarding,
    refetch,
  };
}
