import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSaveCallerUserProfile } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { UserCircle, Baby } from 'lucide-react';

export default function ProfileSetupModal() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'parent' | 'child' | null>(null);
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role) {
      toast.error('Please enter your name and select a role');
      return;
    }

    try {
      if (role === 'parent') {
        await saveProfile.mutateAsync({
          __kind__: 'parent',
          parent: {
            name: name.trim(),
            pairedChildren: [],
            alerts: [],
          },
        });
      } else {
        await saveProfile.mutateAsync({
          __kind__: 'child',
          child: {
            name: name.trim(),
            points: BigInt(0),
            badges: [],
            completedLessons: [],
            quizAttempts: [],
            parentPrincipal: undefined,
          },
        });
      }
      toast.success('Profile created successfully!');
    } catch (error) {
      console.error('Profile setup error:', error);
      toast.error('Failed to create profile. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-accent via-background to-secondary">
      <Card className="w-full max-w-lg shadow-2xl border-4">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Welcome!</CardTitle>
          <CardDescription className="text-lg">Let's set up your profile</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-lg font-semibold">
                What's your name?
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="text-lg py-6"
                autoFocus
              />
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-semibold">I am a...</Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('parent')}
                  className={`p-6 rounded-xl border-4 transition-all ${
                    role === 'parent'
                      ? 'border-primary bg-primary/10 shadow-lg scale-105'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <UserCircle className="w-12 h-12 mx-auto mb-2 text-primary" />
                  <p className="font-bold text-lg">Parent</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('child')}
                  className={`p-6 rounded-xl border-4 transition-all ${
                    role === 'child'
                      ? 'border-primary bg-primary/10 shadow-lg scale-105'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <Baby className="w-12 h-12 mx-auto mb-2 text-primary" />
                  <p className="font-bold text-lg">Kid</p>
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-xl py-6 font-bold"
              disabled={!name.trim() || !role || saveProfile.isPending}
            >
              {saveProfile.isPending ? 'Creating Profile...' : 'Get Started!'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
