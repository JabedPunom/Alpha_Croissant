import { useState, useEffect } from "react";
import { Sliders, Car, Utensils, Zap, TrendingDown, TreeDeciduous, ArrowRight } from "lucide-react";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Button } from "./ui/button";
import { runSimulator, SimulatorResult } from "@/lib/api";

const transportModes = ["Car", "Bus", "Taxi", "Train", "Bicycle", "Motorbike"];
const fuelTypes = ["Petrol", "Diesel", "Electricity", "Hybrid"];
const dietTypes = [
  { value: "meat_heavy", label: "Meat Heavy" },
  { value: "average", label: "Average" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];
const energySources = [
  { value: "grid_electricity", label: "Grid Electricity" },
  { value: "renewable", label: "100% Renewable" },
  { value: "solar", label: "Solar Panels" },
  { value: "natural_gas", label: "Natural Gas" },
];

const CarbonSimulator = () => {
  const [currentTransport, setCurrentTransport] = useState("Car");
  const [currentFuel, setCurrentFuel] = useState("Petrol");
  const [weeklyMiles, setWeeklyMiles] = useState([50]);
  const [newTransport, setNewTransport] = useState("Bus");
  const [newFuel, setNewFuel] = useState("Diesel");
  const [currentDiet, setCurrentDiet] = useState("average");
  const [newDiet, setNewDiet] = useState("vegetarian");
  const [currentEnergy, setCurrentEnergy] = useState("grid_electricity");
  const [newEnergy, setNewEnergy] = useState("renewable");
  const [result, setResult] = useState<SimulatorResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runSimulation = async () => {
    setIsLoading(true);
    try {
      const res = await runSimulator({
        current_transport_mode: currentTransport,
        current_fuel_type: currentFuel,
        weekly_miles: weeklyMiles[0],
        new_transport_mode: newTransport,
        new_fuel_type: newFuel,
        diet_type: currentDiet,
        new_diet_type: newDiet,
        energy_source: currentEnergy,
        new_energy_source: newEnergy,
      });
      setResult(res);
    } catch (error) {
      console.error("Simulation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [currentTransport, currentFuel, weeklyMiles, newTransport, newFuel, currentDiet, newDiet, currentEnergy, newEnergy]);

  return (
    <section id="simulator" className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4">
              <Sliders className="h-4 w-4" />
              <span>Carbon Reduction Simulator</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Visualise Your Impact
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Adjust your habits and see how small changes can make a big difference to your carbon footprint.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Current Habits */}
            <div className="bg-card rounded-2xl shadow-soft p-6">
              <h3 className="font-display text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="text-destructive">●</span> Current Habits
              </h3>
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Car className="h-4 w-4" /> Transport Mode</Label>
                  <Select value={currentTransport} onValueChange={setCurrentTransport}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{transportModes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Zap className="h-4 w-4" /> Fuel Type</Label>
                  <Select value={currentFuel} onValueChange={setCurrentFuel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{fuelTypes.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Weekly Miles: {weeklyMiles[0]}</Label>
                  <Slider value={weeklyMiles} onValueChange={setWeeklyMiles} max={500} step={10} className="py-2" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Utensils className="h-4 w-4" /> Diet</Label>
                  <Select value={currentDiet} onValueChange={setCurrentDiet}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{dietTypes.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Zap className="h-4 w-4" /> Energy Source</Label>
                  <Select value={currentEnergy} onValueChange={setCurrentEnergy}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{energySources.map((e) => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* New Habits */}
            <div className="bg-card rounded-2xl shadow-soft p-6">
              <h3 className="font-display text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="text-success">●</span> Proposed Changes
              </h3>
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Car className="h-4 w-4" /> Transport Mode</Label>
                  <Select value={newTransport} onValueChange={setNewTransport}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{transportModes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Zap className="h-4 w-4" /> Fuel Type</Label>
                  <Select value={newFuel} onValueChange={setNewFuel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{fuelTypes.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="h-[52px]" /> {/* Spacer for alignment */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Utensils className="h-4 w-4" /> Diet</Label>
                  <Select value={newDiet} onValueChange={setNewDiet}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{dietTypes.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Zap className="h-4 w-4" /> Energy Source</Label>
                  <Select value={newEnergy} onValueChange={setNewEnergy}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{energySources.map((e) => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Results Visualization */}
          {result && (
            <div className="mt-8 bg-card rounded-2xl shadow-elevated p-6 md:p-8 animate-fade-in">
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {/* Current Emissions */}
                <div className="text-center p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-muted-foreground mb-1">Current Weekly</p>
                  <p className="text-3xl font-bold text-destructive">{result.current_weekly_emissions.total}</p>
                  <p className="text-sm text-muted-foreground">kg CO₂e</p>
                </div>

                {/* Arrow */}
                <div className="flex items-center justify-center">
                  <ArrowRight className="h-8 w-8 text-muted-foreground hidden md:block" />
                  <TrendingDown className="h-8 w-8 text-success md:hidden" />
                </div>

                {/* New Emissions */}
                <div className="text-center p-4 rounded-xl bg-success/10 border border-success/20">
                  <p className="text-sm text-muted-foreground mb-1">Proposed Weekly</p>
                  <p className="text-3xl font-bold text-success">{result.new_weekly_emissions.total}</p>
                  <p className="text-sm text-muted-foreground">kg CO₂e</p>
                </div>
              </div>

              {/* Savings Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/50">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{result.weekly_savings > 0 ? '+' : ''}{result.weekly_savings}</p>
                  <p className="text-xs text-muted-foreground">Weekly Savings (kg)</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{result.annual_savings > 0 ? '+' : ''}{result.annual_savings}</p>
                  <p className="text-xs text-muted-foreground">Annual Savings (kg)</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-success">{result.percentage_reduction}%</p>
                  <p className="text-xs text-muted-foreground">Reduction</p>
                </div>
                <div className="text-center">
                  <TreeDeciduous className="h-6 w-6 mx-auto text-green-600 mb-1" />
                  <p className="text-2xl font-bold text-green-600">{result.trees_equivalent}</p>
                  <p className="text-xs text-muted-foreground">Trees Equivalent</p>
                </div>
              </div>

              {/* Breakdown */}
              <div className="mt-6 grid md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-background">
                  <div className="flex items-center gap-2 mb-2">
                    <Car className="h-4 w-4 text-primary" />
                    <span className="font-medium">Transport</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-destructive">{result.current_weekly_emissions.transport} kg</span>
                    <ArrowRight className="h-4 w-4" />
                    <span className="text-success">{result.new_weekly_emissions.transport} kg</span>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background">
                  <div className="flex items-center gap-2 mb-2">
                    <Utensils className="h-4 w-4 text-primary" />
                    <span className="font-medium">Diet</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-destructive">{result.current_weekly_emissions.diet} kg</span>
                    <ArrowRight className="h-4 w-4" />
                    <span className="text-success">{result.new_weekly_emissions.diet} kg</span>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-background">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-4 w-4 text-primary" />
                    <span className="font-medium">Energy</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-destructive">{result.current_weekly_emissions.energy} kg</span>
                    <ArrowRight className="h-4 w-4" />
                    <span className="text-success">{result.new_weekly_emissions.energy} kg</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CarbonSimulator;

