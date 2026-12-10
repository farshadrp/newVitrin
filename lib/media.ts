import { existsSync } from 'node:fs';
import { join } from 'node:path';

const find = (name: string, extensions: string[]) => {
  const extension = extensions.find(ext => existsSync(join(process.cwd(), 'public', 'media', `${name}.${ext}`)));
  return extension ? `/media/${name}.${extension}` : undefined;
};

/** عکس و ویدیوی هم‌نام در public/media؛ اگر نبود undefined تا طرح جایگزین نشان داده شود. */
export const media = (name: string) => ({
  image: find(name, ['webp', 'jpg', 'png']),
  video: find(name, ['mp4']),
});
