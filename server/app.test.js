import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from './models/User.js';
import Item from './models/Item.js';
import Claim from './models/Claim.js';

let app;
let mongo;
let mongoose;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'findit-test-secret-at-least-32-characters-long';
  process.env.JWT_EXPIRES_IN = '1h';
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  mongoose = (await import('mongoose')).default;
  const { connectDatabase } = await import('./config/db.js');
  await connectDatabase(process.env.MONGODB_URI);
  app = (await import('./app.js')).default;
  await Promise.all([User.init(), Item.init(), Claim.init()]);
});

beforeEach(async () => Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({})]));
after(async () => { await mongoose?.disconnect(); await mongo?.stop(); });

async function account(name = 'FindIt User', email = 'person@example.com') {
  const response = await request(app).post('/api/auth/register').send({ name, email, password: 'findit-password-123' });
  assert.equal(response.status, 201, response.body.message);
  return response.body.data;
}

const itemData = (overrides = {}) => ({
  title: 'Blue canvas backpack', type: 'LOST', category: 'Bags',
  description: 'A blue canvas backpack with a small yellow keychain.',
  location: { city: 'Pune', area: 'North Campus' }, date: new Date().toISOString().slice(0, 10),
  additionalDetails: 'The inside pocket has a stitched patch.', ...overrides,
});

async function listing(token, overrides = {}) {
  return request(app).post('/api/items').set('Authorization', `Bearer ${token}`).send(itemData(overrides));
}

async function possibleMatch(id, token, values = {}) {
  return request(app).post(`/api/items/${id}/claims`).set('Authorization', `Bearer ${token}`).send({
    message: 'I believe this may be my backpack because of a detail inside.',
    additionalDetails: 'There is a red notebook in the front pocket.', ...values,
  });
}

test('auth registers, rejects duplicate email, logs in, and rejects invalid credentials', async () => {
  const created = await request(app).post('/api/auth/register').send({ name: 'Casey Rivera', email: 'CASEY@example.com', password: 'correct-horse-123' });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.user.email, 'casey@example.com');
  assert.equal('password' in created.body.data.user, false);
  assert.ok(created.body.data.token);

  const duplicate = await request(app).post('/api/auth/register').send({ name: 'Casey Rivera', email: 'casey@example.com', password: 'correct-horse-123' });
  assert.equal(duplicate.status, 409);
  const login = await request(app).post('/api/auth/login').send({ email: 'casey@example.com', password: 'correct-horse-123' });
  assert.equal(login.status, 200);
  const rejected = await request(app).post('/api/auth/login').send({ email: 'casey@example.com', password: 'wrong-password' });
  assert.equal(rejected.status, 401);
});

test('auth protects private routes and returns only the public user', async () => {
  assert.equal((await request(app).get('/api/items/my-listings')).status, 401);
  const session = await account();
  const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${session.token}`);
  assert.equal(response.status, 200);
  assert.equal(response.body.data.user.name, 'FindIt User');
  assert.equal('password' in response.body.data.user, false);
});

test('items create, read, search, filter, paginate, update with ownership, and delete', async () => {
  const owner = await account('Owner', 'owner@example.com');
  const other = await account('Other', 'other@example.com');
  const first = await listing(owner.token);
  const second = await listing(owner.token, { title: 'Silver travel mug', type: 'FOUND', category: 'Other', location: { city: 'Mumbai', area: 'Central Station' } });
  assert.equal(first.status, 201, first.body.message);
  assert.equal(second.status, 201, second.body.message);

  const details = await request(app).get(`/api/items/${first.body.data.item._id}`);
  assert.equal(details.status, 200);
  assert.equal(details.body.data.item.createdBy.name, 'Owner');
  assert.equal('email' in details.body.data.item.createdBy, false);

  const filtered = await request(app).get('/api/items').query({ type: 'LOST', category: 'Bags', city: 'pune', search: 'backpack', page: 1, limit: 1 });
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.data.items.length, 1);
  assert.equal(filtered.body.data.pagination.total, 1);
  const forbidden = await request(app).put(`/api/items/${first.body.data.item._id}`).set('Authorization', `Bearer ${other.token}`).send({ title: 'Changed by another user' });
  assert.equal(forbidden.status, 403);
  const updated = await request(app).put(`/api/items/${first.body.data.item._id}`).set('Authorization', `Bearer ${owner.token}`).send({ title: 'Blue backpack updated' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.item.title, 'Blue backpack updated');
  const deleted = await request(app).delete(`/api/items/${second.body.data.item._id}`).set('Authorization', `Bearer ${owner.token}`);
  assert.equal(deleted.status, 200);
  assert.equal((await request(app).get(`/api/items/${second.body.data.item._id}`)).status, 404);
});

test('item photos are stored locally, served, replaced, and removed with the listing', async () => {
  const owner = await account('Image owner', 'image-owner@example.com');
  const imageForm = (method, url, bytes, filename, contentType) => request(app)[method](url)
    .set('Authorization', `Bearer ${owner.token}`)
    .field('title', 'Blue canvas backpack')
    .field('type', 'LOST')
    .field('category', 'Bags')
    .field('description', 'A blue canvas backpack with a small yellow keychain.')
    .field('location', JSON.stringify({ city: 'Pune', area: 'North Campus' }))
    .field('date', new Date().toISOString().slice(0, 10))
    .attach('image', bytes, { filename, contentType });

  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const created = await imageForm('post', '/api/items', png, 'backpack.png', 'image/png');
  assert.equal(created.status, 201, created.body.message);
  const id = created.body.data.item._id;
  const firstFilename = created.body.data.item.imageFilename;
  const firstPath = new URL(created.body.data.item.imageUrl).pathname;
  assert.equal((await request(app).get(firstPath)).status, 200);

  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const replaced = await imageForm('put', `/api/items/${id}`, jpeg, 'replacement.jpg', 'image/jpeg');
  assert.equal(replaced.status, 200, replaced.body.message);
  assert.notEqual(replaced.body.data.item.imageFilename, firstFilename);
  assert.equal((await request(app).get(firstPath)).status, 404);

  const replacementPath = new URL(replaced.body.data.item.imageUrl).pathname;
  const cleared = await request(app).put(`/api/items/${id}`).set('Authorization', `Bearer ${owner.token}`).send({ removeImage: true });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.data.item.imageUrl, '');
  assert.equal((await request(app).get(replacementPath)).status, 404);

  const deleted = await request(app).delete(`/api/items/${id}`).set('Authorization', `Bearer ${owner.token}`);
  assert.equal(deleted.status, 200);
});

test('items reject future dates and owners can resolve listings', async () => {
  const owner = await account('Owner', 'owner@example.com');
  assert.equal((await listing(owner.token, { date: '2999-01-01' })).status, 400);
  const created = await listing(owner.token);
  const resolved = await request(app).patch(`/api/items/${created.body.data.item._id}/resolve`).set('Authorization', `Bearer ${owner.token}`);
  assert.equal(resolved.status, 200);
  assert.equal(resolved.body.data.item.status, 'RESOLVED');
  assert.equal(resolved.body.data.item.createdBy.name, 'Owner');
});

test('claims reject own and duplicate submissions and are visible only to the listing owner', async () => {
  const owner = await account('Owner', 'owner@example.com');
  const claimant = await account('Claimant', 'claimant@example.com');
  const created = await listing(owner.token);
  const id = created.body.data.item._id;
  assert.equal((await possibleMatch(id, owner.token)).status, 403);
  const submitted = await possibleMatch(id, claimant.token);
  assert.equal(submitted.status, 201, submitted.body.message);
  assert.equal(submitted.body.data.claim.status, 'PENDING');
  assert.equal((await possibleMatch(id, claimant.token)).status, 409);

  const privateToClaimant = await request(app).get('/api/claims/received').set('Authorization', `Bearer ${claimant.token}`);
  assert.equal(privateToClaimant.status, 200, privateToClaimant.body.message);
  assert.deepEqual(privateToClaimant.body.data.claims, []);
  const ownerView = await request(app).get('/api/claims/received').set('Authorization', `Bearer ${owner.token}`);
  assert.equal(ownerView.status, 200, ownerView.body.message);
  assert.equal(ownerView.body.data.claims.length, 1);
  assert.equal(ownerView.body.data.claims[0].claimant.name, 'Claimant');
  assert.equal('email' in ownerView.body.data.claims[0].claimant, false);

  assert.equal((await request(app).get(`/api/items/${id}/claims`).set('Authorization', `Bearer ${claimant.token}`)).status, 403);
  const itemClaims = await request(app).get(`/api/items/${id}/claims`).set('Authorization', `Bearer ${owner.token}`);
  assert.equal(itemClaims.status, 200);
  assert.equal(itemClaims.body.data.claims.length, 1);
  assert.equal(itemClaims.body.data.claims[0].claimant.name, 'Claimant');
});

test('only one claim can be accepted and claimants can see their status', async () => {
  const owner = await account('Owner', 'owner@example.com');
  const firstPerson = await account('First claimant', 'first@example.com');
  const secondPerson = await account('Second claimant', 'second@example.com');
  const created = await listing(owner.token);
  const first = await possibleMatch(created.body.data.item._id, firstPerson.token);
  const second = await possibleMatch(created.body.data.item._id, secondPerson.token);
  const accept = (claimId) => request(app).patch(`/api/claims/${claimId}`).set('Authorization', `Bearer ${owner.token}`).send({ status: 'ACCEPTED' });
  assert.equal((await accept(first.body.data.claim._id)).status, 200);
  assert.equal((await accept(second.body.data.claim._id)).status, 409);
  const sent = await request(app).get('/api/claims/sent').set('Authorization', `Bearer ${firstPerson.token}`);
  assert.equal(sent.body.data.claims[0].status, 'ACCEPTED');
});

test('owners can decline claims; resolving declines pending claims and blocks new claims', async () => {
  const owner = await account('Owner', 'owner@example.com');
  const claimant = await account('Claimant', 'claimant@example.com');
  const another = await account('Another', 'another@example.com');
  const created = await listing(owner.token);
  const itemId = created.body.data.item._id;
  const first = await possibleMatch(itemId, claimant.token);
  const decline = await request(app).patch(`/api/claims/${first.body.data.claim._id}`).set('Authorization', `Bearer ${owner.token}`).send({ status: 'DECLINED' });
  assert.equal(decline.status, 200);
  assert.equal(decline.body.data.claim.status, 'DECLINED');

  const pending = await possibleMatch(itemId, another.token);
  assert.equal(pending.status, 201);
  assert.equal((await request(app).patch(`/api/items/${itemId}/resolve`).set('Authorization', `Bearer ${owner.token}`)).status, 200);
  assert.equal((await possibleMatch(itemId, claimant.token)).status, 409);
  const ownerClaims = await request(app).get('/api/claims/received').set('Authorization', `Bearer ${owner.token}`);
  assert.equal(ownerClaims.status, 200, ownerClaims.body.message);
  assert.equal(ownerClaims.body.data.claims.find((claim) => claim._id === pending.body.data.claim._id).status, 'DECLINED');
});
