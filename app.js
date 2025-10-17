const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/expressapp";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Successfully connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

const MessageSchema = new mongoose.Schema({
  text: String,
  createdAt: { type: Date, default: Date.now },
});

const Message = mongoose.model("Message", MessageSchema);

const AssignmentSchema = new mongoose.Schema({
  name: String,
  subject: String,
  score: Number,
});

const Assignment = mongoose.model("Assignment", AssignmentSchema);

app.get("/", (req, res) => {
  res.render("index", { port: PORT });
});

app.get("/api/health", async (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    database: dbStatus,
    mongodb_uri: MONGODB_URI.replace(/\/\/.*@/, "//***@"),
  });
});

app.get("/api/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(10);
    res.json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.post("/api/messages", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({
        success: false,
        error: "Text is required",
      });
    }
    const message = new Message({ text });
    await message.save();
    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.post("/api/assignments/init", async (req, res) => {
  try {
    await Assignment.deleteMany({});
    const students = [
      { name: "Іван Петренко", subject: "Математика", score: 85 },
      { name: "Марія Коваленко", subject: "Фізика", score: 92 },
      { name: "Олег Шевченко", subject: "Хімія", score: 78 },
      { name: "Анна Мельник", subject: "Біологія", score: 88 },
      { name: "Петро Сидоренко", subject: "Інформатика", score: 95 },
    ];
    const result = await Assignment.insertMany(students);
    res.json({
      success: true,
      message: "5 документів додано до колекції assignments",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/api/assignments/high-scores", async (req, res) => {
  try {
    const highScorers = await Assignment.find({ score: { $gt: 80 } });
    res.json({
      success: true,
      message: "Студенти з балом більше 80",
      count: highScorers.length,
      data: highScorers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.put("/api/assignments/boost-score", async (req, res) => {
  try {
    const result = await Assignment.findOneAndUpdate(
      { score: { $lt: 85 } },
      { $inc: { score: 5 } },
      { new: true }
    );
    if (!result) {
      return res.json({
        success: false,
        message: "Не знайдено студентів з балом менше 85",
      });
    }
    res.json({
      success: true,
      message: "Бал збільшено на 5",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.delete("/api/assignments/lowest", async (req, res) => {
  try {
    const lowest = await Assignment.findOne().sort({ score: 1 });
    if (!lowest) {
      return res.json({
        success: false,
        message: "Колекція порожня",
      });
    }
    await Assignment.findByIdAndDelete(lowest._id);
    res.json({
      success: true,
      message: "Видалено студента з найнижчим балом",
      data: lowest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/api/assignments/names-scores", async (req, res) => {
  try {
    const students = await Assignment.find({}, { name: 1, score: 1, _id: 0 });
    res.json({
      success: true,
      message: "Проекція: тільки ім'я та бал",
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/api/assignments", async (req, res) => {
  try {
    const assignments = await Assignment.find();
    res.json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`MongoDB URI: ${MONGODB_URI}`);
});
