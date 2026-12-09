import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { RepositoriesPage } from './pages/RepositoriesPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { ChatPage } from './pages/ChatPage';
import { SearchPage } from './pages/SearchPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { NotebooksPage } from './pages/NotebooksPage';
import { KnowledgeGraphPage } from './pages/KnowledgeGraphPage';
import { EvalLabPage } from './pages/EvalLabPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAppStore } from './store/useAppStore';

function ProtectedShell() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <AppLayout />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

        <Route element={<ProtectedShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="/repositories" element={<RepositoriesPage />} />
          <Route path="/repositories/:repoId" element={<RepositoriesPage />} />
          <Route path="/processing" element={<ProcessingPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/notebooks" element={<NotebooksPage />} />
          <Route path="/graph" element={<KnowledgeGraphPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/eval-lab" element={<EvalLabPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
