import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ChildProfileView {
    parentPrincipal?: Principal;
    name: string;
    badges: Array<Badge>;
    quizAttempts: Array<QuizAttempt>;
    completedLessons: Array<bigint>;
    points: bigint;
}
export interface Quiz {
    id: bigint;
    lessonId: bigint;
    questions: Array<Question>;
}
export interface Badge {
    name: string;
}
export interface ChildProfile {
    parentPrincipal?: Principal;
    name: string;
    badges: Array<Badge>;
    quizAttempts: Array<QuizAttempt>;
    completedLessons: Array<bigint>;
    points: bigint;
}
export interface Lesson {
    id: bigint;
    title: string;
}
export interface QuizAttempt {
    lessonId: bigint;
    score: bigint;
    passed: boolean;
}
export interface ParentProfileView {
    alerts: Array<Alert>;
    name: string;
    pairedChildren: Array<Principal>;
}
export type UserProfileView = {
    __kind__: "child";
    child: ChildProfileView;
} | {
    __kind__: "parent";
    parent: ParentProfileView;
};
export interface ChildProgressSummary {
    principal: Principal;
    name: string;
    badges: Array<Badge>;
    quizAttempts: Array<QuizAttempt>;
    completedLessons: Array<bigint>;
    points: bigint;
}
export interface Section {
    id: bigint;
    lessonId: bigint;
    title: string;
    content: string;
}
export interface Question {
    correctAnswerIndex: bigint;
    prompt: string;
    options: Array<string>;
}
export interface ParentProfile {
    alerts: Array<Alert>;
    name: string;
    pairedChildren: Array<Principal>;
}
export type UserProfile = {
    __kind__: "child";
    child: ChildProfile;
} | {
    __kind__: "parent";
    parent: ParentProfile;
};
export interface Alert {
    lessonId: bigint;
    lessonTitle: string;
    score: bigint;
    childPrincipal: Principal;
    childName: string;
    passed: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addLesson(lesson: Lesson): Promise<void>;
    addQuiz(quiz: Quiz): Promise<void>;
    addSection(section: Section): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    awardBadge(badgeName: string): Promise<void>;
    completeSection(lessonId: bigint, sectionId: bigint, pointsEarned: bigint): Promise<void>;
    getAllChildrenProgress(): Promise<Array<ChildProgressSummary>>;
    getCallerUserProfile(): Promise<UserProfileView | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChildProgress(childPrincipal: Principal): Promise<ChildProfileView | null>;
    getLessons(): Promise<Array<Lesson>>;
    getPairedChildren(): Promise<Array<Principal>>;
    getParentAlerts(): Promise<Array<Alert>>;
    getQuiz(lessonId: bigint): Promise<Quiz | null>;
    getSections(lessonId: bigint): Promise<Array<Section>>;
    getUserProfile(user: Principal): Promise<UserProfileView | null>;
    isCallerAdmin(): Promise<boolean>;
    isChild(): Promise<boolean>;
    isParent(): Promise<boolean>;
    pairChildWithParent(childPrincipal: Principal): Promise<void>;
    recordQuizAttempt(lessonId: bigint, score: bigint, passed: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
