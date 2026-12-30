export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/**
 * mailto: link with the subject and body filled in. Everything the visitor typed is encoded, so it cannot add
 * recipients or headers. Details are [label, value] pairs; empty values are left out.
 */
export function mailtoUrl(to: string, subject: string, message: string, details: [string, string][] = []) {
  const lines = details.filter(([, v]) => v.trim()).map(([l, v]) => `${l}: ${v.trim()}`);
  const body = [message.trim(), lines.join("\r\n")].filter(Boolean).join("\r\n\r\n");
  return `mailto:${to}?subject=${encodeURIComponent(subject.replace(/\s+/g, " ").trim())}&body=${encodeURIComponent(body)}`;
}
