'use client';

import { useState } from 'react';

export function FileField({ name, label, value, video }: { name: string; label: string; value: string; video?: boolean }) {
  const [path, setPath] = useState(value);
  const [status, setStatus] = useState('');

  async function upload(file: File | undefined) {
    if (!file) return;
    if (video ? file.type !== 'video/mp4' : !file.type.startsWith('image/')) return setStatus(video ? 'فقط ویدیوی mp4 بفرستید.' : 'فقط عکس بفرستید.');
    if (file.size > 60 * 1024 * 1024) return setStatus('حجم فایل باید کمتر از ۶۰ مگابایت باشد.');
    setStatus('در حال آپلود');
    const body = new FormData();
    body.set('file', file);
    try {
      const response = await fetch('/admin/upload', { method: 'POST', body });
      const result: { path?: string; error?: string } = await response.json();
      if (!result.path) throw new Error(result.error);
      setPath(result.path);
      setStatus('آپلود شد. یادتان نرود ذخیره کنید');
    } catch (error) {
      setStatus((error instanceof Error && error.message) || 'آپلود نشد. دوباره امتحان کنید.');
    }
  }

  return (
    <div className="file">
      <input type="hidden" name={name} value={path} />
      <label>
        <span>{label}</span>
        <span className="file-view">
          {/* پیش‌نمایش پنل به بهینه‌سازی عکس نیاز ندارد */}
          {path ? (video ? <video src={path} muted /> : <img src={path} alt="" />) : 'انتخاب فایل'}
        </span>
        <input type="file" accept={video ? 'video/mp4' : 'image/*'} onChange={event => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
      </label>
      {path && <button type="button" className="danger" onClick={() => { setPath(''); setStatus(''); }}>برداشتن</button>}
      <small role="status">{status}</small>
    </div>
  );
}
