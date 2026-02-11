import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfileView,
  UserProfile,
  Lesson,
  Section,
  Quiz,
  Alert,
  ChildProfileView,
  ChildProgressSummary,
} from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfileView | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsParent() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isParent'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isParent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsChild() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isChild'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isChild();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLessons() {
  const { actor, isFetching } = useActor();

  return useQuery<Lesson[]>({
    queryKey: ['lessons'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLessons();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSections(lessonId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Section[]>({
    queryKey: ['sections', lessonId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSections(lessonId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetQuiz(lessonId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Quiz | null>({
    queryKey: ['quiz', lessonId.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getQuiz(lessonId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompleteSection() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lessonId,
      sectionId,
      pointsEarned,
    }: {
      lessonId: bigint;
      sectionId: bigint;
      pointsEarned: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.completeSection(lessonId, sectionId, pointsEarned);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useRecordQuizAttempt() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lessonId,
      score,
      passed,
    }: {
      lessonId: bigint;
      score: bigint;
      passed: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.recordQuizAttempt(lessonId, score, passed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['parentAlerts'] });
      queryClient.invalidateQueries({ queryKey: ['allChildrenProgress'] });
    },
  });
}

export function useAwardBadge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (badgeName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.awardBadge(badgeName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['allChildrenProgress'] });
    },
  });
}

export function useGetParentAlerts() {
  const { actor, isFetching } = useActor();

  return useQuery<Alert[]>({
    queryKey: ['parentAlerts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getParentAlerts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPairedChildren() {
  const { actor, isFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['pairedChildren'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPairedChildren();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetChildProgress(childPrincipal: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<ChildProfileView | null>({
    queryKey: ['childProgress', childPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !childPrincipal) return null;
      return actor.getChildProgress(childPrincipal);
    },
    enabled: !!actor && !isFetching && !!childPrincipal,
  });
}

export function useGetAllChildrenProgress() {
  const { actor, isFetching } = useActor();

  return useQuery<ChildProgressSummary[]>({
    queryKey: ['allChildrenProgress'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllChildrenProgress();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePairChildWithParent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (childPrincipal: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.pairChildWithParent(childPrincipal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pairedChildren'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['allChildrenProgress'] });
    },
  });
}

export function useAddLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (lesson: Lesson) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addLesson(lesson);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
    },
  });
}

export function useAddSection() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (section: Section) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addSection(section);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
    },
  });
}

export function useAddQuiz() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (quiz: Quiz) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addQuiz(quiz);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz'] });
    },
  });
}
