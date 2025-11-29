import { ArrowDown, Leaf, Wind, Droplets } from "lucide-react";
import { Button } from "./ui/button";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  const scrollToCalculate = () => {
    document.getElementById("calculate")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
    >
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroBg}
          alt="Eco-friendly nature background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <Leaf className="absolute top-1/4 left-[10%] h-12 w-12 text-primary/20 animate-float" />
        <Wind className="absolute top-1/3 right-[15%] h-10 w-10 text-secondary/20 animate-float stagger-2" />
        <Droplets className="absolute bottom-1/3 left-[20%] h-8 w-8 text-primary/15 animate-float stagger-3" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6 animate-fade-in-up">
            <Leaf className="h-4 w-4" />
            <span>Track Your Environmental Impact</span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-fade-in-up stagger-1">
            Track Your{" "}
            <span className="text-gradient">Carbon Footprint</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in-up stagger-2">
            Understand your environmental impact in minutes. Our carbon footprint
            calculator analyses your daily activities and provides personalised
            recommendations to help you live more sustainably.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up stagger-3">
            <Button
              size="lg"
              className="gradient-primary shadow-glow hover:shadow-elevated transition-all duration-300"
              onClick={scrollToCalculate}
            >
              Get Started
              <ArrowDown className="ml-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-border hover:bg-accent hover:text-accent-foreground transition-all duration-300"
              onClick={() =>
                document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Learn More
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in-up stagger-4">
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">Users</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">50K</div>
              <div className="text-sm text-muted-foreground">Calculations</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">15%</div>
              <div className="text-sm text-muted-foreground">Avg. Reduction</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-pulse-gentle">
        <button
          onClick={scrollToCalculate}
          className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Scroll to calculator"
        >
          <span className="text-sm">Scroll to calculate</span>
          <ArrowDown className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
