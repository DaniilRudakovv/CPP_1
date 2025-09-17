const express = require("express");
const multer = require("multer");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");

const app = express();
const port = 3000;

// Хранилище файлов
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
      cb(null, Date.now() + '-' + file.originalname);
    }
  });
  
  const upload = multer({ storage: storage });
  

// Подключаем EJS + layouts
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout"); // layout.ejs будет по умолчанию

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Временное хранилище задач
let tasks = [];

// Главная страница со списком задач + фильтрация
app.get("/", (req, res) => {
  const { status } = req.query;
  let filtered = tasks;
  if (status) {
    filtered = tasks.filter((t) => t.status === status);
  }
  res.render("index", { tasks: filtered, status, title: "Список задач" });
});

// Форма добавления задачи
app.get("/add", (req, res) => {
  res.render("add", { title: "Добавить задачу" });
});

// Обработка добавления задачи
app.post("/add", upload.single("file"), (req, res) => {
  const { title, description, status, dueDate } = req.body;
  const file = req.file ? req.file.filename : null;

  tasks.push({
    id: Date.now(),
    title,
    description,
    status,
    dueDate,
    file,
  });

  res.redirect("/");
});

// Маршрут для скачивания файла
app.get("/file/:id", (req, res) => {
    const task = tasks.find((t) => t.id == req.params.id);
    if (task && task.file) {
      const filePath = path.join(__dirname, "uploads", task.file);
      res.download(filePath, task.file.split('-').slice(1).join('-')); 
      // второй аргумент - имя файла, убираем timestamp
    } else {
      res.status(404).send("Файл не найден");
    }
  });
  

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
