// content of lib/utils.js
export function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

export function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api$/, '') : '';
  return `${base}${path}`;
}
