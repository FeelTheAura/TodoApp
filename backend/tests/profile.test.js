const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');

const router = require('../routes');
const TodoModel = require('../database/models/todo.model');
const UserModel = require('../database/models/user.model');

const ALICE = 'alice@test.ch';
const BOB = 'bob@test.ch';
const PASSWORD = 'Password123';

// Mini-app : index.js démarre le serveur et sa propre base, on ne l'importe donc pas
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(router);

// Crée un utilisateur, le connecte, et renvoie son id et son cookie
const createUser = async (email) => {
  await request(app).post('/api/user/add').send({ name: email, email, password: PASSWORD }).expect(200);
  const login = await request(app).post('/api/auth').send({ email, password: PASSWORD }).expect(200);
  const user = await UserModel.findOne({ email });
  return { id: user._id, cookie: login.headers['set-cookie'] };
};

// Crée une tâche directement en base
const createTodo = (userId, text, completed = false) =>
  TodoModel.create({ text, completed, user_id: userId });

describe('Plan 3 – Gestion du profil (API)', () => {
  let alice;

  // .timeout(1000) ferme la requête si la route ne répond pas, sinon Jest reste bloqué
  const editProfile = (body) =>
    request(app).patch('/api/user/edit').timeout(1000).set('Cookie', alice.cookie).send(body);

  beforeEach(async () => {
    alice = await createUser(ALICE);
  });

  test('PR-U01 : modifier nom, adresse, NPA et lieu → 200, valeurs en base', async () => {
    const res = await editProfile({
      name: 'Alice Martin',
      address: 'Rue du Test 1',
      zip: '1028',
      location: 'Saint-Prex'
    });

    expect(res.status).toBe(200);
    const after = await UserModel.findById(alice.id);
    expect(after.name).toBe('Alice Martin');
    expect(after.address).toBe('Rue du Test 1');
    expect(String(after.zip)).toBe('1028');
    expect(after.location).toBe('Saint-Prex');
  });

  test.each(['abc', '10a0'])('PR-U02 : NPA invalide "%s" → 400, non enregistré', async (zip) => {
    const res = await editProfile({ zip });

    expect(res.status).toBe(400);
    const after = await UserModel.findById(alice.id);
    expect(after.zip).toBeUndefined();
  });

  test('PR-U03 : lieu invalide "Préverenges2" → 400, non enregistré', async () => {
    const res = await editProfile({ location: 'Préverenges2' });

    expect(res.status).toBe(400);
    const after = await UserModel.findById(alice.id);
    expect(after.location).toBeUndefined();
  });

  // Un test par champ : MongoDB refuse tout le PATCH si _id change,
  // ce qui cacherait que email et password sont modifiables
  test.each([
    ['email', 'pirate@test.ch'],
    ['password', 'Pirate1234'],
    ['_id', '000000000000000000000000']
  ])('PR-U04 : envoyer %s dans le PATCH → inchangé en base', async (field, value) => {
    const before = await UserModel.findById(alice.id).lean();

    await editProfile({ [field]: value });

    const users = await UserModel.find().lean();
    expect(users).toHaveLength(1);
    expect(String(users[0][field])).toBe(String(before[field]));
  });

  test('PR-U05 : GET sans jeton → 401', async () => {
    const res = await request(app).get('/api/user').timeout(1000);

    expect(res.status).toBe(401);
  });

  test('PR-U05 : PATCH sans jeton → 401', async () => {
    const res = await request(app)
      .patch('/api/user/edit')
      .timeout(1000)
      .send({ name: 'Alice Martin' });

    expect(res.status).toBe(401);
  });

  test('PR-U05 : DELETE sans jeton → 401', async () => {
    const res = await request(app).delete('/api/user/delete').timeout(1000);

    expect(res.status).toBe(401);
  });

  test('PR-U06 : supprimer le compte de A → compte et tâches de A supprimés, tâches de B intactes', async () => {
    const bob = await createUser(BOB);
    await createTodo(alice.id, 'Tâche A1');
    await createTodo(alice.id, 'Tâche A2');
    await createTodo(alice.id, 'Tâche A3', true);
    await createTodo(bob.id, 'Tâche B1');

    const res = await request(app)
      .delete('/api/user/delete')
      .timeout(1000)
      .set('Cookie', alice.cookie);

    expect(res.status).toBe(200);
    expect(await UserModel.findById(alice.id)).toBeNull();
    expect(await UserModel.findById(bob.id)).not.toBeNull();
    expect(await TodoModel.countDocuments({ user_id: bob.id })).toBe(1);
    expect(await TodoModel.countDocuments({ user_id: alice.id })).toBe(0);
  });
});
