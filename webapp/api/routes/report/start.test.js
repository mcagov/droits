import request from 'supertest';
import app from '../../../server';

describe('GET /report/start', () => {
  it('renders without banner when no expired param', async () => {
    const agent = request.agent(app);
    const res = await agent.get('/report/start');
    expect(res.status).toBe(200);
    expect(res.text).not.toContain('Your draft report has expired');
  });

  it('renders with banner when expired=1', async () => {
    const agent = request.agent(app);
    const res = await agent.get('/report/start?expired=1');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Your draft report has expired');
  });
});

describe('Draft expiry middleware', () => {
  it('redirects GET to /report/start?expired=1 when session has no draft', async () => {
    const agent = request.agent(app);
    const res = await agent.get('/report/location');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/report/start?expired=1');
  });

  it('redirects POST to /report/start?expired=1 when session has no draft', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/report/find-date-answer').type('form').send({});
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/report/start?expired=1');
  });

  it('does not redirect when session has removed-property', async () => {
    const agent = request.agent(app);
    await agent.post('/report/removed-property-check-answer').send({ 'removed-property': 'yes' });
    const res = await agent.get('/report/location');
    expect(res.status).not.toBe(302);
  });

  it('does not redirect from /report/start', async () => {
    const agent = request.agent(app);
    const res = await agent.get('/report/start');
    expect(res.status).toBe(200);
  });

  it('does not redirect from /report/removed-property-check', async () => {
    const agent = request.agent(app);
    const res = await agent.get('/report/removed-property-check');
    expect(res.status).not.toBe(302);
  });
});
