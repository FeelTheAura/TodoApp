const router = require("express").Router();
const { ObjectId } = require('mongoose').Types;

const TodoModel = require("../database/models/todo.model");
const requireAuth = require("./auth.middleware");

router.use(requireAuth);

// create a new todo
router.post("/add", async (req, res) => {
  const body = req.body;
  const todo = new TodoModel({
    text: body.text,
    completed: false,
    user_id: req.userId
  });
  try {
    await todo.save();
    res.status(200).json(null);
  } catch (err) {
    console.error("CREATE TODO: ", err);
    res.status(400).json("Erreur lors de la création du todo");
  }
});

// update todo
router.patch("/:id", async (req, res) => {
  if(ObjectId.isValid(req.params.id)) {
    const query = { _id: new ObjectId(req.params.id) };
    const updates = {
      $set: { completed: req.body.completed }
    };
    try {
      const todo = await TodoModel.findOne(query);
      if (todo && !todo.user_id.equals(req.userId)) {
        return res.status(403).json(null);
      }
      let result = await TodoModel.updateOne(query, updates);
      console.log(result);
      if (result.matchedCount === 0) {
        return res.status(404).json("Tâche introuvable");
      }
      res.status(200).json(result);
    } catch (err) {
      console.error("UPDATE TODO: ", err);
      res.status(400).json(null);
    }
  } else {
    res.status(400).json("Identifiant invalide");
  }
});

// delete todo
router.post("/:id", async (req, res) => {
  if(ObjectId.isValid(req.params.id)) {
    const query = { _id: new ObjectId(req.params.id) };
    try {
      const todo = await TodoModel.findOne(query);
      if (todo && !todo.user_id.equals(req.userId)) {
        return res.status(403).json(null);
      }
      await TodoModel.findOneAndDelete(query);
      res.status(200).json(null);
    } catch (err) {
      console.error("DELETE TODO: ", err);
      res.status(400).json(null);
    }
  } else {
    res.status(400).json("Identifiant invalide");
  }
});

// get all todos of user
router.get("/", async (req, res) => {
  const query = { user_id: req.userId };
  try {
    const todos = await TodoModel.find(query).select("-__v").exec();
    if (todos) {
      res.status(200).json(todos);
    } else {
      res.status(404).json(null);
    }
  } catch (err) {
    console.error("GET TODOS: ", err);
    res.status(400).json(null);
  }
});

module.exports = router;
