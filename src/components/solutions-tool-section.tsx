import { SolutionsToolForm } from "./solutions-tool-form";
import { Lightbulb } from "lucide-react";
import { sectors } from "@/lib/sectors";

export function SolutionsToolSection() {
  const sectorTitles = sectors.map(s => s.title);

  return (
    <section id="solutions-tool" className="py-20 sm:py-32 bg-background border-t border-border">
      <div className="container mx-auto max-w-screen-lg">
         <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary mb-4">
                <Lightbulb className="h-5 w-5 mr-2" />
                AI-Powered Solutions Architect
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
                From Problem to Plan, Instantly
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
                Don't just get a category, get a comprehensive solution. Describe your needs, and our AI-powered tool will analyze your problem and generate a detailed strategic plan, outlining the exact GeoVivid services required to achieve your goals.
            </p>
        </div>
        <div className="w-full mt-16">
          <SolutionsToolForm sectors={sectorTitles} />
        </div>
      </div>
    </section>
  );
}
