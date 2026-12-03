export const ADMIN_EMAILS: readonly string[] = ['admin@crowdcrush.kr'];

export const isAdminEmail = (email: string) => ADMIN_EMAILS.includes(email.trim().toLowerCase());

export function initialsOf(email: string) {
  const local = email.split('@')[0] ?? '';
  const parts = local.split(/[._-]+/).filter(Boolean);
  const raw = parts.length >= 2 ? `${parts[0]![0]}${parts[1]![0]}` : local.slice(0, 2);
  return raw.toUpperCase();
}
