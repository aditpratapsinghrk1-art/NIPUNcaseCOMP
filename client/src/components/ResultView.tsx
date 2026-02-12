import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import { type Attempt } from "@shared/schema";
import { CheckCircle, RefreshCcw, Home, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ResultViewProps {
  attempt: Attempt;
}

export function ResultView({ attempt }: ResultViewProps) {
  const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
  const isPassing = percentage >= 60;

  useEffect(() => {
    if (percentage > 70) {
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [percentage]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-xl mx-auto text-center"
    >
      <div className="bg-card rounded-2xl p-8 md:p-12 border border-border shadow-xl shadow-black/5 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-primary/80 to-primary/60" />

        <div className="mb-8 flex justify-center">
          <div className="relative">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-muted/30"
              />
              <motion.circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={440}
                strokeDashoffset={440 - (440 * percentage) / 100}
                className={isPassing ? "text-green-500" : "text-amber-500"}
                initial={{ strokeDashoffset: 440 }}
                animate={{ strokeDashoffset: 440 - (440 * percentage) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
              />
            </svg>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <span className="text-4xl font-bold font-serif text-foreground">
                {percentage}%
              </span>
            </div>
          </div>
        </div>

        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
          {isPassing ? "Excellent Work!" : "Keep Learning!"}
        </h2>
        
        <p className="text-muted-foreground mb-8">
          You scored <strong className="text-foreground">{attempt.score}</strong> out of <strong className="text-foreground">{attempt.totalQuestions}</strong> questions correctly, {attempt.studentName}.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto gap-2">
              <Home className="w-4 h-4" /> Return Home
            </Button>
          </Link>
          <Button 
            className="w-full sm:w-auto gap-2"
            onClick={() => window.location.reload()}
          >
            <RefreshCcw className="w-4 h-4" /> Retake Quiz
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
