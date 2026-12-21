const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');

const router = require('../routes');
const TodoModel = require('../database/models/todo.model');
const UserModel = require('../database/models/user.model');

const ALICE = 'alice@test.ch';
const UNKNOWN_EMAIL = 'inconnu@test.ch';
const PASSWORD = 'Password123';
const WRONG_PASSWORD = 'Faux1234';
const TODO_TEXT = 'Tâche A1';

// Mini-app : index.js démarre le serveur et sa propre base, on ne l'importe donc pas
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(router);

// client : request(app), ou un agent Supertest qui garde les cookies comme un navigateur
const login = (client, email, password) =>
  client.post('/api/auth').timeout(1000).send({ email, password });

describe('Plan 2 – Authentification (API)', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/user/add')
      .send({ name: 'Alice', email: ALICE, password: PASSWORD })
      .expect(200);
  });

  test('AUTH-U01 : bon email et bon mot de passe → 200, cookie token, pas de mot de passe', async () => {
    const res = await login(request(app), ALICE, PASSWORD);

    expect(res.status).toBe(200);
    expect(res.headers['set-cookie']).toEqual([expect.stringMatching(/^token=[^;]+/)]);
    expect(res.body.email).toBe(ALICE);
    expect(res.body).not.toHaveProperty('password');
    expect(res.text).not.toContain(PASSWORD);
  });

  test('AUTH-U02 : mauvais mot de passe ou email inconnu → 400, même message', async () => {
    const wrongPassword = await login(request(app), ALICE, WRONG_PASSWORD);
    const unknownEmail = await login(request(app), UNKNOWN_EMAIL, PASSWORD);

    expect(wrongPassword.status).toBe(400);
    expect(unknownEmail.status).toBe(400);
    expect(unknownEmail.body).toBe(wrongPassword.body);
  });

  // La déconnexion n'appelle aucune route serveur : logout() (auth.service.ts) efface seulement
  // le cookie dans le navigateur avec document.cookie = 'token=; Max-Age=0'.
  // Le serveur n'est pas prévenu : un jeton copié avant la déconnexion reste donc valable.
  // Un test par action : sinon le premier échec masquerait les suivants.
  describe('AUTH-U03 : jeton réutilisé après la déconnexion', () => {
    let oldCookie;
    let todo;

    beforeEach(async () => {
      const browser = request.agent(app);
      const res = await login(browser, ALICE, PASSWORD).expect(200);
      oldCookie = res.headers['set-cookie'];

      const user = await UserModel.findOne({ email: ALICE });
      todo = await TodoModel.create({ text: TODO_TEXT, completed: false, user_id: user._id });

      // Déconnexion : même effet que logout() côté frontend
      // (Expires au lieu de Max-Age, que le gestionnaire de cookies de Supertest ignore)
      browser.jar.setCookie(`token=; Expires=${new Date(0).toUTCString()}`, '127.0.0.1', '/');
      expect(browser.jar.getCookies({ domain: '127.0.0.1', path: '/' })).toHaveLength(0);
    });

    test('AUTH-U03 : lire les tâches → 401', async () => {
      const res = await request(app).get('/api/todo').timeout(1000).set('Cookie', oldCookie);

      expect(res.status).toBe(401);
      expect(res.text).not.toContain(TODO_TEXT);
    });

    test('AUTH-U03 : modifier une tâche → 401', async () => {
      const res = await request(app)
        .patch(`/api/todo/${todo._id}`)
        .timeout(1000)
        .set('Cookie', oldCookie)
        .send({ completed: true });

      expect(res.status).toBe(401);
      const after = await TodoModel.findById(todo._id);
      expect(after.completed).toBe(false);
    });

    test('AUTH-U03 : supprimer une tâche → 401', async () => {
      const res = await request(app)
        .post(`/api/todo/${todo._id}`)
        .timeout(1000)
        .set('Cookie', oldCookie);

      expect(res.status).toBe(401);
      expect(await TodoModel.findById(todo._id)).not.toBeNull();
    });
  });
});
