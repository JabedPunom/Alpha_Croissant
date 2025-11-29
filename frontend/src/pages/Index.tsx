import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CalculatorSection from "@/components/CalculatorSection";
import CarbonSimulator from "@/components/CarbonSimulator";
import ProgressTracker from "@/components/ProgressTracker";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <CalculatorSection />
        <CarbonSimulator />
        <ProgressTracker />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
