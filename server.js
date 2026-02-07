const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs").promises;
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;


app.use(bodyParser.json());

// Rutas a archivos
const TAREAS_FILE = path.join(__dirname, "tareas.json");
const USERS_FILE = path.join(__dirname, "users.json");

// Helpers de archivo
async function readJson(filePath) {
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    // Si el archivo no existe
    if (err.code === "ENOENT") {
      await fs.writeFile(filePath, "[]");
      return [];
    }
    throw err;
  }
}

async function writeJson(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Middleware: menojo de errores
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Middleware: validación de tarea
function validateTask(req, res, next) {
  const { titulo, descripcion } = req.body;

  if (!titulo || !descripcion) {
    return res.status(400).json({
      error: "Validación fallida",
      detalle: "Se requiere 'titulo' y 'descripcion'.",
    });
  }
  next();
}

// Middleware: autenticación JWT
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Token requerido" });
  }

  const [type, token] = authHeader.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Formato de token inválido" });
  }

  try {
    const decoded = jwt.verify(token, "secreto_super");
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}


//register y login -----------------


// POST /register { username, password }
app.post("/register", async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Validación fallida",
        detalle: "Se requiere username y password"
      });
    }

    const data = await fs.readFile("users.json", "utf-8");
    const users = JSON.parse(data || "[]");

    const exists = users.find(u => u.username === username);
    if (exists) {
      return res.status(409).json({ error: "El usuario ya existe" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now().toString(),
      username,
      password: hashedPassword
    };

    users.push(newUser);
    await fs.writeFile("users.json", JSON.stringify(users, null, 2));

    res.status(201).json({ message: "Usuario registrado correctamente" });
  } catch (err) {
    next(err);
  }
});


// POST /login { username, password }
app.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Validación fallida",
        detalle: "Se requiere username y password"
      });
    }

    const data = await fs.readFile("users.json", "utf-8");
    const users = JSON.parse(data || "[]");

    const user = users.find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      "secreto_super",
      { expiresIn: "1h" }
    );

    res.json({ message: "Login exitoso", token });
  } catch (err) {
    next(err);
  }
});


// CRUD TAREAS (PROTEGIDO)
app.get("/tareas", authMiddleware, async (req, res, next) => {
  try {
    const data = await fs.readFile(TAREAS_FILE, "utf-8");
    const tareas = JSON.parse(data || "[]");
    res.json(tareas);
  } catch (err) {
    next(err);
  }
});


// POST /tareas
app.post("/tareas", authMiddleware, async (req, res, next) => {
  try {
    const { titulo, descripcion } = req.body;

    // Validación básica
    if (!titulo || !descripcion) {
      return res.status(400).json({
        error: "Validación fallida",
        detalle: "Se requiere 'titulo' y 'descripcion'."
      });
    }

    // Leer tareas existentes
    const data = await fs.readFile(TAREAS_FILE, "utf-8");
    const tareas = JSON.parse(data || "[]");

    // Crear nueva tarea
    const nueva = {
      id: Date.now().toString(),
      titulo,
      descripcion
    };

    // Guardar
    tareas.push(nueva);
    await fs.writeFile(TAREAS_FILE, JSON.stringify(tareas, null, 2));

    // Responder
    res.status(201).json(nueva);
  } catch (err) {
    next(err);
  }
});


// PUT /tareas/:id
app.put("/tareas/:id", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion } = req.body;

    // Validación: al menos uno debe venir
    if (!titulo && !descripcion) {
      return res.status(400).json({
        error: "Validación fallida",
        detalle: "Envía 'titulo' o 'descripcion' (o ambos) para actualizar."
      });
    }

    // Leer tareas
    const data = await fs.readFile(TAREAS_FILE, "utf-8");
    const tareas = JSON.parse(data || "[]");

    // Buscar tarea
    const index = tareas.findIndex((t) => t.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }

    // Actualizar
    if (titulo) tareas[index].titulo = titulo;
    if (descripcion) tareas[index].descripcion = descripcion;

    // Guardar
    await fs.writeFile(TAREAS_FILE, JSON.stringify(tareas, null, 2));

    // Responder
    res.json(tareas[index]);
  } catch (err) {
    next(err);
  }
});


// DELETE /tareas/:id
app.delete("/tareas/:id", authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;

    const data = await fs.readFile(TAREAS_FILE, "utf-8");
    const tareas = JSON.parse(data || "[]");

    const index = tareas.findIndex((t) => t.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }

    const deleted = tareas.splice(index, 1)[0];

    await fs.writeFile(TAREAS_FILE, JSON.stringify(tareas, null, 2));

    res.json({ message: "Tarea eliminada", deleted });
  } catch (err) {
    next(err);
  }
});


// 404 (ruta no existe)
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Middleware global de errores
app.use((err, req, res, next) => {
  console.error("ERROR:", err);

  res.status(500).json({
    error: "Error interno del servidor",
    detalle: err.message,
  });
});

// Server
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});