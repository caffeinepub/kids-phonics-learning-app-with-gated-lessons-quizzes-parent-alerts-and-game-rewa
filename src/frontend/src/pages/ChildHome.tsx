import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetLessons } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { LogOut, Trophy, Lock, Play, Heart } from 'lucide-react';

export default function ChildHome() {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: lessons = [] } = useGetLessons();

  const childProfile = userProfile?.__kind__ === 'child' ? userProfile.child : null;
  const childName = childProfile?.name || 'Friend';
  const completedLessons = childProfile?.completedLessons || [];
  const points = childProfile?.points || BigInt(0);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const isLessonUnlocked = (lessonId: bigint): boolean => {
    if (lessonId === BigInt(1)) return true;
    const previousLessonId = lessonId - BigInt(1);
    return completedLessons.some((id) => id === previousLessonId);
  };

  const handleStartLesson = (lessonId: bigint) => {
    if (isLessonUnlocked(lessonId)) {
      navigate({ to: '/lesson/$lessonId', params: { lessonId: lessonId.toString() } });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-secondary">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(/assets/generated/background-pattern.dim_1600x900.png)', backgroundSize: 'cover' }}></div>
      
      <div className="relative z-10">
        <header className="border-b-4 border-primary bg-card/95 backdrop-blur shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/generated/mascot.dim_512x512.png"
                  alt="Mascot"
                  className="w-16 h-16 rounded-full border-4 border-primary shadow-lg"
                />
                <div>
                  <h1 className="text-3xl font-bold text-primary">Hi, {childName}!</h1>
                  <p className="text-muted-foreground">Ready to learn today?</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => navigate({ to: '/rewards' })}
                  variant="outline"
                  size="lg"
                  className="font-semibold"
                >
                  <Trophy className="mr-2 h-5 w-5" />
                  {Number(points)} Points
                </Button>
                <Button onClick={handleLogout} variant="outline" size="lg">
                  <LogOut className="mr-2 h-5 w-5" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="grid gap-6 md:grid-cols-2 mb-8">
            <Card className="border-4 shadow-xl bg-gradient-to-br from-secondary/20 to-secondary/10">
              <CardHeader>
                <CardTitle className="text-xl">Total Points</CardTitle>
                <CardDescription>Keep learning to earn more!</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-5xl font-bold text-primary">{Number(points)}</p>
              </CardContent>
            </Card>

            <Card className="border-4 shadow-xl bg-gradient-to-br from-accent/20 to-accent/10">
              <CardHeader>
                <CardTitle className="text-xl">Lessons Done</CardTitle>
                <CardDescription>Great progress!</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-5xl font-bold text-primary">{completedLessons.length}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-4 shadow-xl">
            <CardHeader>
              <CardTitle className="text-3xl">Your Lessons</CardTitle>
              <CardDescription className="text-lg">
                Complete each lesson to unlock the next one!
              </CardDescription>
            </CardHeader>
            <CardContent>
              {lessons.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-xl text-muted-foreground mb-4">
                    No lessons available yet. Ask your teacher to add some!
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {lessons.map((lesson) => {
                    const unlocked = isLessonUnlocked(lesson.id);
                    const completed = completedLessons.some((id) => id === lesson.id);

                    return (
                      <Card
                        key={Number(lesson.id)}
                        className={`border-4 transition-all ${
                          unlocked
                            ? 'hover:shadow-xl hover:scale-105 cursor-pointer'
                            : 'opacity-50 cursor-not-allowed'
                        } ${completed ? 'border-green-500 bg-green-50' : ''}`}
                        onClick={() => handleStartLesson(lesson.id)}
                      >
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-2xl">{lesson.title}</CardTitle>
                            {completed && (
                              <Badge variant="secondary" className="bg-green-500 text-white text-lg px-3 py-1">
                                ✓ Done
                              </Badge>
                            )}
                            {!unlocked && (
                              <Lock className="h-8 w-8 text-muted-foreground" />
                            )}
                          </div>
                          <CardDescription className="text-base">
                            Lesson {Number(lesson.id)}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          {unlocked ? (
                            <Button size="lg" className="w-full font-bold text-lg">
                              <Play className="mr-2 h-5 w-5" />
                              {completed ? 'Play Again' : 'Start Lesson'}
                            </Button>
                          ) : (
                            <Button size="lg" className="w-full font-bold text-lg" disabled>
                              <Lock className="mr-2 h-5 w-5" />
                              Locked
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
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
