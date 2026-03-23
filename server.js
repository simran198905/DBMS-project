const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

const uploadPath = path.join(__dirname, "../uploads");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

app.get("/", (req, res) => {
  res.send("Travel Diary Backend Running");
});

app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) {
      console.error(err);
      res.status(500).send("Database error");
    } else {
      res.json(results);
    }
  });
});

app.post("/register", (req, res) => {
  const { name, email, password, phone } = req.body;

  const sql = "INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, password, phone], (err) => {
    if (err) {
      console.error(err);
      res.status(500).send("Registration failed");
    } else {
      res.send("User registered successfully");
    }
  });
});

app.post("/addTrip", (req, res) => {
  const { user_id, trip_name, start_date, end_date, total_cost } = req.body;

  const sql = `
    INSERT INTO trips (user_id, trip_name, start_date, end_date, total_cost)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [user_id, trip_name, start_date, end_date, total_cost], (err) => {
    if (err) {
      console.error(err);
      res.status(500).send("Failed to add trip");
    } else {
      res.send("Trip added successfully");
    }
  });
});

app.post("/addPlace", (req, res) => {
  const { trip_id, place_name, city, country, description } = req.body;

  const sql = `
    INSERT INTO places (trip_id, place_name, city, country, description)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [trip_id, place_name, city, country, description], (err) => {
    if (err) {
      console.error(err);
      res.status(500).send("Failed to add place");
    } else {
      res.send("Place added successfully");
    }
  });
});

app.post("/addPhoto", upload.single("photo"), (req, res) => {
  const { place_id, caption } = req.body;
  const photo_path = req.file ? `/uploads/${req.file.filename}` : null;

  const sql = `
    INSERT INTO photos (place_id, photo_path, caption)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [place_id, photo_path, caption], (err) => {
    if (err) {
      console.error(err);
      res.status(500).send("Failed to upload photo");
    } else {
      res.send("Photo uploaded successfully");
    }
  });
});

app.get("/travelHistory", (req, res) => {
  const sql = `
    SELECT
      t.trip_id,
      t.trip_name,
      t.start_date,
      t.end_date,
      t.total_cost,
      p.place_id,
      p.place_name,
      p.city,
      p.country,
      p.description,
      p.visited_status,
      ph.photo_id,
      ph.photo_path,
      ph.caption
    FROM trips t
    LEFT JOIN places p ON t.trip_id = p.trip_id
    LEFT JOIN photos ph ON p.place_id = ph.place_id
    ORDER BY t.trip_id, p.place_id, ph.photo_id
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      res.status(500).send("Failed to fetch travel history");
    } else {
      res.json(results);
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});