import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProblemsPage } from '@/pages/ProblemsPage';
import { WorkspacePage } from '@/pages/WorkspacePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Problem list */}
        <Route path="/" element={<ProblemsPage />} />

        {/* Workspace / code editor for a specific problem */}
        <Route path="/problems/:problemId" element={<WorkspacePage />} />

        {/* Fallback: redirect unknown routes to problems list */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
