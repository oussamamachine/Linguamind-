process.env.SKIP_DB = '1';
process.env.SKIP_LISTEN = '1';

const request = require('supertest');
const { app } = require('../server');

describe('API smoke tests', () => {
  it('GET /api/health returns OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'OK');
  });

  it('GET /api/auth/me requires auth', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/vocab/words requires auth', async () => {
    const res = await request(app).get('/api/vocab/words');
    expect(res.status).toBe(401);
  });
});
