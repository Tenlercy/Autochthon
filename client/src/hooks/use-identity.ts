import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { IdentityProfile, IdentitySummary, UpdateIdentityProfileInput } from "@shared/identity";

type IdentityResponse = {
  profile: IdentityProfile;
  summary: IdentitySummary;
};

export function useIdentity() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["identity"],
    queryFn: async () => {
      const res = await fetch("/api/identity");
      if (!res.ok) throw new Error("Failed to fetch identity profile");
      return res.json() as Promise<IdentityResponse>;
    },
    staleTime: 5 * 60 * 1000,
  });

  const updateIdentity = async (input: UpdateIdentityProfileInput) => {
    const res = await fetch("/api/identity", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error("Failed to update identity profile");
    const updated = await res.json() as IdentityResponse;
    queryClient.setQueryData(["identity"], updated);
    await queryClient.invalidateQueries({ queryKey: ["user"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    return updated;
  };

  return {
    ...query,
    updateIdentity,
  };
}
