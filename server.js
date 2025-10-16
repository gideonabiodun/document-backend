// backend/server.js
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Simple file upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});
const upload = multer({ storage });

// ✅ Dummy user data (admin)
const ADMIN = { username: 'admin', password: '12345' };

// ✅ Login route
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN.username && password === ADMIN.password) {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// ✅ Upload route
app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({ message: 'File uploaded successfully', file: req.file });
});

// ✅ Get all uploaded files
app.get('/api/files', (req, res) => {
  const uploadPath = path.join(__dirname, 'uploads');
  const files = fs.readdirSync(uploadPath).map(file => ({
    name: file,
    url: `http://localhost:5000/uploads/${file}`,
  }));
  res.json(files);
});

// ✅ Delete a file
// app.delete('/api/files/:filename', (req, res) => {
//   const { filename } = req.params;
//   const filePath = path.join(__dirname, 'uploads', filename);

//   if (fs.existsSync(filePath)) {
//     fs.unlinkSync(filePath);
//     res.json({ success: true, message: 'File deleted successfully' });
//   } else {
//     res.status(404).json({ success: false, message: 'File not found' });
//   }
// });
// DELETE file route
app.delete("/api/files/:filename", (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, "uploads", filename);
  console.log("DELETE request for:", filePath);

  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log("✅ File deleted successfully");
      res.json({ success: true, message: "File deleted successfully" });
    } catch (error) {
      console.error("❌ Error deleting file:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  } else {
    console.log("❌ File not found:", filePath);
    res.status(404).json({ success: false, message: "File not found" });
  }
});

// ✅ Server start
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
