import { AuthProvider } from '@/lib/supabase/auth-context';
import { AuthGuard } from '@/components/admin/auth-guard';

export const metadata = {
  title: 'Admin — CarStore Parts',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthGuard>{children}</AuthGuard>
    </AuthProvider>
  );
}
