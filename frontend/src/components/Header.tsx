import { Leaf, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          className="flex items-center gap-2 text-primary font-display font-semibold text-xl"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Leaf className="h-6 w-6" />
          <span>EcoTrack</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <button onClick={() => scrollToSection("hero")} className="text-muted-foreground hover:text-foreground transition-colors">
            Home
          </button>
          <button onClick={() => scrollToSection("calculate")} className="text-muted-foreground hover:text-foreground transition-colors">
            Calculate
          </button>
          <button onClick={() => scrollToSection("simulator")} className="text-muted-foreground hover:text-foreground transition-colors">
            Simulator
          </button>
          <button onClick={() => scrollToSection("progress")} className="text-muted-foreground hover:text-foreground transition-colors">
            Progress
          </button>
          <button onClick={() => scrollToSection("about")} className="text-muted-foreground hover:text-foreground transition-colors">
            About
          </button>
          <Button variant="default" size="sm" onClick={() => scrollToSection("calculate")}>
            Get Started
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="md:hidden bg-background border-b border-border animate-fade-in">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
            <button onClick={() => scrollToSection("hero")} className="text-left py-2 text-muted-foreground hover:text-foreground transition-colors">Home</button>
            <button onClick={() => scrollToSection("calculate")} className="text-left py-2 text-muted-foreground hover:text-foreground transition-colors">Calculate</button>
            <button onClick={() => scrollToSection("simulator")} className="text-left py-2 text-muted-foreground hover:text-foreground transition-colors">Simulator</button>
            <button onClick={() => scrollToSection("progress")} className="text-left py-2 text-muted-foreground hover:text-foreground transition-colors">Progress</button>
            <button onClick={() => scrollToSection("about")} className="text-left py-2 text-muted-foreground hover:text-foreground transition-colors">About</button>
            <Button variant="default" className="w-full" onClick={() => scrollToSection("calculate")}>Get Started</Button>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
