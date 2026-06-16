const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 8080;

const dbConfig = {
  host: "10.184.0.2",
  user: "user_2311522032",
  password: "Hasbi_2311522032!",
  database: "db_2311522032",
};

const student = {
  name: "MHD. HASBI",
  nim: "2311522032",
};

async function getDb() {
  return mysql.createConnection(dbConfig);
}

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "Backend TBCC MHD. HASBI is running",
  });
});

app.get("/health", async (req, res) => {
  try {
    const db = await getDb();
    await db.query("SELECT 1");
    await db.end();

    res.json({
      status: "success",
      message: "Backend is running",
      database: "connected",
      student: student,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Backend is running, but database is not connected",
      database: "disconnected",
      student: student,
      detail: error.message,
    });
  }
});

app.get("/schema", (req, res) => {
  res.json({
    student: student,
    resource: {
      name: "items",
      label: "Inventaris Komponen Praktikum Cloud",
      description: "Aplikasi untuk mengelola inventaris komponen praktikum cloud milik MHD. HASBI",
    },
    fields: [
      { name: "nama_komponen", label: "Nama Komponen", type: "text", required: true, showInTable: true },
      { name: "kategori", label: "Kategori", type: "text", required: true, showInTable: true },
      { name: "jumlah", label: "Jumlah", type: "number", required: true, showInTable: true },
      { name: "lokasi", label: "Lokasi", type: "text", required: true, showInTable: true },
      { name: "status", label: "Status", type: "text", required: true, showInTable: true }
    ],
    endpoints: {
      list: "/items",
      detail: "/items/{id}",
      create: "/items",
      update: "/items/{id}",
      delete: "/items/{id}"
    }
  });
});

app.get("/items", async (req, res) => {
  const db = await getDb();
  const [rows] = await db.query("SELECT * FROM items ORDER BY id DESC");
  await db.end();

  res.json({
    status: "success",
    message: "Data retrieved successfully",
    data: rows,
    items: rows,
    total: rows.length,
  });
});

app.get("/items/:id", async (req, res) => {
  const db = await getDb();
  const [rows] = await db.query("SELECT * FROM items WHERE id = ?", [req.params.id]);
  await db.end();

  if (rows.length === 0) {
    return res.status(404).json({ status: "error", message: "Data not found" });
  }

  res.json({
    status: "success",
    message: "Data retrieved successfully",
    data: rows[0],
  });
});

app.post("/items", async (req, res) => {
  const { nama_komponen, kategori, jumlah, lokasi, status } = req.body;

  const db = await getDb();
  const [result] = await db.query(
    "INSERT INTO items (nama_komponen, kategori, jumlah, lokasi, status) VALUES (?, ?, ?, ?, ?)",
    [nama_komponen, kategori, jumlah, lokasi, status]
  );

  const [rows] = await db.query("SELECT * FROM items WHERE id = ?", [result.insertId]);
  await db.end();

  res.status(201).json({
    status: "success",
    message: "Data created successfully",
    data: rows[0],
  });
});

app.put("/items/:id", async (req, res) => {
  const { nama_komponen, kategori, jumlah, lokasi, status } = req.body;

  const db = await getDb();
  await db.query(
    "UPDATE items SET nama_komponen = ?, kategori = ?, jumlah = ?, lokasi = ?, status = ? WHERE id = ?",
    [nama_komponen, kategori, jumlah, lokasi, status, req.params.id]
  );

  const [rows] = await db.query("SELECT * FROM items WHERE id = ?", [req.params.id]);
  await db.end();

  res.json({
    status: "success",
    message: "Data updated successfully",
    data: rows[0],
  });
});

app.delete("/items/:id", async (req, res) => {
  const db = await getDb();
  await db.query("DELETE FROM items WHERE id = ?", [req.params.id]);
  await db.end();

  res.json({
    status: "success",
    message: "Data deleted successfully",
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Backend running on port " + PORT);
});
