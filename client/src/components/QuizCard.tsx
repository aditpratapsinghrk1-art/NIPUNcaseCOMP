import { Link } from "wouter";
import { ArrowRight, Clock, BookOpen } from "lucide-react";
import { type Quiz } from "@shared/schema";
import { cn } from "@/lib/utils";

interface QuizCardProps {
  quiz: Quiz;
  className?: string;
}

export function QuizCard({ quiz, className }: QuizCardProps) {
  // Generate a random-ish gradient based on ID to make cards look distinct but cohesive
  const gradients = [
    "from-blue-50 to-indigo-50",
    "from-emerald-50 to-teal-50", 
    "from-amber-50 to-orange-50",
    "from-rose-50 to-pink-50"
  ];
  const bgGradient = gradients[quiz.id % gradients.length];

  return (
    <div className={cn(
      "group relative flex flex-col bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden",
      className
    )}>
      {/* Decorative top strip */}
      <div className={cn("h-3 w-full bg-gradient-to-r", bgGradient)} />
      
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="p-2 rounded-lg bg-primary/5 text-primary">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
          {quiz.title}
        </h3>
        
        <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
          {quiz.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex items-center text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5 mr-1.5" />
            <span>Self-paced</span>
          </div>

          <Link href={`/quiz/${quiz.id}`} className="no-underline">
            <button className="inline-flex items-center text-sm font-semibold text-primary hover:translate-x-1 transition-transform cursor-pointer">
              Start Quiz <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
