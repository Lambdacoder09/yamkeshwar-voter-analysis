import { join } from 'node:path';
import { existsSync } from 'node:fs';
import {
  getAllFieldNotes,
  getFieldNoteBySno,
  upsertFieldNote,
  deleteFieldNote,
  getAllScenarios,
  createScenario,
  removeScenario,
} from './db.js';

const PORT = Number(process.env.PORT || 3001);
const IS_PROD = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const ROOT_DIR = join(import.meta.dir, '..');
const DATA_PATH = join(ROOT_DIR, 'public', 'data', 'yamkeshwar_combined.json');
const DIST_DIR = join(ROOT_DIR, 'dist');

const electionDataRaw = await Bun.file(DATA_PATH).text();
const electionData = JSON.parse(electionDataRaw);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const { pathname } = url;

    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    // Health check
    if (pathname === '/api/health' && req.method === 'GET') {
      return json({
        ok: true,
        runtime: `Bun ${Bun.version}`,
        booths: electionData.booths.length,
        clusters: electionData.clusters.length,
        timestamp: new Date().toISOString(),
      });
    }

    // Combined election dataset (supports optional ?cluster= & ?q= filtering)
    if (pathname === '/api/election-data' && req.method === 'GET') {
      const cluster = url.searchParams.get('cluster');
      const q = url.searchParams.get('q')?.trim().toLowerCase();
      if (!cluster && !q) {
        return json(electionData);
      }
      const booths = electionData.booths.filter((b) => {
        if (cluster && cluster !== 'ALL' && b.cluster !== cluster) return false;
        if (q) {
          const hay = `${b.sno_2022} ${b.sno_2024 ?? ''} ${b.name_en} ${b.name_hi} ${b.cluster}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      return json({ ...electionData, booths });
    }

    // Single booth detail + saved field note
    const boothMatch = pathname.match(/^\/api\/booths\/(\d+)$/);
    if (boothMatch && req.method === 'GET') {
      const sno = Number(boothMatch[1]);
      const booth = electionData.booths.find((b) => b.sno_2022 === sno);
      if (!booth) return json({ error: 'Booth not found' }, 404);
      const fieldNote = getFieldNoteBySno(sno);
      return json({ booth, fieldNote });
    }

    // Field notes CRUD
    if (pathname === '/api/field-notes' && req.method === 'GET') {
      return json({ notes: getAllFieldNotes() });
    }

    if (pathname === '/api/field-notes' && req.method === 'POST') {
      try {
        const body = await req.json();
        if (!body?.sno_2022) return json({ error: 'sno_2022 is required' }, 400);
        const saved = upsertFieldNote(body);
        return json({ note: saved }, 201);
      } catch (err) {
        return json({ error: err.message }, 400);
      }
    }

    const noteDeleteMatch = pathname.match(/^\/api\/field-notes\/(\d+)$/);
    if (noteDeleteMatch && req.method === 'DELETE') {
      deleteFieldNote(Number(noteDeleteMatch[1]));
      return json({ ok: true });
    }

    // Saved simulator scenarios CRUD
    if (pathname === '/api/scenarios' && req.method === 'GET') {
      return json({ scenarios: getAllScenarios() });
    }

    if (pathname === '/api/scenarios' && req.method === 'POST') {
      try {
        const body = await req.json();
        const saved = createScenario(body);
        return json({ scenario: saved }, 201);
      } catch (err) {
        return json({ error: err.message }, 400);
      }
    }

    const scenarioDeleteMatch = pathname.match(/^\/api\/scenarios\/(\d+)$/);
    if (scenarioDeleteMatch && req.method === 'DELETE') {
      removeScenario(Number(scenarioDeleteMatch[1]));
      return json({ ok: true });
    }

    // Serve built PWA static assets in production mode
    if (IS_PROD && existsSync(DIST_DIR)) {
      const targetPath = join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
      const file = Bun.file(targetPath);
      if (await file.exists()) {
        return new Response(file);
      }
      // SPA fallback
      const indexFile = Bun.file(join(DIST_DIR, 'index.html'));
      if (await indexFile.exists()) {
        return new Response(indexFile, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
    }

    return json({ error: 'Not found' }, 404);
  },
});

console.log(`⚡ Bun API server running at http://localhost:${server.port} (${IS_PROD ? 'production' : 'dev'})`);
