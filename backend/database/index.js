const mongoose = require("mongoose");

if (process.env.DB_URL && process.env.NODE_ENV === "production") {
  mongoose
    .connect(
      process.env.DB_URL,
    )
    .then(() => {
      console.log("Connected [DB PROD] !");
    })
    .catch((e) => console.log(e));
} else {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  MongoMemoryServer.create().then(async (mongo) => {
    const uri = mongo.getUri();
    await mongoose.connect(uri);
    console.log("Connected [DB test] !");
  });
}
