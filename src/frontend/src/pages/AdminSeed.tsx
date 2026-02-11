import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from '@tanstack/react-router';
import { useAddLesson, useAddSection, useAddQuiz } from '../hooks/useQueries';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { Lesson, Section, Quiz, Question } from '../backend';

export default function AdminSeed() {
  const navigate = useNavigate();
  const addLesson = useAddLesson();
  const addSection = useAddSection();
  const addQuiz = useAddQuiz();
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      const lesson1: Lesson = {
        id: BigInt(1),
        title: 'Short Vowel Sounds',
      };

      await addLesson.mutateAsync(lesson1);

      const sections: Section[] = [
        {
          id: BigInt(1),
          lessonId: BigInt(1),
          title: 'Section 1: The Letter A',
          content: 'The letter A makes the "ah" sound like in "cat", "hat", and "mat".\n\nLet\'s practice:\n• Cat says "meow"\n• Hat goes on your head\n• Mat is on the floor\n\nCan you think of more words with the "ah" sound?',
        },
        {
          id: BigInt(2),
          lessonId: BigInt(1),
          title: 'Section 2: The Letter E',
          content: 'The letter E makes the "eh" sound like in "bed", "red", and "pet".\n\nLet\'s practice:\n• Bed is where you sleep\n• Red is a color\n• Pet is an animal friend\n\nGreat job learning the E sound!',
        },
        {
          id: BigInt(3),
          lessonId: BigInt(1),
          title: 'Section 3: The Letter I',
          content: 'The letter I makes the "ih" sound like in "pig", "big", and "sit".\n\nLet\'s practice:\n• Pig says "oink"\n• Big means large\n• Sit means to rest\n\nYou\'re doing amazing!',
        },
        {
          id: BigInt(4),
          lessonId: BigInt(1),
          title: 'Section 4: Review Time',
          content: 'Let\'s review what we learned!\n\nA says "ah" - cat, hat, mat\nE says "eh" - bed, red, pet\nI says "ih" - pig, big, sit\n\nYou\'re ready for the quiz! Good luck!',
        },
      ];

      for (const section of sections) {
        await addSection.mutateAsync(section);
      }

      const questions: Question[] = [
        {
          prompt: 'Which word has the "ah" sound?',
          options: ['cat', 'bed', 'pig', 'dog'],
          correctAnswerIndex: BigInt(0),
        },
        {
          prompt: 'Which word has the "eh" sound?',
          options: ['hat', 'red', 'sit', 'run'],
          correctAnswerIndex: BigInt(1),
        },
        {
          prompt: 'Which word has the "ih" sound?',
          options: ['mat', 'pet', 'big', 'sun'],
          correctAnswerIndex: BigInt(2),
        },
        {
          prompt: 'What sound does the letter A make?',
          options: ['eh', 'ih', 'ah', 'oh'],
          correctAnswerIndex: BigInt(2),
        },
      ];

      const quiz1: Quiz = {
        id: BigInt(1),
        lessonId: BigInt(1),
        questions,
      };

      await addQuiz.mutateAsync(quiz1);

      toast.success('Sample lesson created successfully!');
    } catch (error: any) {
      console.error('Seeding error:', error);
      toast.error(error.message || 'Failed to seed data. Make sure you are an admin.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-secondary p-4">
      <div className="container mx-auto max-w-2xl">
        <Card className="border-4 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-3xl flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-primary" />
              Admin: Seed Sample Data
            </CardTitle>
            <CardDescription className="text-lg">
              Create a sample phonics lesson with 4 sections and a quiz
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-6 rounded-lg border-2">
              <h3 className="font-bold text-xl mb-3">What will be created:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Lesson 1: "Short Vowel Sounds"</li>
                <li>• 4 Sections covering letters A, E, I, and Review</li>
                <li>• Quiz with 4 questions about vowel sounds</li>
              </ul>
            </div>

            <Button
              onClick={handleSeedData}
              disabled={isSeeding}
              size="lg"
              className="w-full font-bold text-xl py-6"
            >
              {isSeeding ? 'Creating Lesson...' : 'Create Sample Lesson'}
            </Button>

            <Button
              onClick={() => navigate({ to: '/' })}
              variant="outline"
              size="lg"
              className="w-full font-bold"
            >
              <ArrowLeft className="mr-2 h-5 w-5" />
              Back to App
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
