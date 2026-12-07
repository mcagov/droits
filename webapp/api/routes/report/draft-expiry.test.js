import request from 'supertest';
import app from '../../../server';

const startDraft = async (agent) => {
  await agent.post('/report/removed-property-check-answer').send({ 'removed-property': 'yes' });
};

describe('draft expiry: redirect on resume', () => {
  it('does not redirect a first-time visitor', async () => {
    const agent = request.agent(app);

    const res = await agent.get('/report/location');

    expect(res.status).not.toBe(302);
  });

  it('does not redirect while a draft is in progress', async () => {
    const agent = request.agent(app);
    await startDraft(agent);

    const res = await agent.get('/report/location');

    expect(res.status).not.toBe(302);
  });
});

describe('draft expiry: route coverage', () => {
  // Every report route that reads req.session.data. A draftless request must
  // be redirected, not reach code that assumes session data exists.
  const ROUTES_THAT_READ_SESSION = [
    ['get', '/report/depth'],
    ['post', '/report/depth-answer'],
    ['post', '/report/find-date-answer'],
    ['post', '/report/known-wreck-answer'],
    ['post', '/report/location-answer'],
    ['post', '/report/personal-answer'],
    ['get', '/report/property-form/i0'],
    ['get', '/report/property-summary'],
    ['get', '/report/property-delete/i0'],
    ['post', '/report/salvage-award-answer'],
    ['post', '/report/salvaged-from'],
    ['post', '/report/vessel-description-answer'],
    ['post', '/report/vessel-information-answer'],
  ];

  it.each(ROUTES_THAT_READ_SESSION)(
    '%s %s with no draft does not crash',
    async (method, path) => {
      const agent = request.agent(app);

      const res = await agent[method](path).type('form').send({});

      expect(res.status).toBeLessThan(500);
    },
  );

  it.each([
    '/report/start',
    '/report/removed-property-check',
  ])('lets the exempt page %s through without a draft', async (path) => {
    const agent = request.agent(app);

    const res = await agent.get(path);

    expect(res.status).toBe(200);
  });
});
