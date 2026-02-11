import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetCallerUserProfile,
  useGetPairedChildren,
  useGetParentAlerts,
  usePairChildWithParent,
  useGetAllChildrenProgress,
} from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Principal } from '@dfinity/principal';
import { LogOut, Users, Bell, TrendingUp, CheckCircle, XCircle, Heart, Award, BookOpen, Trophy } from 'lucide-react';

export default function ParentDashboard() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: pairedChildren = [] } = useGetPairedChildren();
  const { data: alerts = [] } = useGetParentAlerts();
  const { data: childrenProgress = [], isLoading: progressLoading } = useGetAllChildrenProgress();
  const pairChild = usePairChildWithParent();

  const [childPrincipalInput, setChildPrincipalInput] = useState('');

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handlePairChild = async () => {
    if (!childPrincipalInput.trim()) {
      toast.error('Please enter a child principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(childPrincipalInput.trim());
      await pairChild.mutateAsync(principal);
      toast.success('Child paired successfully!');
      setChildPrincipalInput('');
    } catch (error: any) {
      console.error('Pairing error:', error);
      toast.error(error.message || 'Failed to pair child. Please check the principal ID.');
    }
  };

  const parentName = userProfile?.__kind__ === 'parent' ? userProfile.parent.name : 'Parent';

  const getPairingCode = () => {
    if (!identity) return 'Not available';
    return identity.getPrincipal().toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-secondary">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url(/assets/generated/background-pattern.dim_1600x900.png)', backgroundSize: 'cover' }}></div>
      
      <div className="relative z-10">
        <header className="border-b-4 border-primary bg-card/95 backdrop-blur shadow-lg">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-primary">Parent Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {parentName}!</p>
            </div>
            <Button onClick={handleLogout} variant="outline" size="lg" className="font-semibold">
              <LogOut className="mr-2 h-5 w-5" />
              Logout
            </Button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Tabs defaultValue="children" className="space-y-6">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 h-14">
              <TabsTrigger value="children" className="text-lg font-semibold">
                <Users className="mr-2 h-5 w-5" />
                Children
              </TabsTrigger>
              <TabsTrigger value="alerts" className="text-lg font-semibold">
                <Bell className="mr-2 h-5 w-5" />
                Alerts
              </TabsTrigger>
              <TabsTrigger value="progress" className="text-lg font-semibold">
                <TrendingUp className="mr-2 h-5 w-5" />
                Progress
              </TabsTrigger>
            </TabsList>

            <TabsContent value="children" className="space-y-6">
              <Card className="border-4 shadow-xl bg-gradient-to-br from-primary/10 to-primary/5">
                <CardHeader>
                  <CardTitle className="text-2xl">Your Pairing Code</CardTitle>
                  <CardDescription>
                    Share this code with your child to connect their account
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-card rounded-lg border-2 border-primary">
                    <p className="font-mono text-xs break-all select-text">{getPairingCode()}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-4 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl">Pair a Child</CardTitle>
                  <CardDescription>
                    Enter your child's principal ID to link their account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="childPrincipal" className="text-lg font-semibold">
                      Child Principal ID
                    </Label>
                    <Input
                      id="childPrincipal"
                      value={childPrincipalInput}
                      onChange={(e) => setChildPrincipalInput(e.target.value)}
                      placeholder="Enter principal ID"
                      className="text-lg py-6"
                    />
                  </div>
                  <Button
                    onClick={handlePairChild}
                    disabled={pairChild.isPending}
                    size="lg"
                    className="w-full font-bold"
                  >
                    {pairChild.isPending ? 'Pairing...' : 'Pair Child'}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-4 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl">Paired Children</CardTitle>
                  <CardDescription>
                    {pairedChildren.length === 0
                      ? 'No children paired yet'
                      : `${pairedChildren.length} child${pairedChildren.length > 1 ? 'ren' : ''} paired`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {pairedChildren.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      Pair a child to see their progress and quiz results
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pairedChildren.map((child) => (
                        <div
                          key={child.toString()}
                          className="p-4 border-2 rounded-lg hover:border-primary transition-colors"
                        >
                          <p className="font-mono text-sm break-all">{child.toString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              <Card className="border-4 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl">Quiz Alerts</CardTitle>
                  <CardDescription>
                    Recent quiz results from your children
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {alerts.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No alerts yet. Alerts will appear when your children complete quizzes.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {alerts.slice().reverse().map((alert, index) => (
                        <Alert
                          key={index}
                          className={`border-2 ${
                            alert.passed ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                          }`}
                        >
                          {alert.passed ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                          <AlertTitle className="text-lg font-bold">
                            {alert.childName} - {alert.lessonTitle}
                          </AlertTitle>
                          <AlertDescription className="space-y-1">
                            <p className="font-semibold">
                              Score: {Number(alert.score)}% - {alert.passed ? 'PASSED ✓' : 'FAILED ✗'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Lesson ID: {Number(alert.lessonId)}
                            </p>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="progress" className="space-y-4">
              <Card className="border-4 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl">Children Progress Overview</CardTitle>
                  <CardDescription>
                    At-a-glance progress summary for all your paired children
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {progressLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-32 w-full" />
                      <Skeleton className="h-32 w-full" />
                    </div>
                  ) : childrenProgress.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No paired children yet. Pair a child to see their progress.
                    </p>
                  ) : (
                    <div className="space-y-6">
                      {childrenProgress.map((child) => {
                        const mostRecentAttempt = child.quizAttempts.length > 0
                          ? child.quizAttempts[child.quizAttempts.length - 1]
                          : null;

                        return (
                          <Card key={child.principal.toString()} className="border-2 shadow-md">
                            <CardHeader>
                              <CardTitle className="text-xl">{child.name}</CardTitle>
                              <CardDescription className="font-mono text-xs break-all">
                                {child.principal.toString()}
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <div className="flex items-center gap-3 p-3 bg-secondary/20 rounded-lg">
                                  <Trophy className="h-8 w-8 text-primary" />
                                  <div>
                                    <p className="text-sm text-muted-foreground">Points</p>
                                    <p className="text-2xl font-bold">{Number(child.points)}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-accent/20 rounded-lg">
                                  <Award className="h-8 w-8 text-primary" />
                                  <div>
                                    <p className="text-sm text-muted-foreground">Badges</p>
                                    <p className="text-2xl font-bold">{child.badges.length}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg">
                                  <BookOpen className="h-8 w-8 text-primary" />
                                  <div>
                                    <p className="text-sm text-muted-foreground">Completed</p>
                                    <p className="text-2xl font-bold">{child.completedLessons.length}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                  <CheckCircle className="h-8 w-8 text-primary" />
                                  <div>
                                    <p className="text-sm text-muted-foreground">Last Quiz</p>
                                    {mostRecentAttempt ? (
                                      <p className="text-2xl font-bold">
                                        {Number(mostRecentAttempt.score)}%
                                      </p>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">None</p>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {child.badges.length > 0 && (
                                <div className="mt-4">
                                  <p className="text-sm font-semibold mb-2">Earned Badges:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {child.badges.map((badge, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-sm">
                                        {badge.name}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>

        <footer className="border-t-4 border-primary bg-card/95 backdrop-blur mt-12 py-6">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} Phonics Fun. Built with <Heart className="inline h-4 w-4 text-red-500" /> using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  window.location.hostname
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
