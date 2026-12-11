import request from 'supertest';
import app from './server';

const BANNER_TEXT = 'Your draft report has expired';

describe('GET /', () => {
    it('responds with status 200', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toEqual(200);
    });
});

describe('GET /report/start', () => {
    it('shows no expired banner by default', async () => {
        const res = await request(app).get('/report/start');

        expect(res.statusCode).toEqual(200);
        expect(res.text).not.toContain(BANNER_TEXT);
    });

    it('shows the expired banner when expired=1', async () => {
        const res = await request(app).get('/report/start?expired=1');

        expect(res.statusCode).toEqual(200);
        expect(res.text).toContain(BANNER_TEXT);
    });

    it('does not show the banner for any other expired value', async () => {
        const res = await request(app).get('/report/start?expired=yes');

        expect(res.statusCode).toEqual(200);
        expect(res.text).not.toContain(BANNER_TEXT);
    });
});
