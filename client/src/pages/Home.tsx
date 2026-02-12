import { Layout } from "@/components/Layout";
import { QuizCard } from "@/components/QuizCard";
import { useQuizzes } from "@/hooks/use-quizzes";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

export default function Home() {
  const { data: quizzes, isLoading, isError } = useQuizzes();

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <Skeleton className="h-10 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-card rounded-xl border p-6 h-64 flex flex-col">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-5/6 mb-auto" />
              <Skeleton className="h-10 w-28" />
            </div>
          ))}
        </div>
      </Layout>
    );
  }

  if (isError) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-600 mb-6">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Unable to load quizzes</h2>
          <p className="text-muted-foreground max-w-md">
            We couldn't connect to the server. Please try checking your connection and refreshing the page.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto mb-12 text-center">
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
          Test Your Knowledge
        </h2>
        <p className="text-lg text-muted-foreground">
          Select a subject below to begin your assessment. Our quizzes are designed to challenge and educate.
        </p>
      </div>

      {quizzes && quizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
          <p className="text-muted-foreground">No quizzes available at the moment.</p>
        </div>
      )}
    </Layout>
  );
}
