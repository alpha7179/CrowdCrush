const AUTHORITY = (import.meta.env.VITE_OIDC_AUTHORITY ?? '').replace(/\/$/, '');
const CLIENT_ID = import.meta.env.VITE_OIDC_CLIENT_ID ?? '';
const SCOPE = import.meta.env.VITE_OIDC_SCOPE || 'openid email profile';
export const ROLES_CLAIM = import.meta.env.VITE_OIDC_ROLES_CLAIM || 'roles';
export const ADMIN_ROLE = import.meta.env.VITE_OIDC_ADMIN_ROLE || 'admin';
export const CALLBACK_PATH = '/auth/callback';
const PKCE_KEY = 'cc_pkce';
export const SILENT_KEY = 'cc_silent';
const RETURN_KEY = 'cc_return';
const SESSION_HINT_KEY = 'cc_session_hint';
const SESSION_HINT_TTL_MS = 55 * 60 * 1000;
export const LOGGED_OUT_KEY = 'cc_logged_out';

export const isAuthConfigured = () => AUTHORITY !== '' && CLIENT_ID !== '';

interface ProviderMetadata {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint?: string;
}

let metadataRequest: Promise<ProviderMetadata> | null = null;

function loadMetadata(): Promise<ProviderMetadata> {
  metadataRequest ??= fetch(`${AUTHORITY}/.well-known/openid-configuration`)
    .then(async (res) => {
      if (!res.ok) throw new Error('login_discovery_failed');
      return (await res.json()) as ProviderMetadata;
    })
    .catch((error: unknown) => {
      metadataRequest = null;
      throw error;
    });
  return metadataRequest;
}

const redirectUri = () => `${window.location.origin}${CALLBACK_PATH}`;

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const randomString = (size = 32) => base64Url(crypto.getRandomValues(new Uint8Array(size)));

async function sha256(text: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return new Uint8Array(digest);
}

export function consumeSilentFlag(): boolean {
  const silent = sessionStorage.getItem(SILENT_KEY) === '1';
  sessionStorage.removeItem(SILENT_KEY);
  return silent;
}

export function setSessionHint(on: boolean): void {
  try {
    if (!on) localStorage.removeItem(SESSION_HINT_KEY);
    else if (localStorage.getItem(SESSION_HINT_KEY) === null) {
      localStorage.setItem(SESSION_HINT_KEY, String(Date.now()));
    }
  } catch {
    return;
  }
}

export function hasSessionHint(): boolean {
  try {
    const savedAt = Number(localStorage.getItem(SESSION_HINT_KEY) ?? 0);
    return Date.now() - savedAt < SESSION_HINT_TTL_MS;
  } catch {
    return false;
  }
}

export function setLoggedOutMark(on: boolean): void {
  try {
    if (on) sessionStorage.setItem(LOGGED_OUT_KEY, '1');
    else sessionStorage.removeItem(LOGGED_OUT_KEY);
  } catch {
    return;
  }
}

export function isLoggedOutMarked(): boolean {
  try {
    return sessionStorage.getItem(LOGGED_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function consumeReturnPath(): string | null {
  const path = sessionStorage.getItem(RETURN_KEY);
  sessionStorage.removeItem(RETURN_KEY);
  return path && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

export async function startLogin(options: { silent?: boolean } = {}): Promise<void> {
  if (options.silent) {
    sessionStorage.setItem(SILENT_KEY, '1');
    sessionStorage.setItem(RETURN_KEY, window.location.pathname + window.location.search);
  } else {
    setSessionHint(false);
    sessionStorage.removeItem(SILENT_KEY);
    sessionStorage.removeItem(RETURN_KEY);
  }
  const { authorization_endpoint } = await loadMetadata();
  const verifier = randomString(48);
  const state = randomString(16);
  const challenge = base64Url(await sha256(verifier));
  sessionStorage.setItem(PKCE_KEY, JSON.stringify({ verifier, state }));

  const url = new URL(authorization_endpoint);
  const params: Record<string, string> = {
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    scope: SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  };
  if (options.silent) params.prompt = 'none';
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  window.location.assign(url.toString());
}

export interface TokenSet {
  accessToken: string;
  idToken: string;
  expiresAt: number;
}

export async function finishLogin(search: string): Promise<TokenSet> {
  const params = new URLSearchParams(search);
  const code = params.get('code');
  const state = params.get('state');
  const raw = sessionStorage.getItem(PKCE_KEY);
  sessionStorage.removeItem(PKCE_KEY);
  if (!code || !raw) throw new Error('login_missing_code');

  const saved = JSON.parse(raw) as { verifier: string; state: string };
  if (!state || state !== saved.state) throw new Error('login_state_mismatch');

  const { token_endpoint } = await loadMetadata();
  const res = await fetch(token_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: CLIENT_ID,
      code,
      redirect_uri: redirectUri(),
      code_verifier: saved.verifier,
    }).toString(),
  });
  if (!res.ok) throw new Error('login_token_exchange_failed');
  const data = (await res.json()) as { access_token: string; id_token: string; expires_in: number };
  return {
    accessToken: data.access_token,
    idToken: data.id_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

export async function logout(): Promise<void> {
  const home = `${window.location.origin}/`;
  const { end_session_endpoint } = await loadMetadata();
  if (!end_session_endpoint) {
    window.location.assign(home);
    return;
  }
  const url = new URL(end_session_endpoint);
  url.searchParams.set('client_id', CLIENT_ID);
  url.searchParams.set('post_logout_redirect_uri', home);
  window.location.assign(url.toString());
}

export function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const part = jwt.split('.')[1];
  if (!part) return {};
  const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  try {
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
  } catch {
    return {};
  }
}
