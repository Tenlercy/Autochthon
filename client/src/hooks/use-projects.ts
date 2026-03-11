import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CreateAutopilotSprintInput, Sprint, TaskStatus } from "@shared/projects";

export function useProjects() {
  const queryClient = useQueryClient();

  const projectsQuery = useQuery({
    queryKey: ["/api/projects"],
    queryFn: async () => {
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to load projects");
      return res.json() as Promise<Sprint[]>;
    },
    staleTime: 60_000,
  });

  const updateTask = useMutation({
    mutationFn: async ({ sprintId, taskId, status }: { sprintId: number; taskId: number; status: TaskStatus }) => {
      const res = await apiRequest("PATCH", `/api/projects/${sprintId}/tasks/${taskId}`, { status });
      return res.json() as Promise<Sprint>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  const createAutopilotSprint = useMutation({
    mutationFn: async (payload: CreateAutopilotSprintInput) => {
      const res = await apiRequest("POST", "/api/projects/autopilot", payload);
      return res.json() as Promise<Sprint>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  return {
    ...projectsQuery,
    updateTask: updateTask.mutateAsync,
    createAutopilotSprint: createAutopilotSprint.mutateAsync,
    isSaving: updateTask.isPending || createAutopilotSprint.isPending,
  };
}
