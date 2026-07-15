/**
 * EDM Opportunity Radar — Discovery Engine
 *
 * Generates a structured search plan for EDM opportunities:
 * - Remix contests (label campaigns, artist-driven)
 * - Open decks / DJ competitions
 * - Festival / event applications
 * - Label demo submissions
 * - Artist support slot submissions
 *
 * This script outputs a JSON file containing known hubs + search queries.
 * The agent (Clawdbot cron) then executes the web searches and writes the digest.
 *
 * Usage:
 *   node src/discover.js
 *
 * Output:
 *   data/raw-opportunities.json
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
const RAW_FILE = join(DATA_DIR, 'raw-opportunities.json');

// ─── Search Queries ────────────────────────────────────────────
// These are executed by the agent's web_search tool during the cron run.
// Add/remove queries here to tune discovery scope.

const SEARCH_QUERIES = [
  // Remix contests
  { category: 'remix-contest', query: 'EDM remix contest {YEAR} open now' },
  { category: 'remix-contest', query: 'electronic music remix competition {MONTH} {YEAR}' },
  { category: 'remix-contest', query: 'house music remix contest stems download {YEAR}' },
  { category: 'remix-contest', query: 'Spinnin Records remix contest {YEAR}' },
  { category: 'remix-contest', query: 'Monstercat remix competition {YEAR}' },
  { category: 'remix-contest', query: 'bass music remix contest {YEAR}' },
  { category: 'remix-contest', query: 'drum and bass remix competition {YEAR}' },
  // Open decks / DJ competitions
  { category: 'open-decks', query: 'open decks DJ competition {YEAR}' },
  { category: 'open-decks', query: 'DJ contest festival slot {YEAR} electronic' },
  { category: 'open-decks', query: 'beatport DJ competition {YEAR}' },
  // Festival applications
  { category: 'festival-application', query: 'electronic festival artist application open {YEAR}' },
  { category: 'festival-application', query: 'EDM festival lineup submission {YEAR}' },
  { category: 'festival-application', query: 'music festival vendor application electronic {YEAR} summer' },
  // Label demos
  { category: 'label-demo', query: 'EDM label accepting demos {MONTH} {YEAR}' },
  { category: 'label-demo', query: 'house music label demo submission open {YEAR}' },
  { category: 'label-demo', query: 'techno label A&R demo submission {YEAR}' },
  // Artist support slots
  { category: 'support-slot', query: 'opening act electronic music tour {YEAR} submission' },
  { category: 'support-slot', query: 'DJ support slot tour application {YEAR}' },
  // Platform-specific
  { category: 'remix-contest', query: 'site:skiomusic.com remix contest {YEAR}' },
  { category: 'remix-contest', query: 'site:metapop.com remix contest {YEAR}' },
  { category: 'remix-contest', query: 'site:labelradar.com remix contest {YEAR}' },
  { category: 'remix-contest', query: 'skio music remix opportunity {MONTH} {YEAR}' },
];

// ─── Known Hubs ────────────────────────────────────────────────
// Curated list of platforms that consistently host EDM opportunities.
// The agent should also check these directly during the cron run.

const KNOWN_HUBS = [
  {
    title: 'Skiomusic Remix Contests',
    url: 'https://www.skiomusic.com/contests',
    category: 'remix-contest',
    source: 'skiomusic',
    credibility: 'high',
    description: 'Industry-standard remix contest platform. Active contests from major labels.',
  },
  {
    title: 'Metapop Remix & Production Contests',
    url: 'https://www.metapop.com/groups/contests',
    category: 'remix-contest',
    source: 'metapop',
    credibility: 'high',
    description: 'Ableton-backed contest platform. Production challenges and remix battles.',
  },
  {
    title: 'Beatport DJ & Remix Competitions',
    url: 'https://www.beatport.com/competitions',
    category: 'remix-contest',
    source: 'beatport',
    credibility: 'high',
    description: 'Beatport-hosted remix stems and DJ mix competitions.',
  },
  {
    title: 'LabelRadar Contests',
    url: 'https://www.labelradar.com',
    category: 'remix-contest',
    source: 'labelradar',
    credibility: 'high',
    description: 'Label-hosted remix and demo submission platform. Used by Ultra, Spinnin, etc.',
  },
  {
    title: 'Insomniac Discovery Project',
    url: 'https://discoveryproject.insomniac.com/',
    category: 'open-decks',
    source: 'insomniac',
    credibility: 'high',
    description: "Insomniac's emerging artist program — DJ competitions for festival slots at EDC, Beyond Wonderland, Nocturnal Wonderland, etc.",
  },
  {
    title: 'Tomorrowland & AB Admissions',
    url: 'https://www.tomorrowland.com/',
    category: 'festival-application',
    source: 'tomorrowland',
    credibility: 'high',
    description: 'Tomorrowland-related artist competitions and the Unite concept.',
  },
  {
    title: 'Reddit r/edmproduction Contest Thread',
    url: 'https://www.reddit.com/r/edmproduction/',
    category: 'remix-contest',
    source: 'reddit-edmp',
    credibility: 'medium',
    description: 'Monthly community production challenges and informal remix battles.',
  },
  {
    title: 'Resident Advisor Event Listings',
    url: 'https://ra.co/events',
    category: 'support-slot',
    source: 'resident-advisor',
    credibility: 'high',
    description: 'RA event listings often include support act calls and venue booking info.',
  },
];

// ─── Credibility Signals ───────────────────────────────────────
// Used by the digest step to score opportunities.

export const CREDIBLE_SIGNALS = [
  'spinnin', 'monstercat', 'armada', 'enhanced', 'anjunabeats', 'toolroom',
  'defected', 'drumcode', 'afterlife', 'innervisions', 'diynamic', 'sol selectas',
  'this never happened', 'ophelia', 'enhanced music',
  'beatport', 'mixmag', 'dj mag', 'resident advisor',
  'tomorrowland', 'ultra', 'electric daisy', 'bonnaroo',
  'coachella', 'lollapalooza', 'beyond wonderland', 'lost lands',
  'insomniac', 'disco donnie', 'clubland',
  'skiomusic', 'skio music', 'metapop', 'labelradar',
  'universal', 'sony', 'warner', 'atlantic', 'big beat',
  'ministry of sound', 'hybe', 'big hit',
];

export const SCAM_SIGNALS = [
  'pay to enter',
  'entry fee required',
  'submission fee',
  'processing fee',
  'guaranteed placement',
  'we promote your music for',
  'vanity label',
  'pay for playlist',
];

// ─── Discovery Engine ──────────────────────────────────────────

function resolveQueryTemplate(query) {
  const now = new Date();
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return query
    .replace('{YEAR}', now.getFullYear())
    .replace('{MONTH}', months[now.getMonth()]);
}

function generateOpportunityScan() {
  const today = new Date().toISOString().split('T')[0];
  const resolvedQueries = SEARCH_QUERIES.map(q => ({
    category: q.category,
    query: resolveQueryTemplate(q.query),
  }));

  return {
    scanDate: today,
    knownHubs: KNOWN_HUBS,
    searchQueries: resolvedQueries,
    credibilitySignals: CREDIBLE_SIGNALS,
    scamSignals: SCAM_SIGNALS,
  };
}

function main() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

  console.log('🔍 EDM Opportunity Radar — Discovery Scan');
  console.log('='.repeat(50));
  console.log(`Date: ${new Date().toISOString()}\n`);

  const scan = generateOpportunityScan();

  console.log(`📡 ${scan.knownHubs.length} known hubs catalogued`);
  console.log(`🔎 ${scan.searchQueries.length} search queries generated\n`);

  scan.searchQueries.forEach((s, i) => {
    console.log(`  [${i + 1}] (${s.category}) ${s.query}`);
  });

  writeFileSync(RAW_FILE, JSON.stringify(scan, null, 2));
  console.log(`\n✅ Raw scan data written to ${RAW_FILE}`);
}

main();
