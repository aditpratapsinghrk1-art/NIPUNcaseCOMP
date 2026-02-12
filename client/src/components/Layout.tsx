import { ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import { Link } from "wouter";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border/40 bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none text-primary">Academia</h1>
              <p className="text-xs text-muted-foreground font-sans">Knowledge Assessment</p>
            </div>
          </Link>
          
          <nav>
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Available Quizzes
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        {children}
      </main>

      <footer className="border-t border-border/40 py-8 mt-auto">
        <div className="container max-w-5xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Academia Assessment Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
