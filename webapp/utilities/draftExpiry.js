import { unsign } from 'cookie-signature';

const EXEMPT_PATHS = [
    '/report/start',
    '/report/removed-property-check',
    '/report/confirmation',
];

const readSignedSessionId = (cookieHeader, secret) => {
    const match = /(?:^|;\s*)connect\.sid=([^;]+)/.exec(cookieHeader || '');
    if (!match) return null;
    const raw = decodeURIComponent(match[1]);
    if (!raw.startsWith('s:')) return null;
    return unsign(raw.slice(2), secret) || null;
};

// express-session replaces req.sessionID with a new id when the stored session
// is missing. A valid signed cookie whose id no longer matches means the
// session expired. Invalid or unsigned cookies are not evidence of a session.
export const isDraftExpired = (req) => {
    if (req.method !== 'GET') return false;
    if (!req.path.startsWith('/report/')) return false;
    if (EXEMPT_PATHS.includes(req.path)) return false;

    const previousId = readSignedSessionId(req.headers.cookie, process.env.CSRFT_SESSION_SECRET);
    if (!previousId || previousId === req.sessionID) return false;

    return !req.session.data || !req.session.data['removed-property'];
};
