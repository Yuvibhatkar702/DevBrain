import React, { Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

import LandingPage from './pages/LandingPage';

// Layout
const AppShell = React.lazy(() => import('./components/layout/AppShell'));

// Auth Pages
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('./pages/auth/ResetPasswordPage'));

// Main Pages
const CodeLabPage = React.lazy(() => import('./pages/lab/CodeLabPage'));
const TutorPage = React.lazy(() => import('./pages/tutor/TutorPage'));
const DashboardPage = React.lazy(() => import('./pages/dashboard/DashboardPage'));
const TechnologiesPage = React.lazy(() => import('./pages/technologies/TechnologiesPage'));
const TechnologyDetailPage = React.lazy(() => import('./pages/technologies/TechnologyDetailPage'));
const ModuleDetailPage = React.lazy(() => import('./pages/modules/ModuleDetailPage'));
const SubjectLayoutPage = React.lazy(() => import('./pages/subject/SubjectLayoutPage'));
const DocumentsPage = React.lazy(() => import('./pages/documents/DocumentsPage'));
const ResourcesPage = React.lazy(() => import('./pages/resources/ResourcesPage'));
const DsaDashboardPage = React.lazy(() => import('./pages/dsa/DsaDashboardPage'));
const DsaProblemPage = React.lazy(() => import('./pages/dsa/DsaProblemPage'));
const InterviewDashboardPage = React.lazy(() => import('./pages/interview/InterviewDashboardPage'));
const InterviewQuestionPage = React.lazy(() => import('./pages/interview/InterviewQuestionPage'));
const NotesPage = React.lazy(() => import('./pages/notes/NotesPage'));
const NoteEditorPage = React.lazy(() => import('./pages/notes/NoteEditorPage'));
const SmartNotesPage = React.lazy(() => import('./pages/notes/SmartNotesPage'));
const ProjectsPage = React.lazy(() => import('./pages/projects/ProjectsPage'));
const ProjectDetailPage = React.lazy(() => import('./pages/projects/ProjectDetailPage'));
const RevisionPage = React.lazy(() => import('./pages/revision/RevisionPage'));
const CalendarPage = React.lazy(() => import('./pages/calendar/CalendarPage'));
const TodosPage = React.lazy(() => import('./pages/todos/TodosPage'));
const SearchPage = React.lazy(() => import('./pages/search/SearchPage'));
const ProgressPage = React.lazy(() => import('./pages/progress/ProgressPage'));
const BookmarksPage = React.lazy(() => import('./pages/bookmarks/BookmarksPage'));
const GamificationPage = React.lazy(() => import('./pages/gamification/GamificationPage'));
const SettingsPage = React.lazy(() => import('./pages/settings/SettingsPage'));
const ProfilePage = React.lazy(() => import('./pages/profile/ProfilePage'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-foreground border-t-transparent rounded-full animate-spin" />
        <p style={{ color: 'var(--text-secondary)' }} className="text-sm">Loading...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function HomeGate() {
  const { isAuthenticated, isLoading } = useAuth();

  const { pathname } = useLocation();
  if (isLoading && pathname !== '/') {
    return <LoadingFallback />;
  }

  if (!isAuthenticated) {
    return pathname === '/' ? <LandingPage /> : <Navigate to="/login" replace />;
  }

  return <AppShell />;
}

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/try-code" element={<CodeLabPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

        {/* Root shows LandingPage for guests, AppShell + Dashboard for signed-in users */}
        <Route path="/" element={<HomeGate />}>
          <Route index element={<DashboardPage />} />
          <Route path="lab" element={<ProtectedRoute><CodeLabPage /></ProtectedRoute>} />
          <Route path="tutor" element={<ProtectedRoute><TutorPage /></ProtectedRoute>} />
          <Route path="technologies" element={<ProtectedRoute><TechnologiesPage /></ProtectedRoute>} />
          <Route path="technologies/:id" element={<ProtectedRoute><TechnologyDetailPage /></ProtectedRoute>} />
          <Route path="technologies/:techId/modules/:moduleId" element={<ProtectedRoute><ModuleDetailPage /></ProtectedRoute>} />
          <Route path="subjects/:subjectId" element={<ProtectedRoute><SubjectLayoutPage /></ProtectedRoute>} />
          <Route path="documents" element={<ProtectedRoute><DocumentsPage /></ProtectedRoute>} />
          <Route path="resources" element={<ProtectedRoute><ResourcesPage /></ProtectedRoute>} />
          <Route path="dsa" element={<ProtectedRoute><DsaDashboardPage /></ProtectedRoute>} />
          <Route path="dsa/:id" element={<ProtectedRoute><DsaProblemPage /></ProtectedRoute>} />
          <Route path="interview" element={<ProtectedRoute><InterviewDashboardPage /></ProtectedRoute>} />
          <Route path="interview/:id" element={<ProtectedRoute><InterviewQuestionPage /></ProtectedRoute>} />
          <Route path="notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
          <Route path="notes/new" element={<ProtectedRoute><NoteEditorPage /></ProtectedRoute>} />
          <Route path="notes/:id" element={<ProtectedRoute><NoteEditorPage /></ProtectedRoute>} />
          <Route path="smart-notes" element={<ProtectedRoute><SmartNotesPage /></ProtectedRoute>} />
          <Route path="projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
          <Route path="projects/:id" element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />
          <Route path="revision" element={<ProtectedRoute><RevisionPage /></ProtectedRoute>} />
          <Route path="calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
          <Route path="todos" element={<ProtectedRoute><TodosPage /></ProtectedRoute>} />
          <Route path="search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
          <Route path="progress" element={<ProtectedRoute><ProgressPage /></ProtectedRoute>} />
          <Route path="bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
          <Route path="achievements" element={<ProtectedRoute><GamificationPage /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
