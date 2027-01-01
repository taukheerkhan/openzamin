/**
 * Client-side security helpers for OpenZamin (static GitHub Pages build).
 * NOTE: These protect against casual scraping, weak passwords, accidental formula injection,
 * and rapid-fire double submits in the browser. A real backend (HTTPS API + server auth + DB)
 * is still required for true multi-user authentication, OTP, and server-side access control.
 */

export async function generateSaltHex(byteLength = 16): Promise<string> {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${saltHex}::${password}::openzamin-v2`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic non-plaintext hash only if SubtleCrypto unavailable in insecure context
  let h1 = 0xdeadbeef ^ data.length;
  let h2 = 0x41c6ce57 ^ data.length;
  for (let i = 0; i < data.length; i++) {
    const ch = data[i];
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
}

export function checkPasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: 'Empty', hint: 'Use at least 8 characters' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++;
  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const hints = [
    'Use at least 8 characters',
    'Add uppercase letters & numbers',
    'Add a symbol or make it 12+ chars',
    'Good password strength',
    'Excellent password strength',
  ];
  return {
    score: score as 0 | 1 | 2 | 3 | 4,
    label: labels[score],
    hint: hints[score],
  };
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return 'Hidden';
  const last4 = digits.slice(-4);
  const first2 = digits.length >= 10 ? digits.slice(-10, -8) : digits.slice(0, 2);
  return `+91 ${first2}••••${last4}`;
}

export function containsPublicEmail(text: string): boolean {
  return /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
}

export function sanitizePlainText(input: string, maxLen = 1200): string {
  // Strip ASCII control characters (except tab/newline) and trim whitespace
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += input[i];
    }
  }
  return out.trim().slice(0, maxLen);
}

export function csvSafeCell(value: string | number | boolean | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize Excel/Sheets formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | boolean | null | undefined>>): void {
  const lines = [
    headers.map(csvSafeCell).join(','),
    ...rows.map((r) => r.map(csvSafeCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function isValidImageFile(file: File, maxBytes = 3 * 1024 * 1024): { ok: boolean; error?: string } {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: 'Only JPG, PNG, or WebP images are allowed.' };
  }
  if (file.size > maxBytes) {
    return { ok: false, error: 'Image must be 3 MB or smaller.' };
  }
  return { ok: true };
}

export function checkRateLimit(
  lastTimestamps: number[],
  windowMs: number,
  maxActions: number,
  now = Date.now(),
): { allowed: boolean; retryAfterSec: number } {
  const recent = lastTimestamps.filter((t) => now - t < windowMs);
  if (recent.length >= maxActions) {
    const oldest = Math.min(...recent);
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function sanitizeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
