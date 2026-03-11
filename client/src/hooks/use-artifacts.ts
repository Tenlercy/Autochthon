import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Artifact, CreateArtifactInput, UpdateArtifactInput } from "@shared/artifacts";

export function useArtifacts() {
  const queryClient = useQueryClient();

  const artifactsQuery = useQuery({
    queryKey: ["/api/artifacts"],
    queryFn: async () => {
      const res = await fetch("/api/artifacts");
      if (!res.ok) throw new Error("Failed to load artifacts");
      return res.json() as Promise<Artifact[]>;
    },
    staleTime: 60_000,
  });

  const createArtifact = useMutation({
    mutationFn: async (payload: CreateArtifactInput) => {
      const res = await apiRequest("POST", "/api/artifacts", payload);
      return res.json() as Promise<Artifact>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/artifacts"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  const updateArtifact = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdateArtifactInput }) => {
      const res = await apiRequest("PATCH", `/api/artifacts/${id}`, updates);
      return res.json() as Promise<Artifact>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/artifacts"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  const generateArtifact = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/artifacts/${id}/generate`);
      return res.json() as Promise<Artifact>;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/artifacts"] });
    },
  });

  const publishArtifact = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/artifacts/${id}/publish`);
      return res.json() as Promise<Artifact>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/artifacts"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  return {
    ...artifactsQuery,
    createArtifact: createArtifact.mutateAsync,
    updateArtifact: updateArtifact.mutateAsync,
    generateArtifact: generateArtifact.mutateAsync,
    publishArtifact: publishArtifact.mutateAsync,
    isSaving:
      createArtifact.isPending ||
      updateArtifact.isPending ||
      generateArtifact.isPending ||
      publishArtifact.isPending,
  };
}
