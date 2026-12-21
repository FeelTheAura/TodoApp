const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');

const router = require('../routes');
const TodoModel = require('../database/models/todo.model');
const UserModel = require('../database/models/user.model');

const ALICE = 'alice@test.ch';
const BOB = 'bob@test.ch';
const PASSWORD = 'Password123';
const UNKNOWN_ID = '000000000000000000000000';
const INVALID_ID = 'abc';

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

describe('Plan 5 – Gestion des Todo (API)', () => {
  let alice;
  let bob;
  let todo; // tâche non terminée d'Alice

  beforeEach(async () => {
    alice = await createUser(ALICE);
    bob = await createUser(BOB);
    todo = await createTodo(alice.id, 'Tâche A1');
  });

  test('GT-U01 : modifier une tâche sans jeton → 401', async () => {
    const res = await request(app).patch(`/api/todo/${todo._id}`).send({ completed: true });

    expect(res.status).toBe(401);
    const after = await TodoModel.findById(todo._id);
    expect(after.completed).toBe(false);
  });

  // L'application supprime une tâche avec POST /api/todo/:id (pas DELETE)
  test('GT-U02 : supprimer une tâche sans jeton → 401', async () => {
    const res = await request(app).post(`/api/todo/${todo._id}`);

    expect(res.status).toBe(401);
    expect(await TodoModel.findById(todo._id)).not.toBeNull();
  });

  test('GT-U03 : B modifie une tâche de A → 403', async () => {
    const res = await request(app)
      .patch(`/api/todo/${todo._id}`)
      .set('Cookie', bob.cookie)
      .send({ completed: true });

    expect(res.status).toBe(403);
    const after = await TodoModel.findById(todo._id);
    expect(after.completed).toBe(false);
  });

  test('GT-U04 : B supprime une tâche de A → 403', async () => {
    const res = await request(app).post(`/api/todo/${todo._id}`).set('Cookie', bob.cookie);

    expect(res.status).toBe(403);
    expect(await TodoModel.findById(todo._id)).not.toBeNull();
  });

  // Le plan ne fixe pas de code HTTP ici : on vérifie seulement l'état en base
  test('GT-U05 : PATCH avec user_id ou text → seul completed est modifiable', async () => {
    const patch = (body) =>
      request(app).patch(`/api/todo/${todo._id}`).set('Cookie', alice.cookie).send(body);

    await patch({ completed: true });
    await patch({ text: 'Texte modifié' });
    await patch({ user_id: bob.id });

    const after = await TodoModel.findById(todo._id);
    expect(after.completed).toBe(true);
    expect(after.text).toBe('Tâche A1');
    expect(after.user_id.toString()).toBe(alice.id.toString());
  });

  test('GT-U06 : GET /api/todo avec le jeton de A → seulement les tâches de A', async () => {
    await createTodo(alice.id, 'Tâche A2');
    await createTodo(alice.id, 'Tâche A3', true);
    await createTodo(bob.id, 'Tâche B1');

    const res = await request(app).get('/api/todo').set('Cookie', alice.cookie);

    expect(res.status).toBe(200);
    expect(res.body.map((t) => t.text).sort()).toEqual(['Tâche A1', 'Tâche A2', 'Tâche A3']);
  });

  // GT-U07 en deux tests : sinon le timeout du premier cas masquerait le second
  test('GT-U07 : id invalide → 400', async () => {
    const res = await request(app)
      .patch(`/api/todo/${INVALID_ID}`)
      .timeout(1000) // ferme la requête si la route ne répond pas, sinon Jest reste bloqué
      .set('Cookie', alice.cookie)
      .send({ completed: true });

    expect(res.status).toBe(400);
  });

  test('GT-U07 : id inexistant → 404', async () => {
    const res = await request(app)
      .patch(`/api/todo/${UNKNOWN_ID}`)
      .set('Cookie', alice.cookie)
      .send({ completed: true });

    expect(res.status).toBe(404);
  });
});
