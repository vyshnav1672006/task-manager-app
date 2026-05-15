const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

const TaskSchema = new mongoose.Schema({
  task: String,
  userId: String
});

const User = mongoose.model("User", UserSchema);
const Task = mongoose.model("Task", TaskSchema);

function auth(req, res, next) {

  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({
      message: "No token"
    });
  }

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch {
    res.status(401).json({
      message: "Invalid token"
    });
  }
}

app.post("/register", async (req, res) => {

  const { name, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    name,
    email,
    password: hashedPassword
  });

  res.json({
    message: "User Registered"
  });
});

app.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.json({
      message: "User not found"
    });
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    return res.json({
      message: "Wrong Password"
    });
  }

  const token = jwt.sign(
    {
      id: user._id
    },
    process.env.JWT_SECRET
  );

  res.json({
    token
  });
});

app.post("/tasks", auth, async (req, res) => {

  await Task.create({
    task: req.body.task,
    userId: req.user.id
  });

  res.json({
    message: "Task Added"
  });
});

app.get("/tasks", auth, async (req, res) => {

  const tasks = await Task.find({
    userId: req.user.id
  });

  res.json(tasks);
});

app.delete("/tasks/:id", auth, async (req, res) => {

  await Task.findByIdAndDelete(req.params.id);

  res.json({
    message: "Task Deleted"
  });
});

app.listen(process.env.PORT, () => {
  console.log("Server Running");
});