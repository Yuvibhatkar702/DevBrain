import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Layout
const AppShell = React.lazy(() => import('./components/layout/AppShell'));

// Auth Pages
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('./pages/auth/ResetPasswordPage'));

// Main Pages
const DashboardPage = React.lazy(() => import('./pages/dashboard/DashboardPage'));
const TechnologiesPage = React.lazy(() => import('./pages/technologies/TechnologiesPage'));
const TechnologyDetailPage = React.lazy(() => import('./pages/technologies/TechnologyDetailPage'));
const ModuleDetailPage = React.lazy(() => import('./pages/modules/ModuleDetailPage'));
const SubjectLayoutPage = React.lazy(() => import('./pages/subject/SubjectLayoutPage'));
const ResourcesPage = React.lazy(() => import('./pages/resources/ResourcesPage'));
const DsaDashboardPage = React.lazy(() => import('./pages/dsa/DsaDashboardPage'));
const DsaProblemPage = React.lazy(() => import('./pages/dsa/DsaProblemPage'));
const InterviewDashboardPage = React.lazy(() => import('./pages/interview/InterviewDashboardPage'));
const InterviewQuestionPage = React.lazy(() => import('./pages/interview/InterviewQuestionPage'));
const NotesPage = React.lazy(() => import('./pages/notes/NotesPage'));
const NoteEditorPage = React.lazy(() => import('./pages/notes/NoteEditorPage'));
const ProjectsPage = React.lazy(() => import('./pages/projects/ProjectsPage'));
const ProjectDetailPage = React.lazy(() => import('./pages/projects/ProjectDetailPage'));
const RevisionPage = React.lazy(() => import('./pages/revision/RevisionPage'));
const CalendarPage = React.lazy(() => import('./pages/calendar/CalendarPage'));
const TodosPage = React.lazy(() => import('./pages/todos/TodosPage'));
const SearchPage = React.lazy(() => import('./pages/search/SearchPage'));
const ProgressPage = React.lazy(() => import('./pages/progress/ProgressPage'));
const BookmarksPage = React.lazy(() => import('./pages/bookmarks/BookmarksPage'));
const SettingsPage = React.lazy(() => import('./pages/settings/SettingsPage'));
const ProfilePage = React.lazy(() => import('./pages/profile/ProfilePage'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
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

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

        {/* Protected Routes - wrapped in AppShell */}
        <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="technologies" element={<TechnologiesPage />} />
          <Route path="technologies/:id" element={<TechnologyDetailPage />} />
          <Route path="technologies/:techId/modules/:moduleId" element={<ModuleDetailPage />} />
          <Route path="subjects/:subjectId" element={<SubjectLayoutPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="dsa" element={<DsaDashboardPage />} />
          <Route path="dsa/:id" element={<DsaProblemPage />} />
          <Route path="interview" element={<InterviewDashboardPage />} />
          <Route path="interview/:id" element={<InterviewQuestionPage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="notes/new" element={<NoteEditorPage />} />
          <Route path="notes/:id" element={<NoteEditorPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="revision" element={<RevisionPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="todos" element={<TodosPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
