import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '@/pages/LandingPage';
import { AboutPage } from '@/pages/AboutPage';
import { ProblemsPage } from '@/pages/ProblemsPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { TeacherFullPage } from '@/pages/TeacherFullPage';
import { SubmissionsPage } from '@/pages/SubmissionsPage';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ProfilePage } from '@/pages/ProfilePage';
import { BookmarksPage } from '@/pages/BookmarksPage';
import { NotesPage } from '@/pages/NotesPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { HelpPage } from '@/pages/HelpPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><ProblemsPage /></ProtectedRoute>} />
          <Route path="/codespace/:problemId" element={<ProtectedRoute><WorkspacePage /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute><TeacherFullPage /></ProtectedRoute>} />
          <Route path="/submissions" element={<ProtectedRoute><SubmissionsPage /></ProtectedRoute>} />
          <Route path="/bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
          <Route path="/help" element={<ProtectedRoute><HelpPage /></ProtectedRoute>} />

          {/* Fallback: redirect unknown routes to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
