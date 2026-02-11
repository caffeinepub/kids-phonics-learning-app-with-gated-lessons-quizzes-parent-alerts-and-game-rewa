import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetSections, useCompleteSection } from '../hooks/useQueries';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Trophy, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function LessonPlayer() {
  const { lessonId } = useParams({ from: '/lesson/$lessonId' });
  const navigate = useNavigate();
  const { data: sections = [], isLoading } = useGetSections(BigInt(lessonId));
  const completeSection = useCompleteSection();

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const currentSection = sections[currentSectionIndex];
  const progress = ((currentSectionIndex + 1) / Math.max(sections.length, 1)) * 100;
  const allSectionsCompleted = completedSections.size === sections.length && sections.length > 0;

  useEffect(() => {
    if (sections.length > 0 && currentSectionIndex >= sections.length) {
      setCurrentSectionIndex(sections.length - 1);
    }
  }, [sections, currentSectionIndex]);

  const handleNext = async () => {
    if (!currentSection) return;

    if (!completedSections.has(currentSectionIndex)) {
      const points = 10;
      try {
        await completeSection.mutateAsync({
          lessonId: BigInt(lessonId),
          sectionId: currentSection.id,
          pointsEarned: BigInt(points),
        });
        setCompletedSections((prev) => new Set(prev).add(currentSectionIndex));
        setEarnedPoints(points);
        setShowProgressModal(true);
      } catch (error) {
        console.error('Error completing section:', error);
        toast.error('Failed to save progress');
      }
    }

    if (currentSectionIndex < sections.length - 1) {
      setTimeout(() => {
        setCurrentSectionIndex((prev) => prev + 1);
        setShowProgressModal(false);
      }, 1500);
    } else {
      setTimeout(() => {
        setShowProgressModal(false);
      }, 1500);
    }
  };

  const handleBack = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex((prev) => prev - 1);
    }
  };

  const handleGoToQuiz = () => {
    navigate({ to: '/quiz/$lessonId', params: { lessonId } });
  };

  const handleBackToHome = () => {
    navigate({ to: '/child' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent via-background to-secondary">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium text-muted-foreground">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent via-background to-secondary p-4">
        <Card className="max-w-md border-4 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">No Sections Found</CardTitle>
            <CardDescription>This lesson doesn't have any sections yet.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBackToHome} size="lg" className="w-full font-bold">
              <ArrowLeft className="mr-2 h-5 w-5" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-secondary">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(/assets/generated/background-pattern.dim_1600x900.png)', backgroundSize: 'cover' }}></div>
      
      <div className="relative z-10">
        <header className="border-b-4 border-primary bg-card/95 backdrop-blur shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Button onClick={handleBackToHome} variant="outline" size="lg">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Home
              </Button>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-primary">Lesson {lessonId}</h1>
                <p className="text-sm text-muted-foreground">
                  Section {currentSectionIndex + 1} of {sections.length}
                </p>
              </div>
              <div className="w-32"></div>
            </div>
            <div className="mt-4">
              <Progress value={progress} className="h-3" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-4xl mx-auto border-4 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-4xl text-center">{currentSection?.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="prose prose-lg max-w-none">
                <p className="text-2xl leading-relaxed whitespace-pre-wrap">{currentSection?.content}</p>
              </div>

              <div className="flex justify-between items-center pt-6 border-t-2">
                <Button
                  onClick={handleBack}
                  disabled={currentSectionIndex === 0}
                  size="lg"
                  variant="outline"
                  className="font-bold text-lg"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Previous
                </Button>

                {currentSectionIndex < sections.length - 1 ? (
                  <Button onClick={handleNext} size="lg" className="font-bold text-lg">
                    Next Section
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                ) : allSectionsCompleted ? (
                  <Button onClick={handleGoToQuiz} size="lg" className="font-bold text-lg">
                    Take Quiz
                    <Trophy className="ml-2 h-5 w-5" />
                  </Button>
                ) : (
                  <Button onClick={handleNext} size="lg" className="font-bold text-lg">
                    Complete Section
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      <Dialog open={showProgressModal} onOpenChange={setShowProgressModal}>
        <DialogContent className="border-4 border-primary">
          <DialogHeader>
            <DialogTitle className="text-3xl text-center flex items-center justify-center gap-2">
              <Sparkles className="h-8 w-8 text-yellow-500" />
              Great Job!
              <Sparkles className="h-8 w-8 text-yellow-500" />
            </DialogTitle>
            <DialogDescription className="text-center text-xl pt-4">
              You earned <span className="text-3xl font-bold text-primary">{earnedPoints}</span> points!
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
