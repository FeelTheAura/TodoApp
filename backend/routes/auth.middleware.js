const jsonwebtoken = require('jsonwebtoken');

const UserModel = require('../database/models/user.model');
const { keyPub } = require('../env/keys');

module.exports = async (req, res, next) => {
  try {
    const { sub, ver = 0 } = jsonwebtoken.verify(req.cookies?.token, keyPub);
    const user = await UserModel.findById(sub).select('+tokenVersion').exec();
    if (!user || user.tokenVersion !== ver) {
      return res.status(401).json('Non authentifié');
    }
    req.userId = user._id;
    next();
  } catch {
    res.status(401).json('Non authentifié');
  }
};
