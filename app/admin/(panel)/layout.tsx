import Link from 'next/link';
import type { ReactNode } from 'react';
import { AdminNav } from '@/components/admin/nav';
import { requireAdmin } from '@/lib/auth';
import { getLeads } from '@/lib/db';
import { logout } from '../actions';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const fresh = (await getLeads()).filter(lead => lead.status === 'new').length;
  return (
    <div className="panel">
      <aside className="panel-side">
        <Link href="/admin" className="panel-brand">نیوویترین</Link>
        <AdminNav fresh={fresh} />
        <div className="panel-foot">
          <a href="/" target="_blank">دیدن سایت</a>
          <form action={logout}><button>خروج</button></form>
        </div>
      </aside>
      <main className="panel-main">{children}</main>
    </div>
  );
}
