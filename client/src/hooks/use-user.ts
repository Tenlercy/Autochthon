import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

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
  constraints?: Record<string, any>;
  onboarding_complete?: string;
}

export function useUser() {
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
      const updated = await res.json();
      await refetch();
      return updated;
    } catch (error) {
      console.error("Error updating onboarding:", error);
      throw error;
    }
  };

  return {
    user,
    isLoading,
    updateOnboarding,
    refetch,
  };
}
