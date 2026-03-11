import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CreateReviewInput, Review } from "@shared/reviews";

export function useReviews() {
  const queryClient = useQueryClient();

  const reviewsQuery = useQuery({
    queryKey: ["/api/reviews"],
    queryFn: async () => {
      const res = await fetch("/api/reviews");
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json() as Promise<Review[]>;
    },
    staleTime: 60_000,
  });

  const createReview = useMutation({
    mutationFn: async (payload: CreateReviewInput) => {
      const res = await apiRequest("POST", "/api/reviews", payload);
      return res.json() as Promise<Review>;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  return {
    ...reviewsQuery,
    createReview: createReview.mutateAsync,
    isSaving: createReview.isPending,
  };
}
