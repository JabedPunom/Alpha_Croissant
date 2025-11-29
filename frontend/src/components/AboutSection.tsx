import { Globe, Heart, TrendingDown, Users } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Global Impact",
    description:
      "Every calculation helps build awareness of our collective environmental footprint and drives positive change.",
  },
  {
    icon: TrendingDown,
    title: "Reduce Emissions",
    description:
      "Get personalized recommendations to lower your carbon footprint based on your specific activities and lifestyle.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description:
      "Join thousands of environmentally conscious individuals working together for a sustainable future.",
  },
  {
    icon: Heart,
    title: "Easy to Use",
    description:
      "Our intuitive calculator makes it simple to understand and track your environmental impact.",
  },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why Track Your Carbon Footprint?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Understanding your environmental impact is the first step towards living
              more sustainably. Our tool empowers you to make informed decisions.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-card rounded-xl p-6 shadow-soft hover:shadow-elevated transition-all duration-300 border border-border"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="h-12 w-12 rounded-xl bg-accent flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
