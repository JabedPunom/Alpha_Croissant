import { AlertCircle, CheckCircle2, AlertTriangle, Lightbulb, Leaf, Train, Zap, Bike, TreeDeciduous, TrendingDown, Trees } from "lucide-react";
import { useMemo } from "react";
import { CalculationResult } from "@/lib/api";

interface ResultsSectionProps {
  carbonValue: number;
  activity: string;
  apiResult?: CalculationResult | null;
}

type FootprintLevel = "low" | "medium" | "high";

const ResultsSection = ({ carbonValue, activity, apiResult }: ResultsSectionProps) => {
  const getLevel = (): FootprintLevel => {
    if (carbonValue < 1) return "low";
    if (carbonValue < 5) return "medium";
    return "high";
  };

  const level = getLevel();

  const levelConfig = {
    low: {
      color: "text-success",
      bgColor: "bg-success/10",
      borderColor: "border-success/30",
      icon: CheckCircle2,
      message: "Your Carbon Footprint is good!",
      description: "Great job! Your environmental impact for this activity is minimal.",
    },
    medium: {
      color: "text-warning",
      bgColor: "bg-warning/10",
      borderColor: "border-warning/30",
      icon: AlertTriangle,
      message: "Your Carbon Footprint is OK.",
      description: "There's room for improvement. Check our suggestions below.",
    },
    high: {
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/30",
      icon: AlertCircle,
      message: "Your Carbon Footprint is high!",
      description: "Consider making changes to reduce your environmental impact.",
    },
  };

  const config = levelConfig[level];
  const StatusIcon = config.icon;

  // Use API suggestions if available, otherwise fallback to static suggestions
  const suggestions = useMemo(() => {
    // If we have API suggestions, use them
    if (apiResult?.suggestions && apiResult.suggestions.length > 0) {
      return apiResult.suggestions.map((s) => ({
        icon: getIconForSuggestion(s.icon),
        title: s.title,
        description: s.description,
        savings: s.potential_savings,
      }));
    }

    // Fallback to static suggestions
    const baseSuggestions = [
      {
        icon: TreeDeciduous,
        title: "Offset Your Carbon",
        description: "Consider supporting carbon offset programs or planting trees to neutralize your emissions.",
      },
    ];

    if (activity === "driving") {
      return [
        { icon: Train, title: "Use Public Transport", description: "Switch to buses or trains for regular commutes to reduce emissions by up to 50%." },
        { icon: Bike, title: "Try Active Travel", description: "Walking or cycling for short trips eliminates carbon emissions entirely." },
        { icon: Zap, title: "Consider Electric Vehicles", description: "EVs produce significantly lower emissions, especially in areas with renewable energy." },
        ...baseSuggestions,
      ];
    }

    if (activity === "gaming") {
      return [
        { icon: Zap, title: "Optimize Power Settings", description: "Enable power-saving modes on your console or PC to reduce energy consumption." },
        { icon: Leaf, title: "Choose Green Energy", description: "Switch to a renewable energy provider to power your gaming sessions sustainably." },
        ...baseSuggestions,
      ];
    }

    if (activity === "ai_generation") {
      return [
        { icon: Lightbulb, title: "Be Efficient with Prompts", description: "Write clear, specific prompts to reduce the number of generation attempts needed." },
        { icon: Leaf, title: "Choose Eco-Friendly AI Services", description: "Some AI providers use renewable energy. Research and support sustainable options." },
        ...baseSuggestions,
      ];
    }

    return baseSuggestions;
  }, [activity, apiResult]);

  // Helper function to map emoji icons to Lucide icons
  function getIconForSuggestion(emoji: string) {
    const iconMap: Record<string, any> = {
      "🚌": Train, "🚲": Bike, "⚡": Zap, "🌿": Leaf, "🌳": TreeDeciduous, "☁️": Leaf,
      "📝": Lightbulb, "🔄": Zap, "🌱": Leaf, "🚗": Train,
    };
    return iconMap[emoji] || Lightbulb;
  }

  return (
    <div id="results" className="mt-8 space-y-6">
      {/* Main Result Card */}
      <div
        className={`rounded-2xl border-2 ${config.borderColor} ${config.bgColor} p-6 md:p-8 animate-scale-in`}
      >
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-2">This is your Carbon Footprint:</p>
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className={`font-display text-5xl md:text-6xl font-bold ${config.color}`}>
              {carbonValue}
            </span>
            <span className="text-2xl text-muted-foreground">kg CO₂e</span>
          </div>
          <div className={`inline-flex items-center gap-2 ${config.color}`}>
            <StatusIcon className="h-6 w-6" />
            <span className="text-xl font-semibold">{config.message}</span>
          </div>
          <p className="mt-2 text-muted-foreground">{config.description}</p>
        </div>

        {/* Comparison Stats from API */}
        {apiResult?.comparison && (
          <div className="mt-6 pt-6 border-t border-border/50">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
              {apiResult.comparison.trees_to_offset !== undefined && (
                <div className="p-3 rounded-lg bg-background/50">
                  <Trees className="h-5 w-5 mx-auto mb-1 text-green-600" />
                  <p className="text-lg font-bold text-foreground">{apiResult.comparison.trees_to_offset}</p>
                  <p className="text-xs text-muted-foreground">Trees to offset</p>
                </div>
              )}
              {apiResult.comparison.annual_estimate !== undefined && (
                <div className="p-3 rounded-lg bg-background/50">
                  <TrendingDown className="h-5 w-5 mx-auto mb-1 text-blue-600" />
                  <p className="text-lg font-bold text-foreground">{apiResult.comparison.annual_estimate} kg</p>
                  <p className="text-xs text-muted-foreground">Annual estimate</p>
                </div>
              )}
              {apiResult.comparison.equivalent_driving_miles !== undefined && (
                <div className="p-3 rounded-lg bg-background/50">
                  <Train className="h-5 w-5 mx-auto mb-1 text-orange-600" />
                  <p className="text-lg font-bold text-foreground">{apiResult.comparison.equivalent_driving_miles}</p>
                  <p className="text-xs text-muted-foreground">Equiv. driving miles</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* AI Suggestions - Only for medium/high */}
      {(level === "medium" || level === "high") && (
        <div className="bg-card rounded-2xl shadow-soft p-6 md:p-8 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground">
                Personalised Recommendations
              </h3>
              <p className="text-sm text-muted-foreground">
                Here's how you can reduce your environmental impact
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="flex gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <suggestion.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{suggestion.title}</h4>
                  <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsSection;
