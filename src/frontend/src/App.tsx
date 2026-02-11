import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LoginScreen from './pages/LoginScreen';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import ParentDashboard from './pages/ParentDashboard';
import ChildHome from './pages/ChildHome';
import LessonPlayer from './pages/LessonPlayer';
import QuizPage from './pages/QuizPage';
import Rewards from './pages/Rewards';
import AdminSeed from './pages/AdminSeed';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <Outlet />
      <Toaster />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: AppContent,
});

const parentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/parent',
  component: ParentDashboard,
});

const childRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/child',
  component: ChildHome,
});

const lessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lesson/$lessonId',
  component: LessonPlayer,
});

const quizRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quiz/$lessonId',
  component: QuizPage,
});

const rewardsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/rewards',
  component: Rewards,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminSeed,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  parentRoute,
  childRoute,
  lessonRoute,
  quizRoute,
  rewardsRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function AppContent() {
  const { identity, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (loginStatus === 'initializing' || (isAuthenticated && profileLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (showProfileSetup) {
    return <ProfileSetupModal />;
  }

  if (!userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-lg font-medium text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (userProfile.__kind__ === 'parent') {
    router.navigate({ to: '/parent' });
    return <ParentDashboard />;
  } else {
    router.navigate({ to: '/child' });
    return <ChildHome />;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
