import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import LandingPage from './pages/LandingPage';

// Lazy-load seluruh portal internal /app/* agar pengunjung Instagram di `/` tidak mengunduh bundle PM
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LeadsPage = lazy(() => import('./pages/LeadsPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-light-base dark:bg-dark-base text-light-text-secondary dark:text-dark-text-secondary">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Loader2 className="w-5 h-5 animate-spin text-light-primary dark:text-dark-primary" />
        <span>Memuat halaman...</span>
      </div>
    </div>
  );
}

function RouterView() {
  const { session } = useAuth();
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
      window.scrollTo({ top: 0 });
    }
  };

  if (path === '/' || path === '') {
    return <LandingPage onNavigate={navigate} />;
  }

  if (path === '/app/login') {
    if (session?.token) {
      return (
        <Suspense fallback={<RouteFallback />}>
          <DashboardPage onNavigate={navigate} />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<RouteFallback />}>
        <LoginPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (path.startsWith('/app')) {
    if (!session?.token) {
      return (
        <Suspense fallback={<RouteFallback />}>
          <LoginPage onNavigate={navigate} />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<RouteFallback />}>
        {path === '/app/leads' && <LeadsPage onNavigate={navigate} />}
        {path === '/app/projects' && <ProjectsPage onNavigate={navigate} />}
        {path === '/app/tasks' && <TasksPage onNavigate={navigate} />}
        {path === '/app/portfolio' && <PortfolioPage onNavigate={navigate} />}
        {(path === '/app' || path === '/app/') && <DashboardPage onNavigate={navigate} />}
      </Suspense>
    );
  }

  return <LandingPage onNavigate={navigate} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <RouterView />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
