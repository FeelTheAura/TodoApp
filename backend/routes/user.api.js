const router = require("express").Router();
const { ObjectId } = require('mongoose').Types;
const bcrypt = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");

const UserModel = require("../database/models/user.model");
const { keyPub } = require("../env/keys");
const TodoModel = require("../database/models/todo.model");

const cleanUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...cleanedUser } = user.toObject();
  return cleanedUser;
};

// Vérifie le jeton : absent, invalide ou expiré → 401, sinon l'id est disponible dans req.userId
const requireAuth = (req, res, next) => {
  try {
    const { sub } = jsonwebtoken.verify(req.cookies?.token, keyPub);
    if (!ObjectId.isValid(sub)) {
      throw new Error("identifiant invalide dans le jeton");
    }
    req.userId = new ObjectId(sub);
  } catch (err) {
    console.error("AUTH: ", err.message);
    return res.status(401).json("Vous devez être connecté");
  }
  next();
};

// create a new user
router.post("/add", async (req, res) => {
  const body = req.body;
  const user = new UserModel({
    name: body.name,
    email: body.email,
    password: await bcrypt.hash(body.password, 8),
  });
  try {
    await user.save();
    res.json(cleanUser(user));
  } catch (err) {
    console.error("CREATE USER: ", err);
    let errorMsg = "Erreur lors de l'inscription!";
    if(err && err.errorResponse.code === 11000) {
      errorMsg = "Un compte avec cet email existe déjà";
    }
    res.status(400).json(errorMsg);
  }
});

// delete current user
router.delete("/delete", requireAuth, async (req, res) => {
  const query = { _id: req.userId };
  try {
    await TodoModel.deleteMany({ user_id: req.userId });
    await UserModel.findOneAndDelete(query);
    res.clearCookie('token');
    res.status(200).json(null);
  } catch (err) {
    console.error("DELETE USER: ", err);
    res.status(400).json("Erreur lors de la suppression de l'utilisateur");
  }
});

// update the current user
router.patch("/edit", requireAuth, async (req, res) => {
  const body = req.body;
  // String() : un nombre serait converti en texte par Mongoose
  if (/\d/.test(String(body.location ?? ""))) {
    return res.status(400).json("Le lieu ne doit pas contenir de chiffres");
  }
  const query = { _id: req.userId };
  // Seuls ces champs sont modifiables : tout autre champ envoyé (email, password...) est ignoré
  const fields = {};
  for (const field of ["name", "address", "zip", "location"]) {
    if (body[field] !== undefined) {
      fields[field] = body[field];
    }
  }
  const updates = {
    $set: fields
  };
  try {
    let result = await UserModel.findOneAndUpdate(
      query, 
      updates, 
      { 
        select: { "_id": 0, "password": 0, '__v': 0 },
        new: true 
      }
    );
    res.status(200).json(result);
  } catch (err) {
    console.error("UPDATE USER: ", err);
    res.status(400).json(null);
  }
});

// get the current user
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await UserModel.findById(req.userId)
      .select("-_id -password -__v")
      .exec();
    if (user) {
      res.status(200).json(user);
    } else {
      res.status(404).json(null);
    }
  } catch (err) {
    console.error("GET USER: ", err);
    res.status(400).json(null);
  }
});

// login user
router.post("/login", async (req, res) => {
  // Pour tester le Test coverage vizualizer
  return res.json({ message: "test" });
});

module.exports = router;
