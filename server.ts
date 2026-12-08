import express from 'express';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import type { ReadableStream as NodeReadableStream } from 'stream/web';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FLOOD_BAND_ID = 874056358;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedAlbum {
  fetchedAt: number;
  tracks: Map<string, string>;
}

interface CachedMp3Url {
  fetchedAt: number;
  url: string;
}

const albumCache = new Map<string, CachedAlbum>();
const mp3UrlCache = new Map<string, CachedMp3Url>();

async function getTrackStreamRedirectUrl(albumId: string, trackId: string): Promise<string | null> {
  const cached = albumCache.get(albumId);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.tracks.get(trackId) ?? null;
  }

  const apiUrl = `https://bandcamp.com/api/mobile/24/tralbum_details?band_id=${FLOOD_BAND_ID}&tralbum_type=a&tralbum_id=${encodeURIComponent(albumId)}`;
  const res = await fetch(apiUrl);
  if (!res.ok) {
    throw new Error(`Bandcamp API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    tracks?: Array<{
      track_id?: number;
      streaming_url?: Record<string, string>;
    }>;
  };

  const trackMap = new Map<string, string>();
  for (const t of data.tracks ?? []) {
    if (t.track_id && t.streaming_url?.['mp3-128']) {
      trackMap.set(String(t.track_id), t.streaming_url['mp3-128']);
    }
  }

  albumCache.set(albumId, { fetchedAt: Date.now(), tracks: trackMap });
  return trackMap.get(trackId) ?? null;
}

async function resolveFinalMp3Url(albumId: string, trackId: string): Promise<string | null> {
  const cacheKey = `${albumId}:${trackId}`;
  const cached = mp3UrlCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.url;
  }

  const redirectUrl = await getTrackStreamRedirectUrl(albumId, trackId);
  if (!redirectUrl) return null;

  const headRes = await fetch(redirectUrl, { method: 'HEAD', redirect: 'manual' });
  const location = headRes.headers.get('location') || redirectUrl;

  mp3UrlCache.set(cacheKey, { fetchedAt: Date.now(), url: location });
  return location;
}

const FLOOD_IMAGE_MAP: Record<string, string> = {
  parasite: 'https://f4.bcbits.com/img/a1798044043_10.jpg',
  'self-titled': 'https://f4.bcbits.com/img/a1385542701_10.jpg',
  promo: 'https://f4.bcbits.com/img/a2319279811_10.jpg',
  'band-live': 'https://f4.bcbits.com/img/0041999881_10.jpg',
};

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/assets/aistudio/:filename', (req, res, next) => {
    const safeName = path.basename(req.params.filename);
    const publicPath = path.join(__dirname, 'public', 'assets', 'aistudio', safeName);
    const distPath = path.join(__dirname, 'dist', 'assets', 'aistudio', safeName);
    const targetPath = fs.existsSync(publicPath) ? publicPath : distPath;

    if (!fs.existsSync(targetPath)) {
      next();
      return;
    }

    const headBuf = Buffer.alloc(64);
    const fd = fs.openSync(targetPath, 'r');
    const bytesRead = fs.readSync(fd, headBuf, 0, 64, 0);
    fs.closeSync(fd);
    const headStr = headBuf.subarray(0, bytesRead).toString('utf8').trimStart();

    if (headStr.startsWith('<svg')) {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    } else if (headBuf[0] === 0x89 && headBuf[1] === 0x50) {
      res.setHeader('Content-Type', 'image/png');
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(targetPath);
  });

  app.get('/api/flood/img/:key', async (req, res) => {
    const targetUrl = FLOOD_IMAGE_MAP[req.params.key];
    if (!targetUrl) {
      res.status(404).json({ error: 'Image not found' });
      return;
    }

    try {
      const imgRes = await fetch(targetUrl);
      if (!imgRes.ok || !imgRes.body) {
        res.status(502).json({ error: 'Failed to fetch image' });
        return;
      }

      res.setHeader('Content-Type', imgRes.headers.get('content-type') || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const nodeStream = Readable.fromWeb(imgRes.body as unknown as NodeReadableStream);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(500);
        res.end();
      });
      nodeStream.pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Image proxy error' });
      }
    }
  });

  app.get('/api/flood/stream/:albumId/:trackId', async (req, res) => {
    const { albumId, trackId } = req.params;
    if (!/^\d+$/.test(albumId) || !/^\d+$/.test(trackId)) {
      res.status(400).json({ error: 'Invalid album or track ID' });
      return;
    }

    try {
      const mp3Url = await resolveFinalMp3Url(albumId, trackId);
      if (!mp3Url) {
        res.status(404).json({ error: 'Track stream not found' });
        return;
      }

      const upstreamHeaders: Record<string, string> = {};
      if (typeof req.headers.range === 'string') {
        upstreamHeaders.Range = req.headers.range;
      }

      const audioRes = await fetch(mp3Url, { headers: upstreamHeaders });
      if (!audioRes.ok && audioRes.status !== 206) {
        // Invalidate cache once and retry if token rotated
        albumCache.delete(albumId);
        mp3UrlCache.delete(`${albumId}:${trackId}`);
        res.status(502).json({ error: 'Failed to fetch audio stream' });
        return;
      }

      res.status(audioRes.status);
      res.setHeader('Content-Type', audioRes.headers.get('content-type') || 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');

      const contentLength = audioRes.headers.get('content-length');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const contentRange = audioRes.headers.get('content-range');
      if (contentRange) {
        res.setHeader('Content-Range', contentRange);
      }

      if (!audioRes.body) {
        res.end();
        return;
      }

      const nodeStream = Readable.fromWeb(audioRes.body as unknown as NodeReadableStream);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(500);
        res.end();
      });
      nodeStream.pipe(res);
    } catch (err) {
      console.error('Stream proxy error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Audio stream unavailable' });
      }
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
