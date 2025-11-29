import { useState, useEffect } from "react";
import { Calculator, Car, Gamepad2, Bot, User, MapPin, Calendar, Fuel, Route } from "lucide-react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import ResultsSection from "./ResultsSection";

type Activity = "" | "driving" | "gaming" | "ai_generation";

interface FormData {
  activity: Activity;
  gender: string;
  age: string;
  location: string;
  transportMode: string;
  miles: string;
  vehicleType: string;
}

const initialFormData: FormData = {
  activity: "",
  gender: "",
  age: "",
  location: "",
  transportMode: "",
  miles: "",
  vehicleType: "",
};

const locations = [
  "London",
  "Manchester",
  "Edinburgh",
  "Bath",
  "Bradford",
  "Bristol",
  "Portsmouth",
  "Sheffield",
  "Newcastle",
];

const transportModes = ["Car", "Bus", "Taxi", "Train", "Bicycle", "Motorbike"];
const vehicleTypes = ["Petrol", "Diesel", "Electricity"];
const ageRanges = ["0-17", "18-24", "25-32", "33-40", "40-50", "50-60", "60+"];
const genders = ["Male", "Female"];

const CalculatorSection = () => {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [showResults, setShowResults] = useState(false);
  const [carbonResult, setCarbonResult] = useState<number>(0);
  const [isCalculating, setIsCalculating] = useState(false);

  // Reset fields when activity changes
  useEffect(() => {
    setFormData((prev) => ({
      ...initialFormData,
      activity: prev.activity,
    }));
    setShowResults(false);
  }, [formData.activity]);

  const handleActivityChange = (value: Activity) => {
    setFormData({ ...initialFormData, activity: value });
    setShowResults(false);
  };

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid = () => {
    if (!formData.activity) return false;
    if (!formData.gender || !formData.age || !formData.location) return false;

    if (formData.activity === "driving") {
      const milesValue = parseInt(formData.miles);
      if (
        !formData.transportMode ||
        !formData.vehicleType ||
        !formData.miles ||
        isNaN(milesValue) ||
        milesValue <= 0
      ) {
        return false;
      }
    }

    return true;
  };

  const calculateFootprint = () => {
    setIsCalculating(true);

    // Simulate calculation delay
    setTimeout(() => {
      let baseCO2 = 0;

      switch (formData.activity) {
        case "driving": {
          const miles = parseInt(formData.miles) || 0;
          const modeMultipliers: Record<string, number> = {
            Car: 0.21,
            Bus: 0.089,
            Taxi: 0.23,
            Train: 0.041,
            Bicycle: 0,
            Motorbike: 0.12,
          };
          const fuelMultipliers: Record<string, number> = {
            Petrol: 1.0,
            Diesel: 1.1,
            Electricity: 0.3,
          };
          baseCO2 =
            miles *
            (modeMultipliers[formData.transportMode] || 0.21) *
            (fuelMultipliers[formData.vehicleType] || 1);
          break;
        }
        case "gaming":
          baseCO2 = 0.15 + Math.random() * 0.3; // 0.15 - 0.45 kg per session
          break;
        case "ai_generation":
          baseCO2 = 0.5 + Math.random() * 1.0; // 0.5 - 1.5 kg per session
          break;
      }

      // Location factor
      const locationFactor =
        formData.location === "London" ? 1.1 : formData.location === "Edinburgh" ? 0.9 : 1.0;

      const finalCO2 = baseCO2 * locationFactor;
      setCarbonResult(Math.round(finalCO2 * 100) / 100);
      setShowResults(true);
      setIsCalculating(false);

      // Scroll to results
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }, 1500);
  };

  const showConditionalFields = formData.activity !== "";
  const showDrivingFields = formData.activity === "driving";

  return (
    <section id="calculate" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4">
              <Calculator className="h-4 w-4" />
              <span>Calculator</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Calculate Your Carbon Footprint
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Select your activity type and fill in the details to get an instant
              estimate of your carbon emissions.
            </p>
          </div>

          {/* Calculator Card */}
          <div className="bg-card rounded-2xl shadow-elevated p-6 md:p-8">
            <div className="space-y-6">
              {/* Activity Selection */}
              <div className="space-y-2 animate-fade-in">
                <Label htmlFor="activity" className="flex items-center gap-2 text-base font-medium">
                  <Calculator className="h-4 w-4 text-primary" />
                  Activity Type
                </Label>
                <Select value={formData.activity} onValueChange={handleActivityChange}>
                  <SelectTrigger id="activity" className="h-12">
                    <SelectValue placeholder="Select an activity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="driving">
                      <span className="flex items-center gap-2">
                        <Car className="h-4 w-4" />
                        Driving
                      </span>
                    </SelectItem>
                    <SelectItem value="gaming">
                      <span className="flex items-center gap-2">
                        <Gamepad2 className="h-4 w-4" />
                        Gaming
                      </span>
                    </SelectItem>
                    <SelectItem value="ai_generation">
                      <span className="flex items-center gap-2">
                        <Bot className="h-4 w-4" />
                        AI Generation
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Conditional Fields */}
              {showConditionalFields && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Gender */}
                  <div className="space-y-2 animate-fade-in-up opacity-0 stagger-1">
                    <Label htmlFor="gender" className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      Gender
                    </Label>
                    <Select value={formData.gender} onValueChange={(v) => updateField("gender", v)}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {genders.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Age */}
                  <div className="space-y-2 animate-fade-in-up opacity-0 stagger-2">
                    <Label htmlFor="age" className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      Age Range
                    </Label>
                    <Select value={formData.age} onValueChange={(v) => updateField("age", v)}>
                      <SelectTrigger id="age">
                        <SelectValue placeholder="Select age range" />
                      </SelectTrigger>
                      <SelectContent>
                        {ageRanges.map((a) => (
                          <SelectItem key={a} value={a}>
                            {a}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location */}
                  <div className="space-y-2 animate-fade-in-up opacity-0 stagger-3">
                    <Label htmlFor="location" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      Location
                    </Label>
                    <Select
                      value={formData.location}
                      onValueChange={(v) => updateField("location", v)}
                    >
                      <SelectTrigger id="location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((l) => (
                          <SelectItem key={l} value={l}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Driving-specific fields */}
                  {showDrivingFields && (
                    <>
                      {/* Transport Mode */}
                      <div className="space-y-2 animate-fade-in-up opacity-0 stagger-4">
                        <Label htmlFor="transport" className="flex items-center gap-2">
                          <Car className="h-4 w-4 text-primary" />
                          Mode of Transport
                        </Label>
                        <Select
                          value={formData.transportMode}
                          onValueChange={(v) => updateField("transportMode", v)}
                        >
                          <SelectTrigger id="transport">
                            <SelectValue placeholder="Select mode" />
                          </SelectTrigger>
                          <SelectContent>
                            {transportModes.map((t) => (
                              <SelectItem key={t} value={t}>
                                {t}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Miles */}
                      <div className="space-y-2 animate-fade-in-up opacity-0 stagger-5">
                        <Label htmlFor="miles" className="flex items-center gap-2">
                          <Route className="h-4 w-4 text-primary" />
                          Miles Travelled
                        </Label>
                        <div className="relative">
                          <Input
                            id="miles"
                            type="number"
                            min="0"
                            placeholder="Enter miles"
                            value={formData.miles}
                            onChange={(e) => updateField("miles", e.target.value)}
                            className="pr-14"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            miles
                          </span>
                        </div>
                      </div>

                      {/* Vehicle Type */}
                      <div className="space-y-2 animate-fade-in-up opacity-0 stagger-6">
                        <Label htmlFor="vehicle" className="flex items-center gap-2">
                          <Fuel className="h-4 w-4 text-primary" />
                          Vehicle Type
                        </Label>
                        <Select
                          value={formData.vehicleType}
                          onValueChange={(v) => updateField("vehicleType", v)}
                        >
                          <SelectTrigger id="vehicle">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {vehicleTypes.map((v) => (
                              <SelectItem key={v} value={v}>
                                {v}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Calculate Button */}
              <div className="pt-4">
                <Button
                  size="lg"
                  className="w-full gradient-primary shadow-glow hover:shadow-elevated transition-all duration-300 h-14 text-lg"
                  disabled={!isFormValid() || isCalculating}
                  onClick={calculateFootprint}
                >
                  {isCalculating ? (
                    <span className="flex items-center gap-2">
                      <span className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Calculating...
                    </span>
                  ) : (
                    <>
                      <Calculator className="mr-2 h-5 w-5" />
                      Calculate My Footprint
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Results Section */}
          {showResults && (
            <ResultsSection carbonValue={carbonResult} activity={formData.activity} />
          )}
        </div>
      </div>
    </section>
  );
};

export default CalculatorSection;
