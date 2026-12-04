import {sessionData} from "./sessionData";

describe('sessionData', () => {
    it('calls next()', () => {
        const req = {
            session: { data: {} },
            path: ''
        };
        const res = { locals: { data: {} } };
        const next = jest.fn();

        sessionData(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    it('does not initialize session.data when it does not exist', () => {
        const req = {
            session: {},
            path: ''
        };
        const res = { locals: { data: {} } };
        const next = jest.fn();

        sessionData(req, res, next);

        expect(req.session.data).toBeUndefined();
        expect(next).toHaveBeenCalled();
    });

    it('merges report defaults into an existing session on a report path', () => {
        const req = {
            session: { data: { 'removed-property': 'yes' } },
            path: '/report/location'
        };
        const res = { locals: { data: {} } };
        const next = jest.fn();

        sessionData(req, res, next);

        expect(req.session.data['removed-property']).toBe('yes');
        expect(req.session.data['report-date']).toBeDefined();
    });
});
