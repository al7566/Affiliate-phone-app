import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, Star, Lock, Unlock, TrendingUp, Award, Zap } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  completed: boolean;
  locked?: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
  progress: number;
  requirement: number;
}

interface LeaderboardEntry {
  rank: number;
  username: string;
  points: number;
  level: number;
  avatar: string;
}

export default function Gamification() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [userPoints, setUserPoints] = useState(3450);
  const [userLevel, setUserLevel] = useState(12);
  const [nextLevelPoints] = useState(4000);

  const dailyChallenges: Challenge[] = [
    {
      id: "scan-1",
      title: "Complete Daily Privacy Scan",
      description: "Run a full privacy scan on your digital footprint",
      points: 50,
      category: "Privacy",
      difficulty: "easy",
      completed: true
    },
    {
      id: "vault-1",
      title: "Secure 5 Passwords",
      description: "Add 5 passwords to your secure vault",
      points: 75,
      category: "Security",
      difficulty: "medium",
      completed: false
    },
    {
      id: "network-1",
      title: "Monitor Network Activity",
      description: "Review your network activity for suspicious connections",
      points: 100,
      category: "Network",
      difficulty: "medium",
      completed: false
    },
    {
      id: "audit-1",
      title: "Privacy Audit Master",
      description: "Complete a comprehensive privacy audit",
      points: 150,
      category: "Privacy",
      difficulty: "hard",
      completed: false,
      locked: userLevel < 10
    }
  ];

  const achievements: Achievement[] = [
    {
      id: "scan-master",
      title: "Scan Master",
      description: "Complete 100 privacy scans",
      icon: Target,
      unlocked: true,
      progress: 100,
      requirement: 100
    },
    {
      id: "vault-guardian",
      title: "Vault Guardian",
      description: "Store 50 items in secure vault",
      icon: Lock,
      unlocked: false,
      progress: 37,
      requirement: 50
    },
    {
      id: "privacy-champion",
      title: "Privacy Champion",
      description: "Reach level 25",
      icon: Trophy,
      unlocked: false,
      progress: 12,
      requirement: 25
    },
    {
      id: "streak-keeper",
      title: "Streak Keeper",
      description: "Maintain a 30-day login streak",
      icon: Zap,
      unlocked: false,
      progress: 14,
      requirement: 30
    }
  ];

  const leaderboard: LeaderboardEntry[] = [
    { rank: 1, username: "PrivacyPro", points: 12450, level: 28, avatar: "🥇" },
    { rank: 2, username: "SecureUser", points: 11200, level: 26, avatar: "🥈" },
    { rank: 3, username: "VaultMaster", points: 9800, level: 24, avatar: "🥉" },
    { rank: 4, username: "You", points: userPoints, level: userLevel, avatar: "👤" },
    { rank: 5, username: "SafetyFirst", points: 3200, level: 11, avatar: "🛡️" },
  ];

  const handleCompleteChallenge = (challenge: Challenge) => {
    if (challenge.completed || challenge.locked) return;
    
    setUserPoints(prev => prev + challenge.points);
    toast({
      title: "Challenge Complete! 🎉",
      description: `You earned ${challenge.points} points!`,
    });
    // TODO: Update backend with challenge completion
  };

  const levelProgress = ((userPoints - (nextLevelPoints - 550)) / 550) * 100;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-500";
      case "medium": return "bg-yellow-500";
      case "hard": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Trophy className="w-8 h-8 text-primary" />
              Privacy Challenges
            </h1>
            <p className="text-muted-foreground">
              Complete challenges, earn points, and climb the leaderboard
            </p>
          </div>

          {/* User Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{userLevel}</div>
                <Progress value={levelProgress} className="h-2 mt-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {nextLevelPoints - userPoints} points to level {userLevel + 1}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Points</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{userPoints.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">All-time earned</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Rank</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">#4</div>
                <p className="text-xs text-muted-foreground">Global leaderboard</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {achievements.filter(a => a.unlocked).length}/{achievements.length}
                </div>
                <p className="text-xs text-muted-foreground">Unlocked</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Daily Challenges */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Daily Challenges</h2>
                <Badge variant="secondary">Resets in 8h 23m</Badge>
              </div>

              <div className="space-y-3">
                {dailyChallenges.map((challenge) => (
                  <Card 
                    key={challenge.id}
                    className={`${challenge.completed ? 'opacity-60' : ''} ${challenge.locked ? 'opacity-40' : ''}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold flex items-center gap-2">
                                {challenge.locked && <Lock className="w-4 h-4" />}
                                {challenge.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mt-1">
                                {challenge.description}
                              </p>
                            </div>
                            {challenge.completed && (
                              <Badge variant="default">
                                <Star className="w-3 h-3 mr-1" />
                                Complete
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-3 mt-3">
                            <Badge variant="outline" className="text-xs">
                              {challenge.category}
                            </Badge>
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full ${getDifficultyColor(challenge.difficulty)}`} />
                              <span className="text-xs text-muted-foreground capitalize">
                                {challenge.difficulty}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-primary">
                              +{challenge.points} pts
                            </span>
                          </div>
                        </div>

                        <Button
                          onClick={() => handleCompleteChallenge(challenge)}
                          disabled={challenge.completed || challenge.locked}
                          variant={challenge.completed ? "secondary" : "default"}
                        >
                          {challenge.locked ? "Locked" : challenge.completed ? "Done" : "Start"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Achievements */}
              <div className="pt-6">
                <h2 className="text-2xl font-bold mb-4">Achievements</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((achievement) => {
                    const Icon = achievement.icon;
                    return (
                      <Card key={achievement.id} className={achievement.unlocked ? 'border-primary' : ''}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${achievement.unlocked ? 'bg-primary/10' : 'bg-muted'}`}>
                              <Icon className={`w-6 h-6 ${achievement.unlocked ? 'text-primary' : 'text-muted-foreground'}`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h4 className="font-semibold">{achievement.title}</h4>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {achievement.description}
                                  </p>
                                </div>
                                {achievement.unlocked && (
                                  <Unlock className="w-5 h-5 text-primary" />
                                )}
                              </div>
                              <div className="mt-3 space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">Progress</span>
                                  <span className="font-medium">
                                    {achievement.progress}/{achievement.requirement}
                                  </span>
                                </div>
                                <Progress 
                                  value={(achievement.progress / achievement.requirement) * 100} 
                                  className="h-1.5"
                                />
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Leaderboard</h2>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Top Players
                  </CardTitle>
                  <CardDescription>This week's rankings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.rank}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        entry.username === "You" ? 'bg-primary/10 border border-primary' : 'bg-muted/50'
                      }`}
                    >
                      <div className="text-2xl">{entry.avatar}</div>
                      <div className="flex-1">
                        <div className="font-semibold">{entry.username}</div>
                        <div className="text-xs text-muted-foreground">
                          Level {entry.level} • {entry.points.toLocaleString()} pts
                        </div>
                      </div>
                      <Badge variant={entry.rank <= 3 ? "default" : "secondary"}>
                        #{entry.rank}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Weekly Goal */}
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Weekly Goal
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Complete 10 challenges</span>
                      <span className="font-semibold">6/10</span>
                    </div>
                    <Progress value={60} className="h-2" />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Reward: <span className="font-semibold text-primary">500 bonus points</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
