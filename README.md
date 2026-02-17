# learn/* 整體容器 */
body {
  font-family: 'Noto Sans TC', sans-serif;
  background-color: #f0f8ff;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
}

.container {
  background-color: #ffffff;
  padding: 30px 40px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
  max-width: 500px;
  width: 100%;
  text-align: center;
}

/* 標題 */
h1 {
  margin-bottom: 20px;
  color: #333333;
}

/* 分數 */
.score-board {
  font-size: 18px;
  margin-bottom: 20px;
}

/* 題目 */
.question-box {
  margin-bottom: 20px;
}

.question-box h2 {
  font-size: 20px;
  color: #444444;
}

/* 選項按鈕 */
.options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
}

.option {
  padding: 12px;
  font-size: 16px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background-color: #e0e0e0;
  transition: background-color 0.3s;
}

.option:hover {
  background-color: #d0d0d0;
}

/* 正確 / 錯誤顏色 */
.option.correct {
  background-color: #4caf50 !important;
  color: #ffffff;
}

.option.wrong {
  background-color: #f44336 !important;
  color: #ffffff;
}

/* 下一題按鈕 */
.next-btn, #restart-btn {
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 10px;
  background-color: #2196f3;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.3s;
}

.next-btn:disabled {
  background-color: #90caf9;
  cursor: not-allowed;
}

.next-btn:hover:not(:disabled), #restart-btn:hover {
  background-color: #1976d2;
}

/* 遊戲結束畫面 */
.result.hidden {
  display: none;
}

.result h2 {
  margin-bottom: 15px;
  color: #333333;
}

.result p {
  font-size: 18px;
  margin-bottom: 20px;
}
