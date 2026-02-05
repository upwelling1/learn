本機上傳測試說明（簡短）

目標：在本機用瀏覽器測試專案中的「匯出後上傳」功能（上傳到本機伺服器）。

步驟 A：提供網頁（讓 index.html 以 http://localhost 提供）
1. 在桌面（或專案根）啟靜態伺服器：
   - python3 -m http.server 8000
   - 打開瀏覽器： http://localhost:8000/index.html

步驟 B1：Node.js 上傳接收器
1. 在專案根（桌面）啟 terminal
2. 安裝： npm install express multer cors
3. 啟動： node save-server.js
4. 上傳 URL： http://localhost:3000/upload
   - 檔案欄位名稱（field name）：file
5. 在 UI 填入上傳 URL，按「測試上傳」或使用匯出/上傳按鈕

步驟 B2：Python (Flask) 上傳接收器
1. 安裝： pip install flask flask-cors
2. 啟動： python save_server.py
3. 上傳 URL： http://localhost:3000/upload
   - 檔案欄位名稱（field name）：file

注意事項：
- 為方便測試，這兩個伺服器預設允許所有來源（CORS 設為 *）。實際部署時請限制來源並加入認證機制。
- 若頁面透過 file:/// 開啟，上傳往往會受限或瀏覽器擋住，請使用步驟 A 把頁面透過 http server 提供（例如 http://localhost:8000/index.html）。
- 若你需要我把某個固定 dataset 做為「推薦」預設，我可以把推薦資源 URL 寫到專案檔（或在 UI 顯示）。
