import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { PersonalDashboard } from '../components/dashboard/PersonalDashboard';
import { AdminDashboard } from '../components/dashboard/AdminDashboard';
import { ManagerDashboard } from '../components/dashboard/ManagerDashboard';
import { MemberDashboard } from '../components/dashboard/MemberDashboard';
import { GuestDashboard } from '../components/dashboard/GuestDashboard';

export function DashboardPage() {
  const { activeWorkspace, effectiveRole } = useWorkspaceScope();

  if (activeWorkspace?.type === 'personal') {
    return <PersonalDashboard />;
  }

  switch (effectiveRole) {
    case 'owner':
    case 'admin':
      return <AdminDashboard />;
    case 'editor':
      return <ManagerDashboard />;
    case 'guest':
      return <GuestDashboard />;
    case 'member':
    default:
      return <MemberDashboard />;
  }
}
