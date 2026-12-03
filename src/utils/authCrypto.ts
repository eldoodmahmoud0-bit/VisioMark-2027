export async function hashSecret(input: string): Promise<string> {
  const normalized = input.trim();
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(normalized);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic digest if subtle crypto is unavailable
  let acc = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    acc ^= normalized.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  return (acc >>> 0).toString(16);
}
