import { sign } from 'cookie-signature';
import { isDraftExpired } from './draftExpiry';

const SECRET = 'test-secret';
beforeAll(() => { process.env.CSRFT_SESSION_SECRET = SECRET; });
const OLD_ID = 'old-session-id';
const NEW_ID = 'new-session-id';

// A cookie as the browser sends it: express-session signs ids as s:<id>.<sig>.
const signedCookie = (id) => `connect.sid=${encodeURIComponent(`s:${sign(id, SECRET)}`)}`;

// After a store miss express-session replaces req.sessionID with a new id,
// so the signed cookie id and req.sessionID differ.
const makeReq = (overrides = {}) => ({
    method: 'GET',
    path: '/report/location',
    headers: { cookie: signedCookie(OLD_ID) },
    sessionID: NEW_ID,
    session: { data: {} },
    ...overrides,
});

describe('isDraftExpired', () => {
    it('flags a returning visitor whose session expired and has no draft', () => {
        expect(isDraftExpired(makeReq())).toBe(true);
    });

    it('does not flag a visitor with no session cookie', () => {
        expect(isDraftExpired(makeReq({ headers: {} }))).toBe(false);
    });

    it('does not flag a visitor whose session was loaded from the store', () => {
        expect(isDraftExpired(makeReq({ sessionID: OLD_ID }))).toBe(false);
    });

    it('does not flag a visitor whose cookie signature is invalid', () => {
        const req = makeReq({ headers: { cookie: 'connect.sid=s%3Aold-session-id.forged' } });

        expect(isDraftExpired(req)).toBe(false);
    });

    it('does not flag an unsigned cookie', () => {
        const req = makeReq({ headers: { cookie: `connect.sid=${OLD_ID}` } });

        expect(isDraftExpired(req)).toBe(false);
    });

    it('does not flag a visitor who has a draft in progress', () => {
        const req = makeReq({ session: { data: { 'removed-property': 'yes' } } });

        expect(isDraftExpired(req)).toBe(false);
    });

    it.each([
        '/report/start',
        '/report/removed-property-check',
        '/report/confirmation',
    ])('does not flag the exempt page %s', (path) => {
        expect(isDraftExpired(makeReq({ path }))).toBe(false);
    });

    it.each([
        '/portal/dashboard',
        '/',
        '/auth/login',
    ])('does not flag a path outside /report: %s', (path) => {
        expect(isDraftExpired(makeReq({ path }))).toBe(false);
    });

    it('does not flag non-GET requests', () => {
        expect(isDraftExpired(makeReq({ method: 'POST' }))).toBe(false);
    });
});
