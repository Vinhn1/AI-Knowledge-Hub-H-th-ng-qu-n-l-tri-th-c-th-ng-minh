import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  buildWorkspacePath,
  getAccessibleScope,
  getUserWorkspaces,
  WORKSPACE_ROLE_META,
  type AccessibleScopeResult,
} from '../utils/workspaceScope';
import type { Workspace, WorkspaceInvitation } from '../types/entities';

export interface UseWorkspaceScopeReturn extends AccessibleScopeResult {
  activeWorkspace: Workspace | null;
  activeWorkspaceId: string;
  userWorkspaces: ReturnType<typeof getUserWorkspaces>;
  pendingInvitationsForUser: WorkspaceInvitation[];
  roleMeta: (typeof WORKSPACE_ROLE_META)[keyof typeof WORKSPACE_ROLE_META];
  wsPath: (slug?: string) => string;
  workspaceCacheVersion: number;
}

/**
 * Hook tập trung để mọi trang/modal đều đọc phạm vi dữ liệu đã được lọc
 * qua hàm duy nhất `getAccessibleScope(...)`.
 */
export function useWorkspaceScope(workspaceIdOverride?: string): UseWorkspaceScopeReturn {
  const currentUser = useAppStore((s) => s.currentUser);
  const workspaces = useAppStore((s) => s.workspaces);
  const workspaceMembers = useAppStore((s) => s.workspaceMembers);
  const workspaceInvitations = useAppStore((s) => s.workspaceInvitations);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const documents = useAppStore((s) => s.documents);
  const chunks = useAppStore((s) => s.chunks);
  const permissions = useAppStore((s) => s.permissions);
  const conversations = useAppStore((s) => s.conversations);
  const notebooks = useAppStore((s) => s.notebooks);
  const queryHistory = useAppStore((s) => s.queryHistory);
  const activityLogs = useAppStore((s) => s.activityLogs);
  const workspaceCacheVersion = useAppStore((s) => s.workspaceCacheVersion);

  const targetWsId = workspaceIdOverride ?? activeWorkspaceId;

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === targetWsId) ?? null,
    [workspaces, targetWsId]
  );

  const scope = useMemo(
    () =>
      getAccessibleScope({
        user: currentUser,
        workspace: activeWorkspace,
        memberships: workspaceMembers,
        repositories,
        folders,
        documents,
        chunks,
        permissions,
        conversations,
        notebooks,
        queryHistory,
        activityLogs,
      }),
    [
      currentUser,
      activeWorkspace,
      workspaceMembers,
      repositories,
      folders,
      documents,
      chunks,
      permissions,
      conversations,
      notebooks,
      queryHistory,
      activityLogs,
    ]
  );

  const userWorkspaces = useMemo(
    () => getUserWorkspaces(currentUser, workspaces, workspaceMembers),
    [currentUser, workspaces, workspaceMembers]
  );

  const pendingInvitationsForUser = useMemo(() => {
    if (!currentUser || currentUser.role === 'guest') return [];
    const email = currentUser.email.toLowerCase();
    return workspaceInvitations.filter(
      (inv) => inv.status === 'pending' && inv.email.toLowerCase() === email
    );
  }, [currentUser, workspaceInvitations]);

  const roleMeta = WORKSPACE_ROLE_META[scope.effectiveRole ?? 'guest'];

  const wsPath = useMemo(
    () => (slug = '') => buildWorkspacePath(targetWsId, slug),
    [targetWsId]
  );

  return {
    ...scope,
    activeWorkspace,
    activeWorkspaceId: targetWsId,
    userWorkspaces,
    pendingInvitationsForUser,
    roleMeta,
    wsPath,
    workspaceCacheVersion,
  };
}
