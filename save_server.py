# Minimal Flask upload server
# Usage:
# 1. pip install flask flask-cors
# 2. python save_server.py
# 3. POST form-data with field 'file' to http://localhost:3000/upload

from flask import Flask, request, jsonify
from flask_cors import CORS
import os

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), 'uploads')
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

app = Flask(__name__)
CORS(app)  # allow all origins for testing; restrict in production

@app.route('/')
def index():
    return 'Flask upload server running. POST to /upload with field name "file".'

@app.route('/upload', methods=['POST'])
def upload():
    f = request.files.get('file')
    if not f:
        return jsonify({'ok': False, 'msg': 'no file'}), 400
    save_path = os.path.join(UPLOAD_DIR, f.filename)
    f.save(save_path)
    return jsonify({'ok': True, 'filename': f.filename, 'saved_to': save_path})

if __name__ == '__main__':
    app.run(port=3000)
