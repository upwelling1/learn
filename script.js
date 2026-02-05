// Minimal quiz app script matching index.html UI
const questionEl = document.getElementById('question');
const optionsEls = Array.from(document.getElementsByClassName('option'));
const nextBtn = document.getElementById('next-btn');
const scoreEl = document.getElementById('score');
const resultEl = document.getElementById('result');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');
const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');
const gameEl = document.getElementById('game');
const categorySelect = document.getElementById('category-select');
const difficultySelect = document.getElementById('difficulty-select');
const amountSelect = document.getElementById('amount-select');
const languageSelect = document.getElementById('language-select');
const sourceSelect = document.getElementById('source-select');
const categoryHint = document.getElementById('category-hint');
const presetWrapper = document.getElementById('preset-wrapper');
const presetSelect = document.getElementById('preset-select');
const presetHint = document.getElementById('preset-hint');
const presetResource = document.getElementById('preset-resource');
const presetLoadBtn = document.getElementById('preset-load-btn');
const presetRecommendBtn = document.getElementById('preset-recommend-btn');
let presetResourceUrl = null;
const exportJsonBtn = document.getElementById('export-json');
const exportCsvBtn = document.getElementById('export-csv');
const uploadJsonBtn = document.getElementById('upload-json');
const uploadCsvBtn = document.getElementById('upload-csv');
const uploadUrlInput = document.getElementById('upload-url');
const uploadFieldInput = document.getElementById('upload-field');
const authHeaderNameInput = document.getElementById('auth-header-name');
const authHeaderValueInput = document.getElementById('auth-header-value');
const autoUploadCheckbox = document.getElementById('auto-upload');
const uploadTestBtn = document.getElementById('upload-test-btn');
const uploadStatus = document.getElementById('upload-status');
const uploadStatusResult = document.getElementById('upload-status-result');

const OPEN_TDB = window.APP_CONFIG?.OPEN_TDB || 'https://opentdb.com/api.php?amount=10&type=multiple&encode=url3986';

let APIURL = OPEN_TDB;
let questions = [];
let currentQuestionIndex = 0;
// Metadata for last generated questions (used in exports)
let lastExportMeta = { source: null, datasetTitle: null, resourceUrl: null, preset: null, questionType: 'single-choice', language: null, amount: null };

function slugify(s){
  if(!s) return '';
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
} 
let score = 0;
let currentLang = languageSelect?.value || 'zh';

const i18n = {
  zh: {
    start: '開始遊戲', next: '下一題', scoreLabel: '分數：', loading: '載入中...', readyText: '準備好了嗎？挑戰你的知識吧！', hint: '來源：OpenTDB/政府資訊開放平台'
  },
  en: {
    start: 'Start', next: 'Next', scoreLabel: 'Score: ', loading: 'Loading...', readyText: 'Ready? Test your knowledge!', hint: 'Source: OpenTDB / data.gov.tw'
  }
};

const localQuestions = {
  zh: [
    { question: '哪一個是 JavaScript 的資料型別？', options: ['HTML','Boolean','CSS','SQL'], correct: 'Boolean' },
    { question: '地球上覆蓋面積最大的洋是？', options: ['大西洋','印度洋','北冰洋','太平洋'], correct: '太平洋' },
    { question: '台灣的首都是哪一個城市？', options: ['高雄','臺北','臺中','臺南'], correct: '臺北' },
    { question: '光速大約是多少公尺每秒？', options: ['300,000 m/s','3,000,000 m/s','300,000,000 m/s','30,000 m/s'], correct: '300,000,000 m/s' },
    { question: '下列哪一位作曲家寫過「命運交響曲」？', options: ['莫札特','貝多芬','巴哈','蕭邦'], correct: '貝多芬' },
    { question: '哪一個元素的原子序為 1？', options: ['氧','氦','氫','碳'], correct: '氫' },
    { question: '哪一種動物是哺乳類？', options: ['鯊魚','企鵝','蝙蝠','烏龜'], correct: '蝙蝠' },
    { question: 'HTML 是用來做什麼的標記語言？', options: ['排版樣式','網頁結構','資料庫查詢','伺服器設定'], correct: '網頁結構' },
    { question: '世界最高的山是：', options: ['K2','喜馬拉雅山之珠穆朗瑪峰','安第斯山脈','阿爾卑斯山'], correct: '喜馬拉雅山之珠穆朗瑪峰' },
    { question: '人的血型中，下列哪一項不是常見分類？', options: ['A型','B型','AB型','Z型'], correct: 'Z型' }
  ],
  en: [
    { question: 'Which is a JavaScript data type?', options: ['HTML','Boolean','CSS','SQL'], correct: 'Boolean' },
    { question: 'Which ocean covers the largest area on Earth?', options: ['Atlantic','Indian','Arctic','Pacific'], correct: 'Pacific' }
  ]
};

function applyI18n(lang){
  currentLang = lang;
  const t = i18n[lang] || i18n.zh;
  if(startBtn) startBtn.textContent = t.start;
  if(nextBtn) nextBtn.textContent = t.next;
  const hintEl = document.querySelector('.hint');
  if(hintEl) hintEl.textContent = t.hint;
  const startP = startScreen.querySelector('p');
  if(startP) startP.textContent = t.readyText;
  const scoreBoard = document.querySelector('.score-board');
  if(scoreBoard && scoreBoard.firstChild) scoreBoard.firstChild.nodeValue = t.scoreLabel;
}

if(languageSelect){
  languageSelect.addEventListener('change', ()=> applyI18n(languageSelect.value));
}

function setCategoryOptionsForSource(source){
  if(!categorySelect) return;
  if(source === 'datagov'){
    categorySelect.innerHTML = `
      <option value="population" selected>人口 / population</option>
      <option value="transport">交通 / transport</option>
      <option value="health">醫療 / health</option>
      <option value="environment">環境 / environment</option>
      <option value="education">教育 / education</option>
      <option value="economy">經濟 / economy</option>
    `;
    if(categoryHint) categoryHint.textContent = '選擇關鍵字，將用於搜尋 data.gov.tw 的 dataset（例如：population, transport）';
  } else {
    categorySelect.innerHTML = `
      <option value="any" selected>任意 / Any</option>
      <option value="9">一般知識 / General Knowledge (9)</option>
      <option value="11">娛樂：電影 / Entertainment: Film (11)</option>
      <option value="18">科學：電腦 / Science: Computers (18)</option>
      <option value="21">運動 / Sports (21)</option>
      <option value="22">地理 / Geography (22)</option>
      <option value="23">歷史 / History (23)</option>
    `;
    if(categoryHint) categoryHint.textContent = '若選擇 data.gov.tw，類別會以關鍵字搜尋（例如：population, transport, health）。';
  }
}

if(sourceSelect){
  sourceSelect.addEventListener('change', ()=>{
    const val = sourceSelect.value;
    setCategoryOptionsForSource(val);
    if(presetWrapper) presetWrapper.style.display = val === 'datagov' ? 'block' : 'none';
    // reset preset when switching away
    if(val !== 'datagov' && presetSelect) presetSelect.value = 'none';
  });
}
// initialize categories & preset visibility based on default source
setCategoryOptionsForSource(sourceSelect?.value || 'opentdb');
if(presetWrapper) presetWrapper.style.display = (sourceSelect?.value === 'datagov') ? 'block' : 'none';
if(presetSelect){
  presetSelect.addEventListener('change', ()=>{
    if(presetSelect.value === 'county_population'){
      // disable free-form category when using preset
      if(categorySelect) categorySelect.disabled = true;
      if(presetHint) presetHint.textContent = '使用「縣市人口」預設資料集，系統會產生專門題型。';
    } else {
      if(categorySelect) categorySelect.disabled = false;
      if(presetHint) presetHint.textContent = '選擇預設資料集會使用專門題型（例如：縣市人口題型）。';
    }
  });
  if(presetLoadBtn){
    presetLoadBtn.addEventListener('click', ()=>{
      const val = (presetResource?.value || '').trim();
      if(val){
        presetResourceUrl = val;
        if(presetHint) presetHint.textContent = '已設定固定資料集，將使用此資源： ' + val;
      } else {
        presetResourceUrl = null;
        if(presetHint) presetHint.textContent = '已清除固定資料集設定。';
      }
    });
  }
  if(presetRecommendBtn){
    presetRecommendBtn.addEventListener('click', async ()=>{
      if(presetHint) presetHint.textContent = '搜尋推薦資料集中...';
      const candidates = await findRecommendedCountyResource();
      if(candidates && candidates.length){
        presetResourceUrl = candidates[0];
        if(presetResource) presetResource.value = presetResourceUrl;
        if(presetHint) presetHint.textContent = '已設定推薦資料集，將使用： ' + presetResourceUrl;
      } else {
        if(presetHint) presetHint.textContent = '找不到推薦資料集，請稍後再試或使用搜尋。';
      }
    });
  }
}

applyI18n(currentLang);

// no source selection: always use OpenTDB built from category/difficulty/amount

function shuffle(array){
  for(let i = array.length -1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function decodeURIComponentSafe(s){
  try{ return decodeURIComponent(s); } catch { return s; }
}

function isNumeric(val){
  if(val === null || val === undefined) return false;
  const v = String(val).replace(/,/g,'').trim();
  return v !== '' && !Number.isNaN(Number(v));
}

function parseCSV(text){
  // Simple CSV parser that handles quoted fields with commas
  const lines = text.split(/\r?\n/).filter(l=>l.trim() !== '');
  if(lines.length === 0) return [];
  const headers = lines[0].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(h=>h.replace(/^"|"$/g,'').trim());
  const rows = [];
  for(let i=1;i<lines.length;i++){
    const cols = lines[i].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c=>c.replace(/^"|"$/g,'').trim());
    if(cols.length !== headers.length) continue;
    const obj = {};
    for(let j=0;j<headers.length;j++) obj[headers[j]] = cols[j];
    rows.push(obj);
    if(rows.length >= 1000) break; // safety cap
  }
  return rows;
}

async function fetchJSONorCSV(url){
  const res = await fetch(url);
  const ct = res.headers.get('content-type') || '';
  const txt = await res.text();
  if(ct.includes('application/json') || txt.trim().startsWith('{') || txt.trim().startsWith('[')){
    try{ return JSON.parse(txt); }catch(e){ console.warn('JSON parse failed, trying CSV'); }
  }
  return parseCSV(txt);
}

async function fetchDataGovQuestions(keyword, amount, lang){
  const q = encodeURIComponent(keyword || 'population');
  const searchUrl = `https://data.gov.tw/api/3/action/package_search?q=${q}&rows=12`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  if(!data || !data.result || !data.result.results) return [];
  const packages = data.result.results;
  // find first package with usable resources
  for(const pkg of packages){
    const resources = pkg.resources || [];
    // prefer JSON/CSV resources
    let chosen = resources.find(r=>/(json|csv)/i.test(r.format || '')) || resources[0];
    if(!chosen) continue;
    const resourceUrl = chosen.url || chosen.download_url || chosen.api_url;
    if(!resourceUrl) continue;
    try{
      const raw = await fetchJSONorCSV(resourceUrl);
      // raw might be array or object with 'result' 'data'
      let rows = Array.isArray(raw) ? raw : (Array.isArray(raw.result) ? raw.result : (Array.isArray(raw.data) ? raw.data : []));
      if(!rows || rows.length === 0) continue;
      // make keys consistent
      const keys = Object.keys(rows[0]);
      // pick label field (name-like)
      let labelField = keys.find(k=>/county|city|town|name|縣|市|鄉鎮|區|鄉/.test(k.toLowerCase())) || keys.find(k=>!isNumeric(rows[0][k]));
      // pick value field (population-like or numeric)
      let valueField = keys.find(k=>/population|pop|people|人數|人口|數|area|面積|count/i.test(k.toLowerCase())) || keys.find(k=>isNumeric(rows[0][k]));
      if(!labelField || !valueField) {
        // try other heuristics
        labelField = keys[0];
        valueField = keys[1] || keys[0];
      }
      // prepare question items
      const items = rows.map(r=>({ label: String(r[labelField] ?? '').trim(), value: String(r[valueField] ?? '').trim(), raw: r }));
      // remove empty labels
      const filtered = items.filter(it=>it.label && it.value);
      if(filtered.length < 4) continue; // need at least 4 options to make good MCQ
      // build questions
      const qs = [];
      const usedIndices = new Set();
      for(let i=0;i<Math.min(amount, filtered.length); i++){
        // pick a target not used yet
        let idx;
        let attempts = 0;
        do{ idx = Math.floor(Math.random()*filtered.length); attempts++; } while(usedIndices.has(idx) && attempts < 20);
        usedIndices.add(idx);
        const target = filtered[idx];
        // depending on whether value is numeric
        const numeric = isNumeric(target.value);
        let questionText = '';
        if(lang && lang.startsWith('zh')){
          if(numeric){ questionText = `請問「${target.label}」的 ${valueField} 為何？`; }
          else { questionText = `請問下列哪一個的 ${valueField} 為「${target.value}」？`; }
        } else {
          if(numeric){ questionText = `What is the ${valueField} of ${target.label}?`; }
          else { questionText = `Which of the following has ${valueField} equal to "${target.value}"?`; }
        }
        // build options
        const opts = new Set();
        if(numeric){
          opts.add(target.value);
          // add other numeric values
          const others = filtered.map(f=>f.value).filter(v=>v && v !== target.value);
          shuffle(others);
          for(const o of others){ if(opts.size >=4) break; opts.add(o); }
          // if still less than 4, add labels as dummy answers
          if(opts.size < 4){ const add = filtered.map(f=>f.label).filter(l=>l !== target.label); shuffle(add); for(const a of add){ if(opts.size>=4) break; opts.add(a); }}
          const options = shuffle(Array.from(opts));
          qs.push({ question: questionText, options, correct: target.value });
        } else {
          // string-value question: options are labels
          opts.add(target.label);
          const others = filtered.map(f=>f.label).filter(l=>l !== target.label);
          shuffle(others);
          for(const o of others){ if(opts.size>=4) break; opts.add(o); }
          const options = shuffle(Array.from(opts));
          qs.push({ question: questionText, options, correct: target.label });
        }
      }
      if(qs.length > 0){
        // store metadata for export
        lastExportMeta.source = 'data.gov.tw';
        lastExportMeta.datasetTitle = pkg && (pkg.title || pkg.name) ? (pkg.title || pkg.name) : null;
        lastExportMeta.resourceUrl = resourceUrl || null;
        lastExportMeta.preset = null;
        lastExportMeta.questionType = 'single-choice';
        lastExportMeta.language = lang;
        lastExportMeta.amount = Math.min(amount, qs.length);
        return qs;
      }
    }catch(e){
      console.warn('failed to load resource', e);
      continue;
    }
  }
  return [];
}

// Specialized generator: 縣市人口 (County population)
async function fetchCountyPopulationQuestions(amount, lang, resourceUrl = null){
  // If a direct resource URL is provided (via preset), try it first
  if(resourceUrl){
    try{
      const raw = await fetchJSONorCSV(resourceUrl);
      const rows = Array.isArray(raw) ? raw : (Array.isArray(raw.result) ? raw.result : (Array.isArray(raw.data) ? raw.data : []));
      if(rows && rows.length >= 6){
        const qs = processCountyRows(rows, amount, lang);
        if(qs && qs.length){
          lastExportMeta.source = 'data.gov.tw';
          lastExportMeta.datasetTitle = null;
          lastExportMeta.resourceUrl = resourceUrl || null;
          lastExportMeta.preset = 'county_population';
          lastExportMeta.questionType = 'single-choice';
          lastExportMeta.language = lang;
          lastExportMeta.amount = Math.min(amount, qs.length);
          return qs;
        }
      }
    }catch(e){ console.warn('direct resource load failed', e); }
  }
  // search for population by county datasets
  const queries = ['各縣市人口','縣市人口','人口按縣市','county population','population by county'];
  for(const q of queries){
    try{
      const url = `https://data.gov.tw/api/3/action/package_search?q=${encodeURIComponent(q)}&rows=12`;
      const res = await fetch(url);
      const d = await res.json();
      if(!d || !d.result || !d.result.results) continue;
      for(const pkg of d.result.results){
        const resources = pkg.resources || [];
        const chosen = resources.find(r=>/(csv|json)/i.test(r.format||'')) || resources[0];
        if(!chosen) continue;
        const rUrl = chosen.url || chosen.download_url || chosen.api_url;
        if(!rUrl) continue;
        try{
          const raw = await fetchJSONorCSV(rUrl);
          let rows = Array.isArray(raw) ? raw : (Array.isArray(raw.result) ? raw.result : (Array.isArray(raw.data) ? raw.data : []));
          if(!rows || rows.length < 6) continue;
          const qs = processCountyRows(rows, amount, lang);
          if(qs && qs.length){
            lastExportMeta.source = 'data.gov.tw';
            lastExportMeta.datasetTitle = pkg?.title || pkg?.name || null;
            lastExportMeta.resourceUrl = rUrl || null;
            lastExportMeta.preset = 'county_population';
            lastExportMeta.questionType = 'single-choice';
            lastExportMeta.language = lang;
            lastExportMeta.amount = Math.min(amount, qs.length);
            return qs;
          }
        }catch(e){ continue; }
      }
    }catch(e){ continue; }
  }
  return [];
}

function processCountyRows(rows, amount, lang){
  const keys = Object.keys(rows[0]);
  const labelField = keys.find(k=>/county|city|town|name|縣|市|鄉鎮|區|鄉|行政區/i.test(k)) || keys.find(k=>!isNumeric(rows[0][k]));
  const valueField = keys.find(k=>/population|pop|people|人數|人口|數|count/i.test(k)) || keys.find(k=>isNumeric(rows[0][k]));
  if(!labelField || !valueField) return [];
  const items = rows.map(r=>({ label: String(r[labelField] ?? '').trim(), value: String(r[valueField] ?? '').trim() })).filter(it=>it.label && it.value);
  if(items.length < 6) return [];
  items.forEach(it=>{ it.num = isNumeric(it.value) ? Number(String(it.value).replace(/,/g,'')) : NaN; });
  const numericItems = items.filter(it=>!Number.isNaN(it.num));
  const pool = numericItems.length >= 6 ? numericItems : items;
  const qs = [];
  const used = new Set();
  for(let i=0;i<amount && i<pool.length;i++){
    let idx; let attempts = 0;
    do{ idx = Math.floor(Math.random()*pool.length); attempts++; } while(used.has(idx) && attempts < 30);
    used.add(idx);
    const target = pool[idx];
    if(!Number.isNaN(target.num)){
      const opts = new Set();
      opts.add(String(target.num));
      const others = pool.map(p=>String(p.num)).filter(v=>v !== String(target.num));
      shuffle(others);
      for(const o of others){ if(opts.size>=4) break; opts.add(o); }
      const displayOpts = Array.from(opts).map(s=>Number(s).toLocaleString());
      const correctDisp = Number(String(target.num)).toLocaleString();
      const qText = lang && lang.startsWith('zh') ? `請問「${target.label}」的人口約為多少？` : `What is the approximate population of ${target.label}?`;
      qs.push({ question: qText, options: shuffle(displayOpts), correct: correctDisp });
    } else {
      const opts = new Set();
      opts.add(target.label);
      const others = pool.map(p=>p.label).filter(l=>l !== target.label);
      shuffle(others);
      for(const o of others){ if(opts.size>=4) break; opts.add(o); }
      const qText = lang && lang.startsWith('zh') ? `請問下列哪一個縣市的 ${valueField} 為「${target.value}」？` : `Which county has ${valueField} equal to "${target.value}"?`;
      qs.push({ question: qText, options: shuffle(Array.from(opts)), correct: target.label });
    }
  }
  return qs;
}

async function findRecommendedCountyResource(){
  const queries = ['各縣市人口','縣市人口','人口按縣市','population by county'];
  const candidates = [];
  for(const q of queries){
    try{
      const url = `https://data.gov.tw/api/3/action/package_search?q=${encodeURIComponent(q)}&rows=12`;
      const res = await fetch(url);
      const d = await res.json();
      if(!d || !d.result || !d.result.results) continue;
      for(const pkg of d.result.results){
        const resources = pkg.resources || [];
        const chosen = resources.find(r=>/(csv|json)/i.test(r.format||'')) || resources[0];
        if(!chosen) continue;
        const rUrl = chosen.url || chosen.download_url || chosen.api_url;
        if(rUrl) candidates.push(rUrl);
      }
    }catch(e){ continue; }
    if(candidates.length) break;
  }
  return candidates;
}

function updateDatasetInfo(){
  const el = document.getElementById('dataset-info');
  if(!el) return;
  const parts = [];
  if(lastExportMeta.source) parts.push(`來源: ${lastExportMeta.source}`);
  if(lastExportMeta.datasetTitle) parts.push(`資料集: ${lastExportMeta.datasetTitle}`);
  if(lastExportMeta.resourceUrl) parts.push(`資源: ${lastExportMeta.resourceUrl}`);
  if(lastExportMeta.preset) parts.push(`預設: ${lastExportMeta.preset}`);
  if(lastExportMeta.questionType) parts.push(`題型: ${lastExportMeta.questionType}`);
  parts.push(`語言: ${lastExportMeta.language || currentLang}`);
  parts.push(`題數: ${lastExportMeta.amount || questions.length}`);
  el.textContent = parts.join(' ／ ');
}

function exportQuestionsAsJSON(qs){
  if(!qs || !qs.length) return alert('目前沒有可匯出的題目。');
  const meta = Object.assign({ generatedAt: new Date().toISOString() }, lastExportMeta);
  const payload = { meta, questions: qs };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const filenameBase = [meta.source || 'quiz', meta.datasetTitle ? slugify(meta.datasetTitle) : null, meta.preset || null, meta.language || currentLang, `amt${meta.amount || qs.length}`, new Date().toISOString().slice(0,10)].filter(Boolean).join('_');
  const filename = `${filenameBase || 'questions'}.json`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
} 

function questionsToCSV(qs){
  const esc = v => '"' + String(v || '').replace(/"/g,'""') + '"';
  const lines = [];
  lines.push(['question','option0','option1','option2','option3','correct'].map(esc).join(','));
  for(const q of qs){
    const row = [q.question, (q.options[0]||''),(q.options[1]||''),(q.options[2]||''),(q.options[3]||''), q.correct];
    lines.push(row.map(esc).join(','));
  }
  return lines.join('\n');
}

function exportQuestionsAsCSV(qs){
  if(!qs || !qs.length) return alert('目前沒有可匯出的題目。');
  const meta = Object.assign({ generatedAt: new Date().toISOString() }, lastExportMeta);
  const metaLines = [
    `# source: ${meta.source || ''}`,
    `# dataset: ${meta.datasetTitle || ''}`,
    `# resource: ${meta.resourceUrl || ''}`,
    `# preset: ${meta.preset || ''}`,
    `# question_type: ${meta.questionType || 'single-choice'}`,
    `# language: ${meta.language || currentLang}`,
    `# amount: ${meta.amount || qs.length}`,
    `# generatedAt: ${meta.generatedAt}`
  ].join('\n');
  const csvBody = questionsToCSV(qs);
  const csv = metaLines + '\n' + csvBody;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const filenameBase = [meta.source || 'quiz', meta.datasetTitle ? slugify(meta.datasetTitle) : null, meta.preset || null, meta.language || currentLang, `amt${meta.amount || qs.length}`, new Date().toISOString().slice(0,10)].filter(Boolean).join('_');
  const filename = `${filenameBase || 'questions'}.csv`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

if(exportJsonBtn){ exportJsonBtn.addEventListener('click', ()=> exportQuestionsAsJSON(questions)); }
if(exportCsvBtn){ exportCsvBtn.addEventListener('click', ()=> exportQuestionsAsCSV(questions)); }

async function uploadBlobToServer(blob, filename){
  const uploadUrl = (uploadUrlInput?.value || '').trim();
  if(!uploadUrl) return Promise.reject(new Error('請先設定上傳 URL'));
  const fieldName = (uploadFieldInput?.value || 'file').trim() || 'file';
  const fd = new FormData();
  fd.append(fieldName, blob, filename);
  const headers = {};
  const hname = (authHeaderNameInput?.value || '').trim();
  const hval = (authHeaderValueInput?.value || '').trim();
  if(hname && hval) headers[hname] = hval;
  try{
    const res = await fetch(uploadUrl, { method: 'POST', body: fd, headers });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  }catch(e){
    return Promise.reject(e);
  }
}

async function performUpload(format, qs){
  try{
    let blob, filename;
    if(format === 'json'){
      const meta = Object.assign({ uploadedAt: new Date().toISOString() }, lastExportMeta);
      const payload = { meta, questions: qs };
      const content = JSON.stringify(payload, null, 2);
      const base = [meta.source || 'quiz', meta.datasetTitle ? slugify(meta.datasetTitle) : null, meta.preset || null, meta.language || currentLang, `amt${meta.amount || qs.length}`, new Date().toISOString().slice(0,10)].filter(Boolean).join('_');
      filename = `${base || 'questions'}.json`;
      blob = new Blob([content], { type: 'application/json' });
    } else {
      const meta = Object.assign({ uploadedAt: new Date().toISOString() }, lastExportMeta);
      const metaLines = [
        `# source: ${meta.source || ''}`,
        `# dataset: ${meta.datasetTitle || ''}`,
        `# resource: ${meta.resourceUrl || ''}`,
        `# preset: ${meta.preset || ''}`,
        `# question_type: ${meta.questionType || 'single-choice'}`,
        `# language: ${meta.language || currentLang}`,
        `# amount: ${meta.amount || qs.length}`,
        `# generatedAt: ${meta.generatedAt || new Date().toISOString()}`
      ].join('\n');
      const csvBody = questionsToCSV(qs);
      const content = metaLines + '\n' + csvBody;
      const base = [meta.source || 'quiz', meta.datasetTitle ? slugify(meta.datasetTitle) : null, meta.preset || null, meta.language || currentLang, `amt${meta.amount || qs.length}`, new Date().toISOString().slice(0,10)].filter(Boolean).join('_');
      filename = `${base || 'questions'}.csv`;
      blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    }
    if(uploadStatus) uploadStatus.textContent = '上傳中...';
    const res = await uploadBlobToServer(blob, filename);
    if(res && res.ok){
      if(uploadStatus) uploadStatus.textContent = `上傳成功 (status ${res.status})`;
      if(uploadStatusResult) uploadStatusResult.textContent = `上傳成功：${filename}（status ${res.status}）`;
      return true;
    } else {
      if(uploadStatus) uploadStatus.textContent = `上傳失敗：${res ? res.status : ''}`;
      if(uploadStatusResult) uploadStatusResult.textContent = `上傳失敗：${res ? res.status : ''}；回應：${res ? res.text : ''}`;
      return false;
    }
  }catch(e){
    if(uploadStatus) uploadStatus.textContent = `上傳錯誤：${e.message}`;
    if(uploadStatusResult) uploadStatusResult.textContent = `上傳錯誤：${e.message}`;
    return false;
  }
}

if(uploadJsonBtn){ uploadJsonBtn.addEventListener('click', ()=> performUpload('json', questions)); }
if(uploadCsvBtn){ uploadCsvBtn.addEventListener('click', ()=> performUpload('csv', questions)); }
if(uploadTestBtn){ uploadTestBtn.addEventListener('click', async ()=>{
  // create a tiny test payload
  const testQs = [{ question: 'test', options: ['a','b','c','d'], correct: 'a' }];
  if(!uploadUrlInput?.value) { if(uploadStatus) uploadStatus.textContent = '請先填寫上傳 URL'; return; }
  if(uploadStatus) uploadStatus.textContent = '測試上傳中...';
  const ok = await performUpload('json', testQs);
  if(ok && uploadStatus) uploadStatus.textContent = '測試上傳成功';
}); }

// integrate auto-upload when exporting
const origExportJSON = exportQuestionsAsJSON;
exportQuestionsAsJSON = function(qs){
  origExportJSON(qs);
  if(autoUploadCheckbox?.checked){ performUpload('json', qs); }
};
const origExportCSV = exportQuestionsAsCSV;
exportQuestionsAsCSV = function(qs){
  origExportCSV(qs);
  if(autoUploadCheckbox?.checked){ performUpload('csv', qs); }
};

async function fetchQuestions(){
  // Support multiple sources: OpenTDB (default) and data.gov.tw
  currentLang = languageSelect?.value || currentLang;
  const source = sourceSelect?.value || 'opentdb';
  const requested = parseInt(amountSelect?.value) || 10;
  if(source === 'datagov'){
    // support preset datasets like 'county_population'
    const preset = presetSelect?.value || 'none';
    if(preset === 'county_population'){
      try{
        questions = await fetchCountyPopulationQuestions(requested, currentLang, presetResourceUrl);
        if(!questions || questions.length === 0){
          questions = (localQuestions[currentLang] || localQuestions.zh).slice(0, requested).map(q=>({ question: q.question, options: q.options.slice(), correct: q.correct }));
          lastExportMeta.source = 'local';
          lastExportMeta.datasetTitle = null;
          lastExportMeta.resourceUrl = null;
          lastExportMeta.preset = null;
          lastExportMeta.questionType = 'single-choice';
          lastExportMeta.language = currentLang;
          lastExportMeta.amount = questions.length;
        }
        currentQuestionIndex = 0;
        score = 0;
        scoreEl.textContent = score;
        startScreen.classList.add('hidden');
        resultEl.classList.add('hidden');
        gameEl.classList.remove('hidden');
        updateDatasetInfo();
        showQuestion();
        return;
      }catch(err){
        console.error('data.gov.tw county_population load error', err);
      }
    }

    // When data.gov.tw is selected, use keyword in categorySelect as search term
    const keyword = categorySelect?.value || 'population';
    try{
      questions = await fetchDataGovQuestions(keyword, requested, currentLang);
      if(!questions || questions.length === 0){
        // fallback to local
        questions = (localQuestions[currentLang] || localQuestions.zh).slice(0, requested).map(q=>({ question: q.question, options: q.options.slice(), correct: q.correct }));
        // set metadata to local
        lastExportMeta.source = 'local';
        lastExportMeta.datasetTitle = null;
        lastExportMeta.resourceUrl = null;
        lastExportMeta.preset = null;
        lastExportMeta.questionType = 'single-choice';
        lastExportMeta.language = currentLang;
        lastExportMeta.amount = questions.length;
      }
      // ensure language/amount are set if they were set by fetchDataGovQuestions
      lastExportMeta.language = lastExportMeta.language || currentLang;
      lastExportMeta.amount = lastExportMeta.amount || questions.length;

      currentQuestionIndex = 0;
      score = 0;
      scoreEl.textContent = score;
      startScreen.classList.add('hidden');
      resultEl.classList.add('hidden');
      gameEl.classList.remove('hidden');
      updateDatasetInfo();
      showQuestion();
      return; 
    }catch(err){
      console.error('data.gov.tw load error', err);
    }
  }

  // If user selected Traditional Chinese, use local Chinese questions and
  // if local pool is smaller than requested amount, fetch remaining from OpenTDB
  
  if(currentLang && currentLang.startsWith('zh')){
    const requested = parseInt(amountSelect?.value) || 10;
    const base = (localQuestions.zh || []).map(q => ({ question: q.question, options: q.options.slice(), correct: q.correct }));
    if(base.length >= requested){
      questions = base.slice(0, requested);
      // metadata: local pool used
      lastExportMeta.source = 'local';
      lastExportMeta.datasetTitle = 'localQuestions';
      lastExportMeta.resourceUrl = null;
      lastExportMeta.preset = null;
      lastExportMeta.questionType = 'single-choice';
      lastExportMeta.language = currentLang;
      lastExportMeta.amount = questions.length;
      currentQuestionIndex = 0;
      score = 0;
      scoreEl.textContent = score;
      startScreen.classList.add('hidden');
      resultEl.classList.add('hidden');
      gameEl.classList.remove('hidden');
      updateDatasetInfo();
      showQuestion();
      return;
    }
    // need to fetch remaining from OpenTDB to fill up
    const need = requested - base.length;
    try{
      const params2 = new URLSearchParams();
      params2.set('amount', String(need));
      params2.set('type', 'multiple');
      params2.set('encode', 'url3986');
      const url2 = `https://opentdb.com/api.php?${params2.toString()}`;
      const res2 = await fetch(url2);
      const data2 = await res2.json();
      const fetched = (data2.results || []).map(q => {
        const correct = decodeURIComponentSafe(q.correct_answer);
        const opts = [correct, ...q.incorrect_answers.map(a=>decodeURIComponentSafe(a))];
        shuffle(opts);
        return { question: decodeURIComponentSafe(q.question), correct, options: opts };
      });
      questions = base.concat(fetched).slice(0, requested);
      // metadata: mixed local + OpenTDB supplemental
      lastExportMeta.source = 'local+OpenTDB';
      lastExportMeta.datasetTitle = null;
      lastExportMeta.resourceUrl = url2 || null;
      lastExportMeta.preset = null;
      lastExportMeta.questionType = 'single-choice';
      lastExportMeta.language = currentLang;
      lastExportMeta.amount = questions.length;
    }catch(err){
      console.error('OpenTDB supplemental load error', err);
      questions = base.slice();
      lastExportMeta.source = 'local';
      lastExportMeta.datasetTitle = 'localQuestions';
      lastExportMeta.resourceUrl = null;
      lastExportMeta.preset = null;
      lastExportMeta.questionType = 'single-choice';
      lastExportMeta.language = currentLang;
      lastExportMeta.amount = questions.length;
    }
    currentQuestionIndex = 0;
    score = 0;
    scoreEl.textContent = score;
    startScreen.classList.add('hidden');
    resultEl.classList.add('hidden');
    gameEl.classList.remove('hidden');
    updateDatasetInfo();
    showQuestion();
    return;
  }

  // Always use OpenTDB as the source (category/difficulty/amount)
  const cat = categorySelect?.value || 'any';
  const diff = difficultySelect?.value || 'any';
  const amt = amountSelect?.value || '10';
  const params = new URLSearchParams();
  params.set('amount', String(amt));
  params.set('type', 'multiple');
  params.set('encode', 'url3986');
  if(cat !== 'any') params.set('category', cat);
  if(diff !== 'any') params.set('difficulty', diff);
  APIURL = `https://opentdb.com/api.php?${params.toString()}`;

  try{
    const res = await fetch(APIURL);
    const data = await res.json();

    questions = (data.results || []).map(q => {
      const correct = decodeURIComponentSafe(q.correct_answer);
      const opts = [correct, ...q.incorrect_answers.map(a=>decodeURIComponentSafe(a))];
      shuffle(opts);
      return { question: decodeURIComponentSafe(q.question), correct, options: opts };
    });
  }catch(err){
    console.error('OpenTDB load error', err);
    questions = [];
  }

    // normalize: ensure correct and options and compute answer index
    questions = questions.map(q => {
      const opts = q.options && q.options.length ? q.options.slice() : (q.incorrect ? [...q.incorrect.slice(0,3), q.correct] : []);
      if(!opts.includes(q.correct) && q.correct) opts.push(q.correct);
      shuffle(opts);
      return { question: q.question, options: opts, correct: q.correct, answer: opts.indexOf(q.correct) };
    }).filter(q => q.options && q.options.length >= 2);

    currentQuestionIndex = 0;
    score = 0;
    scoreEl.textContent = score;
    // if no questions from API, use local fallback for selected language
    if(!questions || questions.length === 0){
      const fallback = localQuestions[currentLang] || localQuestions.zh;
      questions = fallback.map(q => ({ question: q.question, options: q.options.slice(), correct: q.correct }));
      lastExportMeta.source = 'local';
      lastExportMeta.datasetTitle = 'localQuestions';
      lastExportMeta.resourceUrl = null;
      lastExportMeta.preset = null;
      lastExportMeta.questionType = 'single-choice';
      lastExportMeta.language = currentLang;
      lastExportMeta.amount = questions.length;
    } else {
      // set OpenTDB metadata
      lastExportMeta.source = 'OpenTDB';
      lastExportMeta.datasetTitle = cat !== 'any' ? `OpenTDB-cat-${cat}` : 'OpenTDB';
      lastExportMeta.resourceUrl = APIURL;
      lastExportMeta.preset = null;
      lastExportMeta.questionType = 'single-choice';
      lastExportMeta.language = currentLang;
      lastExportMeta.amount = questions.length;
    }
    startScreen.classList.add('hidden');
    resultEl.classList.add('hidden');
    gameEl.classList.remove('hidden');
    updateDatasetInfo();
    showQuestion();
}

function showQuestion(){
  const current = questions[currentQuestionIndex];
  if(!current){
    endGame();
    return;
  }
  questionEl.textContent = current.question;
  optionsEls.forEach((btn,i)=>{
    btn.textContent = current.options[i] || '';
    btn.disabled = !current.options[i];
    btn.classList.remove('correct','wrong');
  });
  nextBtn.disabled = true;
}

optionsEls.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const current = questions[currentQuestionIndex];
    const selected = btn.textContent;
    if(selected === current.correct){
      score++;
      scoreEl.textContent = score;
      btn.classList.add('correct');
    } else {
      btn.classList.add('wrong');
      optionsEls.forEach(b=>{ if(b.textContent === current.correct) b.classList.add('correct'); });
    }
    optionsEls.forEach(b=>b.disabled = true);
    nextBtn.disabled = false;
  });
});

nextBtn.addEventListener('click', ()=>{
  currentQuestionIndex++;
  if(currentQuestionIndex < questions.length) showQuestion(); else endGame();
});

function endGame(){
  gameEl.classList.add('hidden');
  resultEl.classList.remove('hidden');
  finalScoreEl.textContent = score;
}

restartBtn.addEventListener('click', ()=>{
  startScreen.classList.remove('hidden');
  resultEl.classList.add('hidden');
});

startBtn.addEventListener('click', fetchQuestions);

// Optional: start automatically with OpenTDB
// fetchQuestions();
