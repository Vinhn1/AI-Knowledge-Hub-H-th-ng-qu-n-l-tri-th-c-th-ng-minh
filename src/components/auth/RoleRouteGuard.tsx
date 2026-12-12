import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { canAccessWorkspaceSubRoute, parseWorkspaceRoute } from '../../utils/workspaceScope';
import { AccessDeniedPage } from '../../pages/AccessDeniedPage';

interface RoleRouteGuardProps {
  children: ReactNode;
  areaLabel?: string;
  requirePlatformAdmin?: boolean;
}

export function RoleRouteGuard({
  children,
  areaLabel,
  requirePlatformAdmin = false,
}: RoleRouteGuardProps) {
  const location = useLocation();
  const currentUser = useAppStore((s) => s.currentUser);
  const { activeWorkspace, effectiveRole, isMember } = useWorkspaceScope();

  if (requirePlatformAdmin) {
    if (!currentUser.isPlatformAdmin && currentUser.role !== 'system_admin') {
      return <AccessDeniedPage areaLabel={areaLabel ?? 'Quản trị nền tảng hệ thống'} />;
    }
    return <>{children}</>;
  }

  if (location.pathname === '/profile') {
    if (currentUser.role === 'guest') {
      return <AccessDeniedPage areaLabel="Hồ sơ cá nhân" />;
    }
    return <>{children}</>;
  }

  const parsed = parseWorkspaceRoute(location.pathname);
  if (parsed.workspaceId) {
    if (!isMember || !activeWorkspace || !effectiveRole) {
      return <AccessDeniedPage areaLabel={areaLabel} />;
    }
    if (!canAccessWorkspaceSubRoute(activeWorkspace, effectiveRole, parsed.subPath)) {
      return <AccessDeniedPage areaLabel={areaLabel} />;
    }
    return <>{children}</>;
  }

  return <>{children}</>;
}
