import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '@/pages/LandingPage';
import { ProblemsPage } from '@/pages/ProblemsPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { TeacherFullPage } from '@/pages/TeacherFullPage';
import { SubmissionsPage } from '@/pages/SubmissionsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* Dashboard / Problem list */}
        <Route path="/dashboard" element={<ProblemsPage />} />

        {/* Workspace / code editor for a specific problem */}
        <Route path="/codespace/:problemId" element={<WorkspacePage />} />

        {/* Full-screen AI Teacher experience */}
        <Route path="/teacher" element={<TeacherFullPage />} />

        {/* My Submissions */}
        <Route path="/submissions" element={<SubmissionsPage />} />

        {/* Fallback: redirect unknown routes to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
