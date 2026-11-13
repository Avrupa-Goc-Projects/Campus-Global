// Client IP behind a reverse proxy, and an in-memory rate limiter with the Workers binding's shape.
import { isIP } from 'node:net';

function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0;
}

/** Strips the IPv4-mapped IPv6 prefix (`::ffff:127.0.0.1`). */
export function normaliseIp(ip) {
  if (!ip) return '';
  const s = String(ip).trim();
  return s.startsWith('::ffff:') && isIP(s.slice(7)) === 4 ? s.slice(7) : s;
}

/** `entry` is an address or an IPv4 CIDR (`172.16.0.0/12`). IPv6 entries match exactly. */
export function ipMatches(ip, entry) {
  const addr = normaliseIp(ip);
  if (!entry.includes('/')) return addr === normaliseIp(entry);
  const [net, bitsText] = entry.split('/');
  const bits = Number(bitsText);
  if (isIP(addr) !== 4 || isIP(net) !== 4 || !(bits >= 0 && bits <= 32)) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipv4ToInt(addr) & mask) === (ipv4ToInt(net) & mask);
}

export const isTrusted = (ip, trusted) => trusted.some((t) => ipMatches(ip, t));

/**
 * The visitor's IP. The proxy header is read only when the TCP peer is a trusted proxy; for
 * X-Forwarded-For the right-most address that is not itself a trusted proxy wins (a client can
 * prepend anything, but not append past our proxy).
 */
export function clientIp(peer, headers, { trustedProxies, clientIpHeader }) {
  const remote = normaliseIp(peer);
  if (!isTrusted(remote, trustedProxies)) return remote || null;
  const raw = headers.get(clientIpHeader);
  if (!raw) return remote || null;
  if (clientIpHeader !== 'x-forwarded-for') return normaliseIp(raw.split(',')[0]) || remote || null;
  const hops = raw.split(',').map((s) => normaliseIp(s)).filter(Boolean);
  for (let i = hops.length - 1; i >= 0; i--) {
    if (!isTrusted(hops[i], trustedProxies)) return hops[i];
  }
  return hops[0] ?? (remote || null);
}

/** Fixed-window counter per key. Same interface as the Workers `RATE_LIMITER` binding. */
export function createRateLimiter({ limit, windowSec, now = () => Date.now() }) {
  const hits = new Map();
  return {
    async limit({ key }) {
      const t = now();
      const entry = hits.get(key);
      if (!entry || t - entry.start >= windowSec * 1000) {
        hits.set(key, { start: t, count: 1 });
        if (hits.size > 10_000) {
          for (const [k, v] of hits) if (t - v.start >= windowSec * 1000) hits.delete(k);
        }
        return { success: true };
      }
      entry.count++;
      return { success: entry.count <= limit };
    },
  };
}
