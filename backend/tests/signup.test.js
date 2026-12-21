const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');
const bcrypt = require('bcrypt');

const router = require('../routes');
const UserModel = require('../database/models/user.model');

const NEW_EMAIL = 'nouveau@test.ch';
const ALICE = 'alice@test.ch';
const PASSWORD = 'Password123';

// Mini-app : index.js démarre le serveur et sa propre base, on ne l'importe donc pas
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(router);

const signup = (email) =>
  request(app)
    .post('/api/user/add')
    .timeout(1000) // ferme la requête si la route ne répond pas, sinon Jest reste bloqué
    .send({ name: 'Test', email, password: PASSWORD });

describe('Plan 1 – Création du profil (API)', () => {
  // Attend que l'index unique sur l'email soit créé (nécessaire pour SU-U02)
  beforeAll(async () => {
    await UserModel.init();
  });

  test('SU-U01 : créer un compte valide → 200, sans mot de passe dans la réponse', async () => {
    const res = await signup(NEW_EMAIL);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(NEW_EMAIL);
    expect(res.body).not.toHaveProperty('password');
    expect(res.text).not.toContain(PASSWORD);
  });

  test('SU-U02 : email déjà utilisé → 400', async () => {
    await signup(ALICE).expect(200);

    const res = await signup(ALICE);

    expect(res.status).toBe(400);
    expect(await UserModel.countDocuments({ email: ALICE })).toBe(1);
    expect(res.body).toBe('Un compte avec cet email existe déjà');
  });

  test('SU-U03 : le mot de passe est haché en base', async () => {
    await signup(NEW_EMAIL).expect(200);

    const user = await UserModel.findOne({ email: NEW_EMAIL });
    expect(user.password).not.toBe(PASSWORD);
    expect(await bcrypt.compare(PASSWORD, user.password)).toBe(true);
  });
});
