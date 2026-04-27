const express = require("express");
const path = require("path");
const mysql = require("mysql2");
const app = express();
const PORT = 3000;

// Middleware (data handle karne ke liye)
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("✅ School Management System Server Running...");
});

// Server start
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // XAMPP me usually blank hota hai
    database: "school_db"
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.log("❌ Database connection failed:", err);
    } else {
        console.log("✅ Connected to MySQL Database");
    }
});
app.get("/users", (req, res) => {
    db.query("SELECT * FROM users", (err, result) => {
        if (err) {
            return res.send("Error fetching data");
        }
        res.json(result);
    });
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM users WHERE username=? AND password=?";

    db.query(sql, [username, password], (err, result) => {
        if (err) {
            return res.json({ success: false, message: "Server error" });
        }

        if (result.length > 0) {
            res.json({ success: true, message: "Login successful" });
        } else {
            res.json({ success: false, message: "Invalid username or password" });
        }
    });
});
app.use(express.static(path.join(__dirname, "public")));

app.post("/add-student", (req, res) => {
    const { name, className, roll_no, fee } = req.body;

    const sql = "INSERT INTO students (name, class, roll_no, fee) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, className, roll_no, fee], (err, result) => {
        if (err) {
            return res.json({ success: false, message: "Error adding student" });
        }

        res.json({ success: true, message: "Student added successfully" });
    });
});
app.get("/students", (req, res) => {
    const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {
        if (err) {
            return res.json({ success: false, message: "Error fetching students" });
        }

        res.json(result);
    });
});
app.delete("/delete-student/:id", (req, res) => {
    const id = req.params.id;

    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.json({ success: false, message: "Delete failed" });
        }

        res.json({ success: true, message: "Student deleted successfully" });
    });
});

app.put("/update-student/:id", (req, res) => {
    const id = req.params.id;
    const { name, className, roll_no, fee } = req.body;

    const sql = "UPDATE students SET name=?, class=?, roll_no=?, fee=? WHERE id=?";

    db.query(sql, [name, className, roll_no, fee, id], (err, result) => {
        if (err) {
            return res.json({ success: false, message: "Update failed" });
        }

        res.json({ success: true, message: "Student updated successfully" });
    });
});

app.get("/students-count", (req, res) => {
    const sql = "SELECT COUNT(*) AS total FROM students";

    db.query(sql, (err, result) => {
        if (err) {
            return res.json({ total: 0 });
        }

        res.json({ total: result[0].total });
    });
});

const session = require("express-session");

app.use(session({
    secret: "school_secret_key",
    resave: false,
    saveUninitialized: false
}));

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM users WHERE username=? AND password=?";

    db.query(sql, [username, password], (err, result) => {
        if (err) {
            return res.json({ success: false });
        }

        if (result.length > 0) {

            // 🔐 SESSION SAVE
            req.session.user = result[0];

            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    });
});

function isLoggedIn(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect("/login.html");
    }
}

app.get("/dashboard.html", isLoggedIn, (req, res) => {
    res.sendFile(__dirname + "/public/dashboard.html");
});

app.get("/logout", (req, res) => {
    req.session.destroy(); // session delete
    res.redirect("/login.html"); // wapas login page
});