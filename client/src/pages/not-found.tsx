import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-muted/30 p-6 rounded-full mb-6">
          <FileQuestion className="h-12 w-12 text-muted-foreground" />
        </div>
        
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
          404 Page Not Found
        </h1>
        
        <p className="text-muted-foreground max-w-md mb-8">
          We couldn't find the page you were looking for. It might have been moved, deleted, or never existed.
        </p>

        <Link href="/">
          <Button size="lg">Return to Home</Button>
        </Link>
      </div>
    </Layout>
  );
}
