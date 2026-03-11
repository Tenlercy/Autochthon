import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CreateIdeaInput, Idea, UpdateIdeaInput } from "@shared/ideas";

export function useIdeas() {
  const queryClient = useQueryClient();

  const ideasQuery = useQuery({
    queryKey: ["/api/ideas"],
    queryFn: async () => {
      const res = await fetch("/api/ideas");
      if (!res.ok) throw new Error("Failed to load ideas");
      return res.json() as Promise<Idea[]>;
    },
    staleTime: 60_000,
  });

  const createIdea = useMutation({
    mutationFn: async (payload: CreateIdeaInput) => {
      const res = await apiRequest("POST", "/api/ideas", payload);
      return res.json() as Promise<Idea>;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
    },
  });

  const updateIdea = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdateIdeaInput }) => {
      const res = await apiRequest("PATCH", `/api/ideas/${id}`, updates);
      return res.json() as Promise<Idea>;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
    },
  });

  return {
    ...ideasQuery,
    createIdea: createIdea.mutateAsync,
    updateIdea: updateIdea.mutateAsync,
    isSaving: createIdea.isPending || updateIdea.isPending,
  };
}
