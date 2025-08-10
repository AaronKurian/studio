'use client';

import { useState, useEffect, useCallback } from 'react';
import { generateMotivationalQuote, type GenerateMotivationalQuoteOutput } from '@/ai/flows/generate-motivational-quote';
import { Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function QuoteDisplay() {
  const [quoteData, setQuoteData] = useState<GenerateMotivationalQuoteOutput | null>(null);
  const [isFading, setIsFading] = useState(false);
  const { toast } = useToast();

  const fetchQuote = useCallback(async (isInitial = false) => {
    if (!isInitial) {
      setIsFading(true);
      await new Promise((resolve) => setTimeout(resolve, 500)); // fade-out duration
    }
    
    try {
      const now = new Date();
      const newQuote = await generateMotivationalQuote({
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      });
      setQuoteData(newQuote);
    } catch (error) {
      console.error('Failed to fetch quote:', error);
      toast({
        variant: "destructive",
        title: "Failed to generate quote",
        description: "Using a fallback quote. Please try again later.",
      })
      setQuoteData({
        quote: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
      });
    } finally {
      if (!isInitial) {
        setIsFading(false);
      }
    }
  }, [toast]);

  useEffect(() => {
    fetchQuote(true); // Initial fetch without fade
    const intervalId = setInterval(() => fetchQuote(false), 10000);
    return () => clearInterval(intervalId);
  }, [fetchQuote]);

  if (!quoteData) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground">Generating inspiration...</p>
      </div>
    );
  }

  return (
    <div
      className={`transition-opacity duration-500 ease-in-out ${isFading ? 'opacity-0' : 'opacity-100'}`}
    >
      <blockquote className="max-w-4xl text-center">
        <p className="text-3xl font-headline md:text-5xl lg:text-6xl font-semibold text-primary">
          “{quoteData.quote}”
        </p>
        <footer className="mt-6 md:mt-8 text-lg md:text-xl font-medium text-accent">
          — {quoteData.author}
        </footer>
      </blockquote>
    </div>
  );
}
