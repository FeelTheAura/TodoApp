const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');

const router = require('../routes');
const TodoModel = require('../database/models/todo.model');
const UserModel = require('../database/models/user.model');

const ALICE = 'alice@test.ch';
const BOB = 'bob@test.ch';
const PASSWORD = 'Password123';
const TEXT = 'Acheter du pain';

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

describe("Plan 4 – Ajout d'un Todo (API)", () => {
  let alice;

  beforeEach(async () => {
    alice = await createUser(ALICE);
  });

  test('AJ-U01 : ajouter une tâche avec un jeton valide → 200', async () => {
    const res = await request(app)
      .post('/api/todo/add')
      .set('Cookie', alice.cookie)
      .send({ text: TEXT });

    expect(res.status).toBe(200);
    const todos = await TodoModel.find();
    expect(todos).toHaveLength(1);
    expect(todos[0].text).toBe(TEXT);
    expect(todos[0].completed).toBe(false);
    expect(todos[0].user_id.toString()).toBe(alice.id.toString());
  });

  test('AJ-U02 : ajouter une tâche sans jeton → 401', async () => {
    const res = await request(app)
      .post('/api/todo/add')
      .timeout(1000) // ferme la requête si la route ne répond pas, sinon Jest reste bloqué
      .send({ text: TEXT });

    expect(res.status).toBe(401);
    expect(await TodoModel.countDocuments()).toBe(0);
  });

  test('AJ-U03 : ajouter une tâche avec un texte vide → 400', async () => {
    const res = await request(app)
      .post('/api/todo/add')
      .set('Cookie', alice.cookie)
      .send({ text: '' });

    expect(res.status).toBe(400);
    expect(await TodoModel.countDocuments()).toBe(0);
  });

  test("AJ-U04 : envoyer le user_id d'un autre utilisateur → ignoré", async () => {
    const bob = await createUser(BOB);

    await request(app)
      .post('/api/todo/add')
      .set('Cookie', alice.cookie)
      .send({ text: TEXT, user_id: bob.id });

    const todos = await TodoModel.find();
    expect(todos).toHaveLength(1);
    expect(todos[0].user_id.toString()).toBe(alice.id.toString());
  });
});
