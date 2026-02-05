// Minimal Express upload server (Node.js)
// Usage:
// 1. npm install express multer cors
// 2. node save-server.js
// 3. Open http://localhost:3000 and POST to http://localhost:3000/upload with form field 'file'

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if(!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // keep original name
    cb(null, Date.now() + '_' + file.originalname);
  }
});
const upload = multer({ storage });

const app = express();
app.use(cors()); // allow all origins for testing; in production restrict this
app.get('/', (req,res)=> res.send('Upload server running. POST form-data to /upload (field name: file)'));

app.post('/upload', upload.single('file'), (req, res) => {
  if(!req.file) return res.status(400).json({ ok: false, msg: 'no file' });
  res.json({ ok: true, file: req.file });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Upload server listening on http://localhost:${PORT}`));
