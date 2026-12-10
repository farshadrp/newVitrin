'use client';

import { useEffect, useRef, type FocusEvent, type FormEvent } from 'react';
import { checks, type Check } from '@/lib/validate';

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const fa = (value: string) => Number(value).toLocaleString('fa-IR');
const isField = (target: unknown): target is Field =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;

function problem(field: Field) {
  if (!field.willValidate) return '';
  const value = field.value.trim();
  const check = field.dataset.check as Check | undefined;
  // ورودی عددی، نوشته نامعتبر را خالی نشان می‌دهد؛ پس badInput باید قبل از «خالی است» بیاید
  if (field.validity.badInput) return 'فقط عدد بنویسید.';
  if (check && (value || field.required)) return checks[check](value);
  if (field.required && !value) return 'این قسمت را پر کنید.';
  if (field instanceof HTMLInputElement && field.type === 'number') {
    if (field.validity.rangeUnderflow) return `عدد نباید کمتر از ${fa(field.min)} باشد.`;
    if (field.validity.rangeOverflow) return `عدد نباید بیشتر از ${fa(field.max)} باشد.`;
    if (field.validity.stepMismatch) return 'عدد بدون اعشار بنویسید.';
  }
  return '';
}

let count = 0;
/** خطا را زیر فیلد، داخل همان label می‌نویسد یا برمی‌دارد. */
function show(field: Field, message: string) {
  const old = field.parentElement?.querySelector<HTMLElement>(':scope > .field-error');
  if (!message) {
    old?.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    return;
  }
  const note = old ?? document.createElement('small');
  if (!old) {
    note.className = 'field-error';
    note.id = `field-error-${++count}`;
    field.after(note);
  }
  note.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', note.id);
}

function reveal(field: Field) {
  const details = field.closest('details');
  if (details) details.open = true;
  field.focus();
}

/** ولیدیشن فرم: موقع فرستادن همه فیلدها، بعد از ترک هر فیلد همان یکی، و تا خطا هست با هر تغییر. با live از همان اولین حرف.
 *  خطای سرور هم اگر field داشته باشد زیر همان فیلد می‌نشیند. */
export function useFormCheck(state: { error?: string; field?: string }, live = false) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const field = state.field && form.current?.elements.namedItem(state.field);
    if (!isField(field) || !state.error) return;
    show(field, state.error);
    reveal(field);
  }, [state]);

  return {
    props: {
      ref: form,
      noValidate: true,
      onBlur: (event: FocusEvent<HTMLFormElement>) => {
        const field: unknown = event.target;
        if (isField(field) && (field.value.trim() || field.validity.badInput)) show(field, problem(field));
      },
      onInput: (event: FormEvent<HTMLFormElement>) => {
        const field: unknown = event.target;
        if (isField(field) && (live || field.getAttribute('aria-invalid'))) show(field, problem(field));
      },
    },
    passes: () => {
      const fields = [...(form.current?.elements ?? [])].filter(isField);
      fields.forEach(field => show(field, problem(field)));
      const first = fields.find(field => field.getAttribute('aria-invalid'));
      if (first) reveal(first);
      return !first;
    },
  };
}
