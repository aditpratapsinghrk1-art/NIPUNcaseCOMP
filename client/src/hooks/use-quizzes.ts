import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type SubmitAttemptRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// GET /api/quizzes
export function useQuizzes() {
  return useQuery({
    queryKey: [api.quizzes.list.path],
    queryFn: async () => {
      const res = await fetch(api.quizzes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch quizzes");
      return api.quizzes.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/quizzes/:id
export function useQuiz(id: number) {
  return useQuery({
    queryKey: [api.quizzes.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.quizzes.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch quiz details");
      return api.quizzes.get.responses[200].parse(await res.json());
    },
    enabled: !!id, // Only run if ID is valid
  });
}

// POST /api/attempts
export function useSubmitAttempt() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: SubmitAttemptRequest) => {
      const res = await fetch(api.attempts.submit.path, {
        method: api.attempts.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
           const error = api.attempts.submit.responses[400].parse(await res.json());
           throw new Error(error.message);
        }
        throw new Error("Failed to submit quiz");
      }
      return api.attempts.submit.responses[201].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
