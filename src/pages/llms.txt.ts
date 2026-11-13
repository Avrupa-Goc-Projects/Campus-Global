// llms.txt (plan 12.3): a plain-text index of the built, indexable pages grouped by line. Optional and cheap.
// It is a suggestion for AI tools only; Google Search does not use it and no ranking effect is expected.
import type { APIRoute } from 'astro';
import { getBuiltPages } from '@/lib/gates';
import { canonical } from '@/lib/urls';
import { site } from '@/data/site';
import lines from '@/data/lines.json';

interface Entry {
  path: string;
  title: string;
  description: string;
  line?: string;
}

const OTHER = 'Diğer sayfalar';

/** Pure builder, kept apart from the collection read so it can be unit tested. */
export function llmsTxt(entries: readonly Entry[]): string {
  const groups = new Map<string, Entry[]>(lines.map((l) => [l.id, []]));
  groups.set('_other', []);
  for (const entry of entries) (groups.get(entry.line ?? '_other') ?? groups.get('_other')!).push(entry);

  const out = [
    `# ${site.name}`,
    '',
    `> ${site.name}, yurtdışında dil okulu, üniversite, yüksek lisans, lise, yaz okulu, work and travel ve work and study için eğitim danışmanlığı sunar.`,
    '',
    'Not: llms.txt bir öneri dosyasıdır. Google Arama bu dosyayı kullanmaz ve sıralamaya etkisi beklenmez.',
    '',
    `- Site: ${site.url}/`,
    `- Telefon: ${site.phone.display}`,
    `- E-posta: ${site.email}`,
    '',
  ];
  const order = [...lines.map((l) => ({ id: l.id, heading: l.title })), { id: '_other', heading: OTHER }];
  for (const { id, heading } of order) {
    const items = (groups.get(id) ?? []).sort((a, b) => a.path.localeCompare(b.path));
    if (items.length === 0) continue;
    out.push(`## ${heading}`, '');
    for (const item of items) out.push(`- [${item.title}](${canonical(item.path)}): ${item.description}`);
    out.push('');
  }
  return out.join('\n');
}

export const GET: APIRoute = async () => {
  const pages = await getBuiltPages();
  const entries: Entry[] = pages
    .filter(({ data }) => !data.noindex)
    .map(({ data }) => ({ path: data.path, title: data.h1, description: data.description, line: data.line }));
  return new Response(llmsTxt(entries), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
