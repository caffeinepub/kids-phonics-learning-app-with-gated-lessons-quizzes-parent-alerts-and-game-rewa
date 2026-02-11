import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { ArrowLeft, Trophy, Award, Star, Heart } from 'lucide-react';

export default function Rewards() {
  const navigate = useNavigate();
  const { data: userProfile } = useGetCallerUserProfile();

  const childProfile = userProfile?.__kind__ === 'child' ? userProfile.child : null;
  const points = childProfile?.points || BigInt(0);
  const badges = childProfile?.badges || [];

  const badgeIcons: Record<string, string> = {
    'First Steps': '🌟',
    'Rising Star': '⭐',
    'Super Learner': '🏆',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-secondary">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(/assets/generated/background-pattern.dim_1600x900.png)', backgroundSize: 'cover' }}></div>
      
      <div className="relative z-10">
        <header className="border-b-4 border-primary bg-card/95 backdrop-blur shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Button onClick={() => navigate({ to: '/child' })} variant="outline" size="lg">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Home
              </Button>
              <h1 className="text-3xl font-bold text-primary">My Rewards</h1>
              <div className="w-32"></div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <Card className="border-4 shadow-2xl bg-gradient-to-br from-yellow-50 to-yellow-100">
              <CardHeader className="text-center">
                <div className="mx-auto w-24 h-24 bg-primary rounded-full flex items-center justify-center shadow-lg mb-4">
                  <Trophy className="w-12 h-12 text-primary-foreground" />
                </div>
                <CardTitle className="text-5xl font-bold text-primary">{Number(points)}</CardTitle>
                <CardDescription className="text-2xl font-semibold">Total Points</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-4 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-3xl flex items-center gap-3">
                  <Award className="h-8 w-8 text-primary" />
                  My Badges
                </CardTitle>
                <CardDescription className="text-lg">
                  {badges.length === 0
                    ? 'Complete lessons to earn badges!'
                    : `You've earned ${badges.length} badge${badges.length > 1 ? 's' : ''}!`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {badges.length === 0 ? (
                  <div className="text-center py-12">
                    <img
                      src="/assets/generated/badges-set.dim_512x512.png"
                      alt="Badges"
                      className="w-48 h-48 mx-auto mb-6 opacity-30"
                    />
                    <p className="text-xl text-muted-foreground">
                      Keep learning to unlock amazing badges!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {badges.map((badge, index) => (
                      <Card key={index} className="border-4 border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg">
                        <CardContent className="pt-6 text-center">
                          <div className="text-6xl mb-3">
                            {badgeIcons[badge.name] || '🎖️'}
                          </div>
                          <p className="font-bold text-lg">{badge.name}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-4 shadow-2xl bg-gradient-to-br from-primary/5 to-secondary/10">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Star className="h-7 w-7 text-yellow-500" />
                  Keep Going!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg text-muted-foreground">
                  Complete more lessons to earn points and unlock special badges. You're doing great!
                </p>
              </CardContent>
            </Card>
          </div>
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
