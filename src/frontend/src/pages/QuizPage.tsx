import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetQuiz, useRecordQuizAttempt, useAwardBadge, useGetCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle, XCircle, Trophy, Star, Award } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { checkBadgeEligibility } from '../lib/rewards';

export default function QuizPage() {
  const { lessonId } = useParams({ from: '/quiz/$lessonId' });
  const navigate = useNavigate();
  const { data: quiz, isLoading } = useGetQuiz(BigInt(lessonId));
  const { data: userProfile } = useGetCallerUserProfile();
  const recordAttempt = useRecordQuizAttempt();
  const awardBadge = useAwardBadge();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [passed, setPassed] = useState(false);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);

  const PASS_THRESHOLD = 70;

  const currentQuestion = quiz?.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === (quiz?.questions.length || 0) - 1;
  const hasAnsweredCurrent = selectedAnswers[currentQuestionIndex] !== undefined;

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: answerIndex,
    }));
  };

  const handleNext = () => {
    if (isLastQuestion) {
      handleSubmitQuiz();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quiz) return;

    let correctCount = 0;
    quiz.questions.forEach((question, index) => {
      if (selectedAnswers[index] === Number(question.correctAnswerIndex)) {
        correctCount++;
      }
    });

    const scorePercent = Math.round((correctCount / quiz.questions.length) * 100);
    const didPass = scorePercent >= PASS_THRESHOLD;

    setScore(scorePercent);
    setPassed(didPass);
    setShowResults(true);

    try {
      await recordAttempt.mutateAsync({
        lessonId: BigInt(lessonId),
        score: BigInt(scorePercent),
        passed: didPass,
      });

      if (didPass && userProfile?.__kind__ === 'child') {
        const childProfile = userProfile.child;
        const newBadges = checkBadgeEligibility(childProfile, BigInt(lessonId));
        
        for (const badge of newBadges) {
          await awardBadge.mutateAsync(badge);
        }
        
        setEarnedBadges(newBadges);
      }
    } catch (error) {
      console.error('Error recording quiz attempt:', error);
      toast.error('Failed to save quiz results');
    }
  };

  const handleRepeatLesson = () => {
    navigate({ to: '/lesson/$lessonId', params: { lessonId } });
  };

  const handleContinue = () => {
    navigate({ to: '/child' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent via-background to-secondary">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent via-background to-secondary p-4">
        <Card className="max-w-md border-4 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">No Quiz Available</CardTitle>
            <CardDescription>This lesson doesn't have a quiz yet.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: '/child' })} size="lg" className="w-full font-bold">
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
              <Button onClick={() => navigate({ to: '/child' })} variant="outline" size="lg">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Home
              </Button>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-primary">Quiz Time!</h1>
                <p className="text-sm text-muted-foreground">
                  Question {currentQuestionIndex + 1} of {quiz.questions.length}
                </p>
              </div>
              <div className="w-32"></div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-3xl mx-auto border-4 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-3xl text-center">{currentQuestion?.prompt}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={selectedAnswers[currentQuestionIndex]?.toString()}
                onValueChange={(value) => handleAnswerSelect(parseInt(value))}
              >
                <div className="space-y-4">
                  {currentQuestion?.options.map((option, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-6 rounded-xl border-4 transition-all cursor-pointer ${
                        selectedAnswers[currentQuestionIndex] === index
                          ? 'border-primary bg-primary/10 shadow-lg'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => handleAnswerSelect(index)}
                    >
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} className="h-6 w-6" />
                      <Label htmlFor={`option-${index}`} className="text-2xl cursor-pointer flex-1">
                        {option}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>

              <div className="flex justify-between items-center pt-6 border-t-2">
                <Button
                  onClick={handleBack}
                  disabled={currentQuestionIndex === 0}
                  size="lg"
                  variant="outline"
                  className="font-bold text-lg"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Previous
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={!hasAnsweredCurrent}
                  size="lg"
                  className="font-bold text-lg"
                >
                  {isLastQuestion ? 'Submit Quiz' : 'Next Question'}
                  <Trophy className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="border-4 border-primary max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-4xl text-center flex items-center justify-center gap-3">
              {passed ? (
                <>
                  <CheckCircle className="h-12 w-12 text-green-500" />
                  You Passed!
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </>
              ) : (
                <>
                  <XCircle className="h-12 w-12 text-red-500" />
                  Keep Trying!
                  <XCircle className="h-12 w-12 text-red-500" />
                </>
              )}
            </DialogTitle>
            <DialogDescription className="text-center space-y-6 pt-6">
              <div>
                <p className="text-6xl font-bold text-primary mb-2">{score}%</p>
                <p className="text-xl">
                  {passed
                    ? 'Great job! You can move to the next lesson!'
                    : `You need ${PASS_THRESHOLD}% to pass. Try the lesson again!`}
                </p>
              </div>

              {earnedBadges.length > 0 && (
                <div className="bg-yellow-50 border-4 border-yellow-500 rounded-xl p-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Award className="h-8 w-8 text-yellow-600" />
                    <p className="text-2xl font-bold text-yellow-800">New Badge{earnedBadges.length > 1 ? 's' : ''}!</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    {earnedBadges.map((badge, index) => (
                      <div key={index} className="bg-white px-4 py-2 rounded-lg border-2 border-yellow-500">
                        <p className="font-bold text-lg">{badge}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 justify-center pt-4">
                {!passed && (
                  <Button onClick={handleRepeatLesson} size="lg" variant="outline" className="font-bold text-lg">
                    Repeat Lesson
                  </Button>
                )}
                <Button onClick={handleContinue} size="lg" className="font-bold text-lg">
                  {passed ? 'Continue' : 'Back to Home'}
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
