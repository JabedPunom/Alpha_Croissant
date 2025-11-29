import { useState, useEffect } from "react";
import { Trophy, Medal, Star, Leaf, TrendingUp, Users, Award, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { getUserProgress, getLeaderboard, addProgressEntry, LeaderboardEntry } from "@/lib/api";

interface UserProgress {
  user_name?: string;
  total_co2_saved: number;
  actions_count: number;
  entries: Array<{ id: string; activity_type: string; co2_saved: number; description: string; timestamp: string }>;
  badges: string[];
}

const ProgressTracker = () => {
  const [userId] = useState(() => localStorage.getItem("carbon_user_id") || `user_${Date.now()}`);
  const [userName, setUserName] = useState(() => localStorage.getItem("carbon_user_name") || "");
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [totalCommunity, setTotalCommunity] = useState(0);
  const [newAction, setNewAction] = useState({ description: "", co2_saved: "" });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("carbon_user_id", userId);
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      const [progressRes, leaderboardRes] = await Promise.all([
        getUserProgress(userId),
        getLeaderboard(),
      ]);
      setProgress(progressRes.user_progress);
      setLeaderboard(leaderboardRes.leaderboard || []);
      setTotalCommunity(leaderboardRes.total_community_savings || 0);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  const handleAddAction = async () => {
    if (!userName || !newAction.description || !newAction.co2_saved) return;
    setIsLoading(true);
    localStorage.setItem("carbon_user_name", userName);
    try {
      await addProgressEntry({
        user_id: userId,
        user_name: userName,
        activity_type: "sustainable_action",
        co2_saved: parseFloat(newAction.co2_saved),
        action_description: newAction.description,
      });
      setNewAction({ description: "", co2_saved: "" });
      loadData();
    } catch (error) {
      console.error("Failed to add action:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getNextBadge = () => {
    const saved = progress?.total_co2_saved || 0;
    if (saved < 10) return { name: "🌱 Eco Starter", target: 10, current: saved };
    if (saved < 50) return { name: "🌿 Green Guardian", target: 50, current: saved };
    if (saved < 100) return { name: "🌳 Carbon Hero", target: 100, current: saved };
    return null;
  };

  const nextBadge = getNextBadge();

  return (
    <section id="progress" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4">
              <Trophy className="h-4 w-4" />
              <span>Progress & Leaderboard</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Track Your Sustainable Journey
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Log your eco-friendly actions, earn badges, and compete with others to make a bigger impact.
            </p>
          </div>

          <Tabs defaultValue="progress" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="progress" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> My Progress
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="flex items-center gap-2">
                <Users className="h-4 w-4" /> Leaderboard
              </TabsTrigger>
            </TabsList>

            <TabsContent value="progress">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-card rounded-xl p-4 text-center shadow-soft">
                    <Leaf className="h-6 w-6 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold text-foreground">{progress?.total_co2_saved?.toFixed(1) || 0}</p>
                    <p className="text-xs text-muted-foreground">kg CO₂ Saved</p>
                  </div>
                  <div className="bg-card rounded-xl p-4 text-center shadow-soft">
                    <Star className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                    <p className="text-2xl font-bold text-foreground">{progress?.actions_count || 0}</p>
                    <p className="text-xs text-muted-foreground">Actions Taken</p>
                  </div>
                  <div className="bg-card rounded-xl p-4 text-center shadow-soft">
                    <Award className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                    <p className="text-2xl font-bold text-foreground">{progress?.badges?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Badges Earned</p>
                  </div>
                  <div className="bg-card rounded-xl p-4 text-center shadow-soft">
                    <Users className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                    <p className="text-2xl font-bold text-foreground">{totalCommunity.toFixed(0)}</p>
                    <p className="text-xs text-muted-foreground">Community Total</p>
                  </div>
                </div>

                {/* Next Badge Progress */}
                {nextBadge && (
                  <div className="bg-card rounded-xl p-6 shadow-soft">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">Next Badge: {nextBadge.name}</span>
                      <span className="text-sm text-muted-foreground">{nextBadge.current.toFixed(1)} / {nextBadge.target} kg</span>
                    </div>
                    <Progress value={(nextBadge.current / nextBadge.target) * 100} className="h-3" />
                  </div>
                )}

                {/* Badges */}
                {progress?.badges && progress.badges.length > 0 && (
                  <div className="bg-card rounded-xl p-6 shadow-soft">
                    <h3 className="font-semibold mb-4">Your Badges</h3>
                    <div className="flex flex-wrap gap-3">
                      {progress.badges.map((badge, i) => (
                        <span key={i} className="px-4 py-2 bg-primary/10 rounded-full text-sm font-medium">{badge}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add New Action */}
                <div className="bg-card rounded-xl p-6 shadow-soft">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Plus className="h-5 w-5" /> Log a Sustainable Action
                  </h3>
                  <div className="grid md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label>Your Name</Label>
                      <Input placeholder="Enter name" value={userName} onChange={(e) => setUserName(e.target.value)} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Action Description</Label>
                      <Input placeholder="e.g., Cycled to work instead of driving" value={newAction.description} onChange={(e) => setNewAction({ ...newAction, description: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>CO₂ Saved (kg)</Label>
                      <Input type="number" placeholder="e.g., 2.5" value={newAction.co2_saved} onChange={(e) => setNewAction({ ...newAction, co2_saved: e.target.value })} />
                    </div>
                  </div>
                  <Button onClick={handleAddAction} disabled={isLoading || !userName || !newAction.description || !newAction.co2_saved} className="mt-4 w-full md:w-auto">
                    {isLoading ? "Adding..." : "Add Action"}
                  </Button>
                </div>

                {/* Recent Actions */}
                {progress?.entries && progress.entries.length > 0 && (
                  <div className="bg-card rounded-xl p-6 shadow-soft">
                    <h3 className="font-semibold mb-4">Recent Actions</h3>
                    <div className="space-y-3">
                      {progress.entries.slice(-5).reverse().map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div>
                            <p className="font-medium text-sm">{entry.description}</p>
                            <p className="text-xs text-muted-foreground">{new Date(entry.timestamp).toLocaleDateString()}</p>
                          </div>
                          <span className="text-green-600 font-semibold">+{entry.co2_saved} kg</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="leaderboard">
              <div className="bg-card rounded-xl shadow-soft overflow-hidden">
                <div className="p-6 bg-gradient-to-r from-primary/10 to-accent/10">
                  <h3 className="font-semibold text-lg">🏆 Top Carbon Savers</h3>
                  <p className="text-sm text-muted-foreground">Community has saved {totalCommunity.toFixed(1)} kg CO₂ together!</p>
                </div>
                <div className="divide-y divide-border">
                  {leaderboard.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No entries yet. Be the first to log an action!</p>
                    </div>
                  ) : (
                    leaderboard.map((entry, index) => (
                      <div key={entry.user_id} className={`flex items-center gap-4 p-4 ${entry.user_id === userId ? 'bg-primary/5' : ''}`}>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm" style={{
                          background: index === 0 ? 'linear-gradient(135deg, #FFD700, #FFA500)' : index === 1 ? 'linear-gradient(135deg, #C0C0C0, #A0A0A0)' : index === 2 ? 'linear-gradient(135deg, #CD7F32, #8B4513)' : '#e5e7eb',
                          color: index < 3 ? 'white' : '#374151'
                        }}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{entry.user_name} {entry.user_id === userId && <span className="text-xs text-primary">(You)</span>}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">{entry.total_co2_saved.toFixed(1)} kg</p>
                          <p className="text-xs text-muted-foreground">CO₂ saved</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
};

export default ProgressTracker;

