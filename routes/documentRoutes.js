const express = require("express");
const router = express.Router();
const multer = require("multer");
const Document = require("../models/Document");
const { protect } = require("../middleware/authMiddleware");

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "backend/uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Upload document
router.post("/upload", protect, upload.single("file"), async (req, res) => {
  try {
    const { title, department, accessLevel } = req.body;
    const document = new Document({
      title,
      filename: req.file.filename,
      uploadedBy: req.user.id,
      department,
      accessLevel,
    });
    await document.save();
    res.json({ message: "File uploaded successfully", document });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch all documents
router.get("/", protect, async (req, res) => {
  const docs = await Document.find().populate("uploadedBy", "name");
  res.json(docs);
});

// Delete document
router.delete('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
