import { useState } from "react";
import { useRoute } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuiz, useSubmitAttempt } from "@/hooks/use-quizzes";
import { Layout } from "@/components/Layout";
import { QuestionView } from "@/components/QuestionView";
import { ResultView } from "@/components/ResultView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, ChevronLeft, Loader2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type QuizStage = 'intro' | 'questions' | 'submitting' | 'result';

export default function QuizPage() {
  const [, params] = useRoute("/quiz/:id");
  const quizId = parseInt(params?.id || "0");
  const { toast } = useToast();

  const { data: quiz, isLoading, isError } = useQuiz(quizId);
  const submitAttempt = useSubmitAttempt();

  const [stage, setStage] = useState<QuizStage>('intro');
  const [studentName, setStudentName] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finalAttempt, setFinalAttempt] = useState<any>(null);

  if (isLoading) return <QuizSkeleton />;
  if (isError || !quiz) return <QuizError />;

  const questions = quiz.questions;
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progress = ((Object.keys(answers).length) / totalQuestions) * 100;

  const handleStart = () => {
    if (!studentName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter your name to begin the quiz.",
        variant: "destructive"
      });
      return;
    }
    setStage('questions');
  };

  const handleOptionSelect = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    // Check if all questions are answered
    if (Object.keys(answers).length < totalQuestions) {
      toast({
        title: "Incomplete Quiz",
        description: "Please answer all questions before submitting.",
        variant: "destructive"
      });
      return;
    }

    setStage('submitting');
    
    try {
      const result = await submitAttempt.mutateAsync({
        quizId,
        studentName,
        answers
      });
      setFinalAttempt(result);
      setStage('result');
    } catch (error) {
      setStage('questions'); // Go back to allow retry
      // Error handling is done in mutation hook
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto mt-12 bg-card rounded-2xl border border-border shadow-lg p-8 md:p-12 text-center"
            >
              <h1 className="text-3xl font-serif font-bold mb-4">{quiz.title}</h1>
              <p className="text-muted-foreground mb-8">{quiz.description}</p>
              
              <div className="space-y-4">
                <div className="text-left">
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Enter your name to start
                  </label>
                  <Input
                    placeholder="John Doe"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="h-12 text-lg"
                    autoFocus
                  />
                </div>
                
                <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground text-left space-y-2">
                  <p>• {questions.length} questions</p>
                  <p>• No time limit</p>
                  <p>• Results shown immediately</p>
                </div>

                <Button 
                  onClick={handleStart} 
                  className="w-full h-12 text-lg mt-4"
                  size="lg"
                >
                  Start Quiz
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 'questions' && (
            <div key="questions" className="space-y-8">
              {/* Header / Progress */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground truncate max-w-xs sm:max-w-md">
                      {quiz.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {studentName} • {Object.keys(answers).length} answered
                    </p>
                  </div>
                  <span className="text-sm font-medium text-primary">
                    {Math.round(progress)}% Complete
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Question Card */}
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6 md:p-10 min-h-[400px] flex flex-col justify-center">
                <QuestionView
                  question={currentQuestion}
                  selectedOptionIndex={answers[currentQuestion.id]}
                  onSelectOption={handleOptionSelect}
                  questionNumber={currentQuestionIndex + 1}
                  totalQuestions={totalQuestions}
                />
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="w-32"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" /> Previous
                </Button>

                {currentQuestionIndex === totalQuestions - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    className="w-32 bg-primary hover:bg-primary/90"
                    disabled={Object.keys(answers).length < totalQuestions}
                  >
                    Submit <Send className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    className="w-32"
                    disabled={answers[currentQuestion.id] === undefined}
                  >
                    Next <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {stage === 'submitting' && (
            <motion.div
              key="submitting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative">
                <div className="w-20 h-20 border-4 border-muted rounded-full"></div>
                <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
              </div>
              <h2 className="text-2xl font-bold mt-8">Submitting your answers...</h2>
              <p className="text-muted-foreground mt-2">Please wait while we calculate your score.</p>
            </motion.div>
          )}

          {stage === 'result' && finalAttempt && (
            <ResultView attempt={finalAttempt} />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

function QuizSkeleton() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto mt-8 space-y-6">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-96 w-full rounded-2xl" />
        <div className="flex justify-between">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    </Layout>
  );
}

function QuizError() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Quiz not found</h2>
        <p className="text-muted-foreground mb-8">
          The quiz you are looking for does not exist or has been removed.
        </p>
        <Button onClick={() => window.history.back()}>Go Back</Button>
      </div>
    </Layout>
  );
}
