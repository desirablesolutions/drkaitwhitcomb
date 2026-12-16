/**
 * POST /api/auth/clerk
 * Bridges an authenticated Clerk session into Pageel CMS's signed session + CSRF cookies.
 */
import type { APIRoute } from 'astro';
import {
  createSession,
  getSessionCookieOptions,
  createCsrfToken,
  hasEnvGitConfig,
} from '../../../lib/session';

export const POST: APIRoute = async ({ cookies, locals }) => {
  const auth = typeof (locals as any).auth === 'function' ? (locals as any).auth() : null;
  if (!auth?.userId) {
    return new Response(JSON.stringify({ error: 'Clerk session required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!hasEnvGitConfig()) {
    return new Response(
      JSON.stringify({ error: 'Server mode Git credentials (CMS_REPO, GITHUB_TOKEN) are not configured.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const sessionToken = await createSession({
    username: `clerk:${auth.userId}`,
  });

  const isProd = import.meta.env.PROD;
  const cookieOpts = getSessionCookieOptions(isProd);

  cookies.set(cookieOpts.name, sessionToken, {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: 'lax',
    path: cookieOpts.path,
    maxAge: cookieOpts.maxAge,
  });

  const sessionId = sessionToken.split('.')[1] || 'session-signature';
  const env = (locals as any)?.runtime?.env || {};
  const csrfSecret = env.CMS_SECRET || import.meta.env.CMS_SECRET;
  const csrfToken = await createCsrfToken(sessionId, csrfSecret);

  cookies.set('pageel_cms_csrf', csrfToken, {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 86400,
  });

  return new Response(JSON.stringify({ ok: true, redirect: '/cms' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
