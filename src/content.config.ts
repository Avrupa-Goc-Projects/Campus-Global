import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { factsFileSchema } from './lib/facts-data.mjs';
import { campusSchema, priceRowSchema, priceSheetSchema, schoolSchema } from './lib/schools/schema';

// Zod 4 rule: `.default(x)` returns x as is without parsing it, so an object default that must still
// apply its inner defaults uses `.prefault({})` (see plan section 7, fix C#1).

export const lineId = z.enum(['dil', 'uni', 'yl', 'lise', 'yaz', 'sertifika', 'ws', 'wt', 'sinav', 'rehber', 'arac']);
const template = z.enum(['T01', 'T02', 'T03', 'T03H', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10', 'T10H', 'T11', 'T11H', 'T12', 'T13', 'T14', 'T15']);
const path = z.string().regex(/^\/([a-z0-9-]+\/)*$/);
const head = z.object({ title: z.string(), lead: z.string().optional() }); // section h2 + lead
const anchorId = z.string().regex(/^[a-z][a-z0-9-]*$/);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      path, // canonical route, trailing slash
      template,
      title: z.string().max(60), // full <title> incl. " | Campus Global"
      description: z.string().min(70).max(155),
      // Related-card copy when another page links here (mock C: short label + one line). Without it
      // the card falls back to the title topic and the first sentence of the description.
      cardTitle: z.string().max(40).optional(),
      cardText: z.string().max(80).optional(),
      h1: z.string().min(10).max(90),
      lead: z.string().max(220),
      pill: z.string().optional(), // hero pill, e.g. "Üniversite · Lisans"
      line: lineId.optional(),
      country: z.string().optional(),
      city: z.string().optional(),
      // T14 campus page: the campuses id (src/content/campuses). T15 brand page: the schools id; the T15
      // index page (/dil-okullari/okullar/) sets neither. The data guard is tests/schools-data.test.ts.
      campus: z.string().optional(),
      school: z.string().optional(),
      breadcrumb: z.array(z.tuple([z.string(), path])).min(1),
      priority: z.enum(['P0', 'P1', 'P2']),
      phase: z.enum(['1', '2', '3']),
      legacyPaths: z.array(path).default([]), // feeds redirects.json
      mergedFrom: z.array(z.object({ path, anchor: z.string() })).default([]), // anchor must exist in body
      updatedDate: z.coerce.date(),
      publishedDate: z.coerce.date().optional(),
      author: reference('consultants').optional(),
      reviewer: reference('consultants').optional(),
      // Official sources actually opened while writing (plan 6.1). `title` is accepted as an alias of
      // `name` so a writer who uses either key passes; the templates read `name`.
      sources: z
        .array(
          z.preprocess(
            (v) => (v && typeof v === 'object' && !('name' in v) && 'title' in v ? { ...v, name: (v as { title: unknown }).title } : v),
            z.object({ name: z.string().min(3), url: z.url(), accessed: z.coerce.date(), title: z.string().optional() }),
          ),
        )
        .default([]),
      noindex: z.boolean().default(false),
      dataGaps: z.array(z.string()).default([]), // non-empty => preview only
      sections: z
        .object({
          // order is fixed by the template; flags + data only
          facts: z.array(z.object({ value: z.string(), label: z.string(), gap: z.string().optional(), href: z.string().regex(/^#[a-z0-9-]+$/).optional(), title: z.string().optional() })).max(4).optional(),
          // optional section copy from the mock (heading + lead per section, hero trust/rail/micro)
          heads: z
            .object({ facts: head, chooser: head, destinations: head, topics: head, process: head, costs: head, faq: head, related: head, lead: head })
            .partial()
            .optional(),
          hero: z
            .object({
              trust: z.array(z.object({ icon: z.string(), text: z.string() })).max(1).optional(),
              railTitle: z.string().optional(),
              micro: z.string().optional(),
            })
            .optional(),
          chooser: z
            .object({
              qid: anchorId.optional(),
              question: z.string(),
              more: z.string().optional(), // p.poll-more under the poll list
              options: z
                .array(
                  z.object({
                    icon: z.string(),
                    name: z.string(),
                    hint: z.string(),
                    detail: z.string(),
                    places: z.string().optional(),
                    link: z.object({ label: z.string(), path }).optional(),
                  }),
                )
                .min(2)
                .max(6),
            })
            .optional(),
          destinations: z.array(z.object({ country: reference('countries'), line: lineId, tags: z.string().optional() })).optional(), // tags: tile sub-line override
          topics: z
            .object({
              title: z.string(),
              items: z.array(
                z.object({ id: anchorId.optional(), icon: z.string(), title: z.string(), body: z.string(), checks: z.array(z.string()).default([]) }),
              ),
            })
            .optional(),
          process: z
            .object({
              variant: z.enum(['basic', 'full']).default('basic'),
              steps: z
                .array(
                  z.object({
                    label: z.string(),
                    studentQ: z.string(),
                    studentA: z.string(),
                    parentQ: z.string(),
                    parentA: z.string(),
                    output: z.string().optional(),
                  }),
                )
                .min(4)
                .max(5),
            })
            .optional(),
          costs: z
            .object({
              title: z.string(),
              rows: z.array(
                // kind 'text': an explanatory row (e.g. currency), not a price; it does not trigger "Son güncelleme".
                z.object({ label: z.string(), note: z.string().optional(), value: z.string().nullable(), gap: z.string().optional(), kind: z.enum(['price', 'text']).optional() }),
              ),
              footnote: z.string().optional(),
              icon: z.string().optional(),
            })
            .optional(),
          faqs: z.array(reference('faqs')).default([]),
          related: z
            .array(z.union([path, z.object({ path, icon: z.string().optional(), title: z.string().optional(), text: z.string().optional(), action: z.string().optional() })]))
            .max(8) // 4 on every page; only a hub (T10H, /araclar/) lists more, see the refine below
            .default([]),
          stories: z.array(reference('stories')).max(8).default([]),
          // Student videos (src/data/videoStories.ts ids) shown as a video wall; added 2026-11-05.
          videos: z.array(z.string()).max(8).optional(),
          // Country hub comparison block (2026-11-24): cities, tuition by intensity and accommodation by kind, computed
          // from the school price rows. `otherLanguages`: course-name prefixes left out of the intensity table.
          compare: z.object({ otherLanguages: z.array(z.string()).default([]) }).optional(),
        })
        .prefault({}), // NOT .default({}): see the Zod 4 rule above
      headTerm: z.string().min(3).nullable().default(null), // the one head term this URL owns; non-null values unique (check-seo)
      // Content-clusters plan 6.1 additions (all optional, existing pages need none of them):
      // supportingTerms: the cluster row's supporting keywords (H2s, FAQ questions); check-seo fails when
      // one of them is another page's headTerm (cannibalisation guard).
      supportingTerms: z.array(z.string().min(3)).max(12).default([]),
      register: z.string().regex(/^R\d{3}$/).optional(), // register row id of plan 30 section 3.2, e.g. "R009"
      ymyl: z.boolean().default(false), // medicine, visa, money proof, scholarship deadlines: 3+ sources
      reviewBy: z.coerce.date().optional(), // next re-check date for volatile facts (visa rules, deadlines, amounts)
      // Application checklist blocks (tool X7, src/data/checklists.ts) rendered after the body by DetailPage
      // and GuidePage, in this order. `country` is a countries.json id with a list; unknown ids render nothing.
      checklist: z
        .array(
          z.object({
            country: z.string(),
            level: z.enum(['lisans', 'yuksek-lisans']).optional(),
            title: z.string().optional(),
            lead: z.string().optional(),
          }),
        )
        .max(5)
        .default([]),
      ogImage: image().optional(),
    })
    .superRefine((d, ctx) => {
      // C21: four related cards per page. The tools hub (T10H) lists every tool, so it may hold up to 8.
      const max = d.template === 'T10H' ? 8 : 4;
      if (d.sections.related.length > max) {
        ctx.addIssue({ code: 'custom', path: ['sections', 'related'], message: `At most ${max} related cards on a ${d.template} page` });
      }
    }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/faqs' }),
  schema: z.object({
    q: z.string(),
    a: z.string(),
    scope: z.array(z.string()),
    source: z.enum(['live', 'new']),
    reviewed: z.boolean().default(false),
    updated: z.coerce.date().nullable(),
  }),
});

const offices = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/offices' }),
  schema: ({ image }) =>
    z.object({
      slug: z.enum(['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana']),
      cityName: z.string(),
      district: z.string().nullable(),
      isHeadquarters: z.boolean().nullable(),
      address: z
        .object({ street: z.string(), postalCode: z.string().nullable(), locality: z.string(), region: z.string() })
        .nullable(),
      geo: z.object({ lat: z.number(), lng: z.number() }).nullable(),
      phone: z.string().nullable(),
      openingHours: z.array(z.object({ days: z.array(z.string()), opens: z.string(), closes: z.string() })).nullable(),
      mapUrl: z.url().nullable(),
      googleBusinessUrl: z.url().nullable(),
      photo: image().nullable(),
      consultants: z.array(reference('consultants')).default([]),
      mapPin: z.object({ left: z.number(), top: z.number(), label: z.enum(['t', 'b', 'l']) }), // mock C12 pin positions
      verified: z.boolean().default(false),
    }),
});

const stories = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/stories' }),
  schema: ({ image }) =>
    z.object({
      key: z.string(),
      sub: z.string(),
      place: z.string(),
      flag: z.string(), // ISO alpha-2 flag code, "" when the story has no country
      // Rail caption (two lines under the ring) and home order. Extensions of the plan schema, needed
      // to render the mock rail without hand-typed strings in components.
      railLabel: z.string(),
      railSub: z.string(),
      homeOrder: z.number().int().nullable().default(null), // position in the 8-ring home rail, null = inner pages only
      // null for the parent story, which has no program (mock formProgram '')
      formProgram: lineId.nullable(),
      formCountry: z.string().nullable(),
      parent: z.boolean().default(false),
      slides: z
        .array(
          z
            .object({
              img: image().optional(),
              // A real video slide (2026-11-10): a src/data/videoStories.ts id; its poster stands in for `img`.
              video: z.string().optional(),
              alt: z.string(),
              kicker: z.string(),
              title: z.string(),
              text: z.string(),
              sampleText: z.string().optional(), // preview sample sentence (40-70 chars), shown while gap chips are off
              end: z.boolean().default(false),
            })
            .refine((s) => (s.img === undefined) !== (s.video === undefined), { message: 'a slide has either img or video' }),
        )
        .min(1),
      thumb: image().optional(), // ring thumbnail override (Malta keeps the mock focal point)
      card: z.object({ quote: z.string(), byline: z.string() }).optional(),
      sampleMention: z.string().optional(), // preview sample mention sticker, e.g. "Ece K., 19, İzmir"
      consent: z.object({ written: z.boolean(), date: z.coerce.date().nullable(), ref: z.string().nullable() }),
      isSample: z.boolean().default(false),
    }),
});

const consultants = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/consultants' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      name: z.string(),
      title: z.string(),
      photo: image().nullable(),
      bio: z.string(),
      offices: z.array(reference('offices')).default([]),
      sameAs: z.array(z.url()).default([]),
    }),
});

const exams = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/exams' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    officialUrl: z.url().nullable(),
    cgOffersCourse: z.boolean().nullable(),
    cgOffersMock: z.boolean().nullable(),
    relatedLines: z.array(lineId),
  }),
});

// Fresh-data facts (seo-engine plan 2): figures that change, each with its source, a verbatim quote and the day it
// was checked. Pages read them through {{fact:topic.key}} and [[facts:topic]] (src/lib/remark-facts.mjs). The
// schema lives in src/lib/facts-data.mjs so the Satteri plugin and scripts/check-facts.mjs use the same one.
const facts = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/facts' }),
  schema: factsFileSchema,
});

// Hand-typed single rows (the old format). Optional campus, sourceUrl and checked link a row to the
// school database; most rows now come from priceSheets (expanded in src/lib/schools/load.ts).
const priceMatrix = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/priceMatrix' }),
  schema: priceRowSchema,
});

// School database (plan 1). Files are named after their id; tests/schools-data.test.ts guards the links.
const schools = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/schools' }), schema: schoolSchema });
const campuses = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/campuses' }), schema: campusSchema });
const priceSheets = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/priceSheets' }), schema: priceSheetSchema });

const countries = defineCollection({
  loader: file('./src/data/countries.json'),
  schema: z.object({
    id: z.string(),
    nameTr: z.string(),
    flag: z.string(),
    hasPillar: z.boolean(),
    summary: z.string().nullable(),
  }),
});

const countryLines = defineCollection({
  loader: file('./src/data/countryLines.json'),
  schema: z.object({
    id: z.string(),
    country: reference('countries'),
    line: lineId,
    status: z.enum(['confirmed', 'conditional', 'none']),
    path,
    legacyPath: path.nullable(),
    phase: z.enum(['1', '2', '3']),
  }),
});

const lines = defineCollection({
  loader: file('./src/data/lines.json'),
  schema: z.object({
    id: lineId,
    title: z.string(),
    navLabel: z.string(),
    icon: z.string(),
    hubPath: path,
    legacyHubPath: path.nullable(),
    whatsappLine: z.enum(['dil', 'uni', 'sinav', 'genel']),
    navOrder: z.number(),
    inMoreMenu: z.boolean(),
    mockKey: z.string().nullable(), // mock data-program / proof.py STRIP key
  }),
});

const cities = defineCollection({
  loader: file('./src/data/cities.json'),
  schema: z.object({
    id: z.string(),
    country: reference('countries'),
    nameTr: z.string(),
    lines: z.array(lineId),
    phase: z.enum(['1', '2']),
    intro: z.string().nullable(),
    weeklyPriceFrom: z.number().nullable(), // derived from priceMatrix only, never typed by hand
  }),
});

export const collections = { pages, faqs, offices, stories, consultants, exams, facts, priceMatrix, schools, campuses, priceSheets, countries, countryLines, lines, cities };
