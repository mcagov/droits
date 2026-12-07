import { isDraftExpired } from './draftExpiry';

const makeReq = (overrides = {}) => ({
    method: 'GET',
    path: '/report/location',
    headers: { cookie: 'connect.sid=s%3Aabc.def' },
    session: { isNew: true, data: {} },
    ...overrides,
});

describe('isDraftExpired', () => {
    it('does not flag a visitor with no session cookie', () => {
        expect(isDraftExpired(makeReq({ headers: {} }))).toBe(false);
    });

    it('flags a returning visitor whose session is new and has no draft', () => {
        expect(isDraftExpired(makeReq())).toBe(true);
    });

    it('does not flag a visitor whose session was loaded from the store', () => {
        expect(isDraftExpired(makeReq({ session: { isNew: false, data: {} } }))).toBe(false);
    });

    it('does not flag a visitor who has a draft in progress', () => {
        const req = makeReq({ session: { isNew: true, data: { 'removed-property': 'yes' } } });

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
