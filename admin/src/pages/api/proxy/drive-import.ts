/**
 * /api/proxy/drive-import
 * GET  ?folderId=<id>  — List image files in a public/shared Google Drive folder (requires GOOGLE_DRIVE_API_KEY)
 * POST { url, filename, targetDir } — Fetch image from Google Drive or external URL and commit to Git repo
 */

import type { APIRoute } from 'astro';
import { uploadFile, getFileSha, createGitConfig } from '../../../lib/git-client';
import { verifySession, resolveGitCredentials, COOKIE_NAME } from '../../../lib/session';
import { isPathAllowed } from '../../../lib/proxy-utils';
import { validateFileMagicBytes, sanitizeSvg } from '../../../lib/security-utils';

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  const idMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];

  const lh3Match = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match) return lh3Match[1];

  return null;
}

function resolveDownloadUrl(inputUrl: string): string {
  const driveId = extractGoogleDriveFileId(inputUrl);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }
  return inputUrl;
}

function extFromContentType(contentType: string): string {
  const ct = contentType.split(';')[0].trim().toLowerCase();
  if (ct === 'image/jpeg') return 'jpg';
  if (ct === 'image/png') return 'png';
  if (ct === 'image/webp') return 'webp';
  if (ct === 'image/gif') return 'gif';
  if (ct === 'image/avif') return 'avif';
  if (ct === 'image/svg+xml') return 'svg';
  return 'jpg';
}

export const GET: APIRoute = async ({ url, cookies }) => {
  const sessionToken = cookies.get(COOKIE_NAME)?.value;
  if (!sessionToken || !(await verifySession(sessionToken))) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const folderId = url.searchParams.get('folderId')?.trim();
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY || import.meta.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'GOOGLE_DRIVE_API_KEY is not configured on the server.' }),
      { status: 501, headers: { 'Content-Type': 'application/json' } }
    );
  }
  if (!folderId || !/^[a-zA-Z0-9_-]+$/.test(folderId)) {
    return new Response(JSON.stringify({ error: 'Invalid Google Drive folder ID.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const q = encodeURIComponent(`'${folderId}' in parents and mimeType contains 'image/' and trashed = false`);
  const driveApiUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,size,thumbnailLink)&pageSize=50&key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(driveApiUrl);
  if (!res.ok) {
    return new Response(
      JSON.stringify({ error: `Google Drive API error (${res.status})` }),
      { status: res.status, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const data = await res.json();
  const files = (data.files || []).map((f: any) => ({
    id: f.id,
    name: f.name,
    mimeType: f.mimeType,
    size: Number(f.size || 0),
    directUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w1600`,
    shareUrl: `https://drive.google.com/file/d/${f.id}/view`,
    thumbnailUrl: f.thumbnailLink || `https://drive.google.com/thumbnail?id=${f.id}&sz=w400`,
  }));

  return new Response(JSON.stringify({ files }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const sessionToken = cookies.get(COOKIE_NAME)?.value;
    if (!sessionToken) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const session = await verifySession(sessionToken);
    if (!session) {
      return new Response(JSON.stringify({ error: 'Session expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const rawUrl = String(body?.url || '').trim();
    const targetDir = String(body?.targetDir || 'source/public/assets/images').replace(/\/+$/, '');
    let filename = String(body?.filename || '').trim().replace(/[^a-zA-Z0-9._-]/g, '-');

    if (!rawUrl.startsWith('https://')) {
      return new Response(JSON.stringify({ error: 'Only HTTPS URLs are supported.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const downloadUrl = resolveDownloadUrl(rawUrl);
    const upstream = await fetch(downloadUrl, { redirect: 'follow' });
    if (!upstream.ok) {
      return new Response(
        JSON.stringify({ error: `Failed to fetch remote image (${upstream.status}). Ensure the Drive link is shared publicly ("Anyone with the link").` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return new Response(
        JSON.stringify({ error: `Remote URL did not return an image (got "${contentType}").` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const MAX_SIZE = 10 * 1024 * 1024;
    if (bytes.length > MAX_SIZE) {
      return new Response(JSON.stringify({ error: 'Remote image exceeds 10MB limit.' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const inferredExt = extFromContentType(contentType);
    if (!filename) {
      filename = `media-${Date.now()}.${inferredExt}`;
    } else if (!/\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(filename)) {
      filename = `${filename}.${inferredExt}`;
    }

    const targetPath = `${targetDir}/${filename}`;
    if (!isPathAllowed(targetPath, 'cms-write')) {
      return new Response(JSON.stringify({ error: `Target path "${targetPath}" is not allowed.` }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const magicExts = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif']);
    if (magicExts.has(ext) && !validateFileMagicBytes(bytes, ext)) {
      return new Response(JSON.stringify({ error: `Invalid image signature for .${ext}` }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let finalBytes = bytes;
    if (ext === 'svg') {
      const cleanSvg = sanitizeSvg(new TextDecoder('utf-8').decode(bytes));
      finalBytes = new TextEncoder().encode(cleanSvg);
    }

    let binary = '';
    for (let i = 0; i < finalBytes.length; i++) {
      binary += String.fromCharCode(finalBytes[i]);
    }
    const base64Content = btoa(binary);

    const creds = resolveGitCredentials(session);
    const config = createGitConfig(creds.token, creds.repo);
    const existingSha = (await getFileSha(config, targetPath)) || undefined;
    const result = await uploadFile(
      config,
      targetPath,
      base64Content,
      `feat(assets): import media "${filename}"`,
      existingSha
    );

    return new Response(JSON.stringify({ ...result, path: targetPath }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || 'Remote media import failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
