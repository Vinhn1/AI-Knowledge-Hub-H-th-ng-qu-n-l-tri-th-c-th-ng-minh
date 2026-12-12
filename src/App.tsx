import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { InviteAcceptPage } from './pages/InviteAcceptPage';
import { DashboardPage } from './pages/DashboardPage';
import { RepositoriesPage } from './pages/RepositoriesPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { ChatPage } from './pages/ChatPage';
import { SearchPage } from './pages/SearchPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { NotebooksPage } from './pages/NotebooksPage';
import { KnowledgeGraphPage } from './pages/KnowledgeGraphPage';
import { EvalLabPage } from './pages/EvalLabPage';
import { WorkspaceSettingsPage } from './pages/WorkspaceSettingsPage';
import { WorkspaceAccessDeniedPage } from './pages/WorkspaceAccessDeniedPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { RoleRouteGuard } from './components/auth/RoleRouteGuard';
import { ToastContainer } from './components/ui/ToastContainer';
import { NotificationToastStack } from './components/notifications/NotificationToast';
import {
  AUTH_BROADCAST_CHANNEL,
  LOGOUT_STORAGE_KEY,
  useAppStore,
} from './store/useAppStore';
import {
  buildWorkspacePath,
  getEffectiveWorkspaceRole,
  mapLegacyPathToWorkspacePath,
} from './utils/workspaceScope';

const PUBLIC_PATHS = [
  '/',
  '/dang-nhap',
  '/dang-ky',
  '/quen-mat-khau',
  '/login',
  '/register',
  '/forgot-password',
];

function isPublicPath(pathname: string): boolean {
  if (pathname.startsWith('/moi/')) return true;
  return PUBLIC_PATHS.includes(pathname);
}

/**
 * Đồng bộ đăng xuất giữa nhiều tab trình duyệt (BroadcastChannel + storage event).
 * Khi 1 tab đăng xuất, các tab khác đang mở ứng dụng sẽ tự xóa phiên và chuyển về "/".
 */
function AuthSessionSync() {
  const navigate = useNavigate();
  const location = useLocation();
  const sessionExpiredBanner = useAppStore((s) => s.sessionExpiredBanner);

  useEffect(() => {
    let lastHandledTs = 0;

    const handleRemoteLogout = (reason?: string, ts?: number) => {
      const stamp = ts || Date.now();
      if (ts && ts <= lastHandledTs) return;
      lastHandledTs = stamp;

      const state = useAppStore.getState();
      if (state.isAuthenticated) {
        state.logout({
          broadcast: false,
          showToast: reason !== 'expired',
          reason: reason === 'expired' ? 'expired' : 'manual',
          redirectToLanding: reason !== 'expired',
        });
      }
      if (reason === 'expired') {
        navigate('/dang-nhap?reason=expired', { replace: true });
      } else if (!isPublicPath(window.location.pathname)) {
        navigate('/', { replace: true });
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        channel.onmessage = (event: MessageEvent<{ type?: string; ts?: number; reason?: string }>) => {
          if (event.data?.type === 'LOGOUT') {
            handleRemoteLogout(event.data.reason, event.data.ts);
          }
        };
      } catch {
        channel = null;
      }
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === LOGOUT_STORAGE_KEY && event.newValue) {
        let reason: string | undefined;
        let ts: number | undefined;
        try {
          const parsed = JSON.parse(event.newValue) as { reason?: string; ts?: number };
          reason = parsed.reason;
          ts = parsed.ts;
        } catch {
          // ignore
        }
        handleRemoteLogout(reason, ts);
        return;
      }
      if (event.key === 'ai-kh-state-v2' && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as { isAuthenticated?: boolean };
          if (parsed.isAuthenticated === false && useAppStore.getState().isAuthenticated) {
            handleRemoteLogout('manual');
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (channel) channel.close();
    };
  }, [navigate]);

  useEffect(() => {
    if (sessionExpiredBanner && !isPublicPath(location.pathname)) {
      navigate('/dang-nhap?reason=expired', { replace: true });
    }
  }, [sessionExpiredBanner, location.pathname, navigate]);

  return null;
}

function ProtectedShell() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const sessionExpiredBanner = useAppStore((s) => s.sessionExpiredBanner);
  const logoutRedirectToLanding = useAppStore((s) => s.logoutRedirectToLanding);
  const location = useLocation();

  if (!isAuthenticated) {
    if (sessionExpiredBanner) {
      return <Navigate to="/dang-nhap?reason=expired" replace />;
    }
    if (logoutRedirectToLanding) {
      return <Navigate to="/" replace />;
    }
    const intended = `${location.pathname}${location.search}`;
    const returnQuery =
      intended && intended !== '/' ? `?returnTo=${encodeURIComponent(intended)}` : '';
    return <Navigate to={`/dang-nhap${returnQuery}`} state={{ from: intended }} replace />;
  }

  return <AppLayout />;
}

/**
 * Người đã đăng nhập khi truy cập /dang-nhap hoặc /dang-ky sẽ tự chuyển vào KGLV đang chọn.
 */
function AuthRouteWrapper({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);

  if (isAuthenticated && (mode === 'login' || mode === 'register')) {
    return <Navigate to={buildWorkspacePath(activeWorkspaceId, '')} replace />;
  }

  return <AuthPage mode={mode} />;
}

/**
 * Shell bảo vệ cấp Không gian làm việc (/w/:workspaceId/*):
 * - Nếu người dùng KHÔNG phải thành viên của :workspaceId → hiển thị WorkspaceAccessDeniedPage (không lộ tên tài liệu/thống kê).
 * - Nếu là thành viên → đồng bộ activeWorkspaceId của store theo URL.
 */
function WorkspaceShell() {
  const { workspaceId = '' } = useParams<{ workspaceId: string }>();
  const currentUser = useAppStore((s) => s.currentUser);
  const workspaces = useAppStore((s) => s.workspaces);
  const workspaceMembers = useAppStore((s) => s.workspaceMembers);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);

  const targetWs = workspaces.find((w) => w.id === workspaceId) ?? null;
  const effectiveRole = getEffectiveWorkspaceRole(currentUser, targetWs, workspaceMembers);
  const isMember = Boolean(targetWs && effectiveRole);

  useEffect(() => {
    if (isMember && workspaceId && activeWorkspaceId !== workspaceId) {
      switchWorkspace(workspaceId, true);
    }
  }, [isMember, workspaceId, activeWorkspaceId, switchWorkspace]);

  if (!isMember) {
    return <WorkspaceAccessDeniedPage workspaceId={workspaceId} />;
  }

  return <Outlet />;
}

/** Chuyển hướng các đường dẫn cũ (/app, /repositories, /chat, ...) vào /w/:activeWorkspaceId/... */
function LegacyWorkspaceRedirect() {
  const location = useLocation();
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const target = mapLegacyPathToWorkspacePath(
    activeWorkspaceId,
    location.pathname,
    location.search
  );
  return <Navigate to={target} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthSessionSync />
      <Routes>
        {/* Trang giới thiệu công khai */}
        <Route path="/" element={<LandingPage />} />

        {/* Liên kết mời tham gia tổ chức */}
        <Route path="/moi/:token" element={<InviteAcceptPage />} />

        {/* Các tuyến xác thực */}
        <Route path="/dang-nhap" element={<AuthRouteWrapper mode="login" />} />
        <Route path="/dang-ky" element={<AuthRouteWrapper mode="register" />} />
        <Route path="/quen-mat-khau" element={<AuthRouteWrapper mode="forgot" />} />
        <Route path="/login" element={<AuthRouteWrapper mode="login" />} />
        <Route path="/register" element={<AuthRouteWrapper mode="register" />} />
        <Route path="/forgot-password" element={<AuthRouteWrapper mode="forgot" />} />

        {/* Khu vực bên trong ứng dụng */}
        <Route element={<ProtectedShell />}>
          {/* Không gian làm việc theo URL /w/:workspaceId/... */}
          <Route path="/w/:workspaceId" element={<WorkspaceShell />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="kho"
              element={
                <RoleRouteGuard>
                  <RepositoriesPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="kho/:repoId"
              element={
                <RoleRouteGuard>
                  <RepositoriesPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="hoi-dap"
              element={
                <RoleRouteGuard>
                  <ChatPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="tim-kiem"
              element={
                <RoleRouteGuard>
                  <SearchPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="so-tay"
              element={
                <RoleRouteGuard>
                  <NotebooksPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="do-thi"
              element={
                <RoleRouteGuard>
                  <KnowledgeGraphPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="so-sanh"
              element={
                <RoleRouteGuard>
                  <AnalysisPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="xu-ly"
              element={
                <RoleRouteGuard>
                  <ProcessingPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="kiem-tra-ai"
              element={
                <RoleRouteGuard>
                  <EvalLabPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="cai-dat"
              element={
                <RoleRouteGuard>
                  <WorkspaceSettingsPage />
                </RoleRouteGuard>
              }
            />
            <Route
              path="thong-bao"
              element={
                <RoleRouteGuard>
                  <NotificationsPage />
                </RoleRouteGuard>
              }
            />
          </Route>

          {/* Hồ sơ tài khoản (ngoài KGLV) & Quản trị hệ thống cấp nền tảng */}
          <Route
            path="/profile"
            element={
              <RoleRouteGuard>
                <ProfilePage />
              </RoleRouteGuard>
            }
          />
          <Route
            path="/admin"
            element={
              <RoleRouteGuard requirePlatformAdmin areaLabel="Quản trị hệ thống (Nền tảng)">
                <AdminPage />
              </RoleRouteGuard>
            }
          />

          {/* Đường dẫn tương thích chuyển vào /w/:activeWorkspaceId/... */}
          <Route path="/app" element={<LegacyWorkspaceRedirect />} />
          <Route path="/repositories" element={<LegacyWorkspaceRedirect />} />
          <Route path="/repositories/:repoId" element={<LegacyWorkspaceRedirect />} />
          <Route path="/chat" element={<LegacyWorkspaceRedirect />} />
          <Route path="/search" element={<LegacyWorkspaceRedirect />} />
          <Route path="/notebooks" element={<LegacyWorkspaceRedirect />} />
          <Route path="/graph" element={<LegacyWorkspaceRedirect />} />
          <Route path="/analysis" element={<LegacyWorkspaceRedirect />} />
          <Route path="/processing" element={<LegacyWorkspaceRedirect />} />
          <Route path="/eval-lab" element={<LegacyWorkspaceRedirect />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
      <NotificationToastStack />
    </BrowserRouter>
  );
}
