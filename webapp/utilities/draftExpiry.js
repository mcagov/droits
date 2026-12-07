const EXEMPT_PATHS = [
    '/report/start',
    '/report/removed-property-check',
    '/report/confirmation',
];

// A returning visitor whose session was not found in the store has a cookie
// but a new session. With session persistence limited to drafts, that means
// the draft expired.
export const isDraftExpired = (req) => {
    if (req.method !== 'GET') return false;
    if (!req.path.startsWith('/report/')) return false;
    if (EXEMPT_PATHS.includes(req.path)) return false;
    if (!req.headers.cookie || !req.headers.cookie.includes('connect.sid=')) return false;
    if (!req.session.isNew) return false;
    return !req.session.data || !req.session.data['removed-property'];
};
