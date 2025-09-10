'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReactMarkdown from 'react-markdown';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { getSolutionDetailsAction } from '@/app/actions';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const formSchema = z.object({
  requirement: z.string().min(20, 'Please provide a more detailed description (at least 20 characters).').max(1000, 'Description is too long (max 1000 characters).'),
});

type FormValues = z.infer<typeof formSchema>;

type SolutionResult = {
  recommendedSector: string;
  solutionTitle: string;
  detailedSolution: string;
  relevantServices: string[];
};

export function SolutionsToolForm({ sectors }: { sectors: string[] }) {
  const [result, setResult] = useState<SolutionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requirement: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const res = await getSolutionDetailsAction({
      requirement: values.requirement,
      sectors,
    });

    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      setResult(res.data);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Solutions Advisor</CardTitle>
          <CardDescription>Describe your challenge, and our AI will architect a solution.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="requirement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Your Requirement</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'Our city needs to monitor urban expansion and its impact on green spaces to plan for sustainable development.'"
                        className="min-h-[120px] resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Analyzing Requirement...
                  </>
                ) : (
                  <>
                    <Wand2 />
                    Generate Solution
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="p-4 bg-primary/10 rounded-full">
                <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <p className="text-muted-foreground">Our AI is crafting your solution...</p>
        </div>
      )}
      
      {error && (
        <Alert variant="destructive">
            <AlertTitle>Analysis Error</AlertTitle>
            <AlertDescription>
                {error}
            </AlertDescription>
        </Alert>
      )}

      {result && (
        <Card>
            <CardHeader>
                <Badge className="w-fit-content mb-2" variant="secondary">{result.recommendedSector}</Badge>
                <CardTitle>{result.solutionTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="prose prose-sm max-w-full">
                    <ReactMarkdown>{result.detailedSolution}</ReactMarkdown>
                </div>

                <div>
                    <h4 className="font-semibold mb-2">Relevant Services:</h4>
                    <div className="flex flex-wrap gap-2">
                        {result.relevantServices.map(service => (
                            <Badge key={service} variant="outline">{service}</Badge>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
