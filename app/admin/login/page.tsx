import { redirect } from 'next/navigation';
import { AdminForm } from '@/components/admin/form';
import { isAdmin } from '@/lib/auth';
import { login } from '../actions';

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin');
  return (
    <main className="login">
      <h1>ورود به پنل نیوویترین</h1>
      <AdminForm action={login} label="ورود">
        <label>رمز عبور<input name="password" type="password" autoComplete="current-password" dir="ltr" required autoFocus /></label>
      </AdminForm>
    </main>
  );
}
