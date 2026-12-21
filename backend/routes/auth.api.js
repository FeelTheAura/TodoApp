const router = require('express').Router();
const bcrypt = require('bcrypt');
const jsonwebtoken = require('jsonwebtoken');

const UserModel = require('../database/models/user.model');
const { key } = require('../env/keys');
const requireAuth = require('./auth.middleware');

// Même message dans les deux cas, pour ne pas révéler si un compte existe
const LOGIN_ERROR = 'Email ou mot de passe incorrect';

const cleanUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { _id, password, __v, tokenVersion, ...cleanedUser } = user.toObject();
  return cleanedUser;
};

// login user
router.post('/', async (req, res) => {
  const body = req.body;
  const user = await UserModel.findOne({ email: body.email }).select('+tokenVersion').exec();
  if (user) {
    if (bcrypt.compareSync(body.password, user.password)) {
      const token = jsonwebtoken.sign({ ver: user.tokenVersion }, key, {
        subject: user._id.toString(),
        expiresIn: 60 * 60 * 24 * 30 * 6,
        algorithm: 'RS256',
      });
      res.cookie('token', token);
      res.json(cleanUser(user));
    } else {
      console.error('LOGIN: Mauvais email ou mot de passe!');
      res.status(400).json(LOGIN_ERROR);
    }
  } else {
    console.error('LOGIN: Utilisateur non trouvé');
    res.status(400).json(LOGIN_ERROR);
  }
});

// logout user: invalidates every token issued before
router.post('/logout', requireAuth, async (req, res) => {
  await UserModel.updateOne({ _id: req.userId }, { $inc: { tokenVersion: 1 } });
  res.clearCookie('token');
  res.json(null);
});

module.exports = router;
