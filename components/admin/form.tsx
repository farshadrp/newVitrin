'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import { useFormCheck } from '@/components/form-check';
import type { FormState } from '@/app/admin/actions';

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  label?: string;
  inline?: boolean;
  children: ReactNode;
};

/** فرم پنل. با onSubmit فرستاده می‌شود تا اگر خطا داد، نوشته‌ها پاک نشوند. */
export function AdminForm({ action, label = 'ذخیره', inline, children }: Props) {
  const [state, send, pending] = useActionState<FormState, FormData>(action, {});
  const check = useFormCheck(state);
  return (
    <form className={inline ? 'form form-inline' : 'form'} {...check.props} onSubmit={event => {
      event.preventDefault();
      if (!check.passes()) return;
      const data = new FormData(event.currentTarget);
      startTransition(() => send(data));
    }}>
      {children}
      <div className="form-save">
        <button className="button" disabled={pending}>{pending ? 'صبر کنید' : label}</button>
        <span role="status" data-error={state.error ? '' : undefined}>{!pending && !state.field && (state.error ?? state.ok)}</span>
      </div>
    </form>
  );
}

export function ConfirmButton({ question, children }: { question: string; children: ReactNode }) {
  return <button className="danger" onClick={event => { if (!window.confirm(question)) event.preventDefault(); }}>{children}</button>;
}
