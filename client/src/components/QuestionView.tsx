import { motion } from "framer-motion";
import { type Question } from "@shared/schema";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";

interface QuestionViewProps {
  question: Omit<Question, 'correctOption'>;
  selectedOptionIndex?: number;
  onSelectOption: (index: number) => void;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionView({ 
  question, 
  selectedOptionIndex, 
  onSelectOption,
  questionNumber,
  totalQuestions
}: QuestionViewProps) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="max-w-3xl mx-auto"
    >
      <div className="mb-8">
        <span className="text-sm font-semibold text-primary/60 tracking-wider uppercase">
          Question {questionNumber} of {totalQuestions}
        </span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mt-3 leading-tight">
          {question.text}
        </h2>
      </div>

      <div className="space-y-3">
        {question.options.map((option, index) => {
          const isSelected = selectedOptionIndex === index;
          
          return (
            <button
              key={index}
              onClick={() => onSelectOption(index)}
              className={cn(
                "w-full text-left p-4 md:p-5 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 group relative overflow-hidden",
                isSelected 
                  ? "border-primary bg-primary/5 text-primary" 
                  : "border-border bg-white hover:border-primary/30 hover:bg-muted/30 text-foreground"
              )}
            >
              <div className={cn(
                "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                isSelected ? "border-primary bg-primary text-white" : "border-muted-foreground/30 group-hover:border-primary/50"
              )}>
                {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
              </div>
              
              <span className={cn(
                "font-medium text-lg",
                isSelected ? "font-semibold" : ""
              )}>
                {option}
              </span>

              {/* Subtle texture for selected state */}
              {isSelected && (
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
