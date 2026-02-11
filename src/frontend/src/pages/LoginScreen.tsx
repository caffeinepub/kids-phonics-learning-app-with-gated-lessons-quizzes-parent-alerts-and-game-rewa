import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { BookOpen } from 'lucide-react';

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-accent via-background to-secondary">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(/assets/generated/background-pattern.dim_1600x900.png)', backgroundSize: 'cover' }}></div>
      <Card className="w-full max-w-md relative z-10 shadow-2xl border-4">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-24 h-24 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <BookOpen className="w-12 h-12 text-primary-foreground" />
          </div>
          <CardTitle className="text-4xl font-bold text-primary">Phonics Fun!</CardTitle>
          <CardDescription className="text-lg">
            Learn to read and spell with fun lessons and games
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="w-full text-xl py-6 font-bold shadow-lg"
          >
            {isLoggingIn ? 'Signing In...' : 'Sign In to Start Learning'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Parents and kids can both sign in to get started!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
