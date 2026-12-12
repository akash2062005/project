'use strict';
const $ = (id) => document.getElementById(id);
const storage = { tasks: 'nova_tasks_v1', notes: 'nova_notes_v1' };
let tasks = load(storage.tasks, []);
let notes = load(storage.notes, []);
let recognition = null;
let timerSeconds = 25 * 60;
let timerInterval = null;
let timerRunning = false;
let toastTimeout;

function load(key, fallback) { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { showToast('Browser storage is unavailable.'); } }
function showToast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove('show'), 2400); }
function safeText(value) { return String(value ?? ''); }
function updateClock() { const now = new Date(); $('clock').textContent = now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}); $('dateChip').textContent = now.toLocaleDateString([], {weekday:'short', month:'short', day:'numeric', year:'numeric'}); }
function updateStats() { const done = tasks.filter(t => t.done).length; $('completedCount').textContent = done; $('totalCount').textContent = tasks.length; $('noteCount').textContent = notes.length; $('taskProgress').style.width = tasks.length ? `${done/tasks.length*100}%` : '0%'; }
function renderTasks() {
  const list = $('taskList'); list.replaceChildren();
  if (!tasks.length) list.innerHTML = '<div class="empty-state">No tasks yet. Add your first task above.</div>';
  tasks.forEach(task => {
    const row = document.createElement('div'); row.className = `task-row${task.done ? ' done' : ''}`;
    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = Boolean(task.done); checkbox.setAttribute('aria-label', 'Mark task complete');
    checkbox.addEventListener('change', () => { task.done = checkbox.checked; persistTasks(); });
    const label = document.createElement('span'); label.className = 'task-text'; label.textContent = task.text;
    const del = document.createElement('button'); del.className = 'delete-btn'; del.textContent = '✕'; del.title = 'Delete task'; del.addEventListener('click', () => { tasks = tasks.filter(t => t.id !== task.id); persistTasks(); });
    row.append(checkbox, label, del); list.append(row);
  });
  const today = $('todayTasks'); today.replaceChildren(); const pending = tasks.filter(t => !t.done).slice(0,4);
  if (!pending.length) today.innerHTML = '<div class="empty-state">No pending tasks. You are all caught up! ✨</div>';
  pending.forEach(task => { const row = document.createElement('label'); row.className = 'today-task'; const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = false; cb.addEventListener('change', () => { task.done = true; persistTasks(); }); const text = document.createElement('span'); text.textContent = task.text; row.append(cb,text); today.append(row); });
  $('taskSummary').textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'} · ${tasks.filter(t => t.done).length} completed`;
  updateStats();
}
function persistTasks() { save(storage.tasks, tasks); renderTasks(); }
function renderNotes() {
  const list = $('notesList'); list.replaceChildren(); if (!notes.length) list.innerHTML = '<div class="empty-state">No notes yet. Write down your first idea above.</div>';
  notes.forEach(note => { const card = document.createElement('article'); card.className = 'note-card'; const del = document.createElement('button'); del.className='delete-btn'; del.textContent='✕'; del.title='Delete note'; del.addEventListener('click', () => { notes = notes.filter(n => n.id !== note.id); persistNotes(); }); const title = document.createElement('h4'); title.textContent = note.title || 'Untitled note'; const body = document.createElement('p'); body.textContent = note.body; const date = document.createElement('small'); date.textContent = new Date(note.created).toLocaleString(); card.append(del,title,body,date); list.append(card); }); updateStats(); }
function persistNotes() { save(storage.notes, notes); renderNotes(); }
function addTask(text) { const value = safeText(text).trim(); if (!value) { showToast('Please enter a task.'); return false; } tasks.unshift({id: Date.now()+Math.random(), text:value, done:false}); persistTasks(); showToast('Task added.'); return true; }
function addNote(title, body) { const content = safeText(body).trim(); if (!content) { showToast('Write something for your note first.'); return false; } notes.unshift({id: Date.now()+Math.random(), title:safeText(title).trim(), body:content, created:Date.now()}); persistNotes(); showToast('Note saved.'); return true; }
function navigate(section) { document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active')); const target = $(section+'Section'); if (target) target.classList.add('active'); document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.section === section)); $('sidebar').classList.remove('open'); window.scrollTo({top:0,behavior:'smooth'}); }
function addMessage(text, who, extra='') { const wrap = document.createElement('div'); wrap.className = `message ${who === 'user' ? 'user-message' : 'assistant-message'}`; const avatar = document.createElement('div'); avatar.className='message-avatar'; avatar.textContent = who === 'user' ? 'S' : '✦'; const bubble = document.createElement('div'); bubble.className='bubble'; const p = document.createElement('p'); p.textContent=text; bubble.append(p); if (extra) { const small = document.createElement('small'); small.textContent=extra; bubble.append(small); } wrap.append(avatar,bubble); $('chatMessages').append(wrap); $('chatMessages').scrollTop=$('chatMessages').scrollHeight; }
function speak(text) { if (!('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = /[\u0B80-\u0BFF]/.test(text) ? 'ta-IN' : 'en-IN'; utterance.rate = 1; window.speechSynthesis.speak(utterance); }
function doSearch(query) { const q = query.trim(); if (!q) { showToast('Type a search topic first.'); return; } window.open('https://www.google.com/search?q='+encodeURIComponent(q),'_blank','noopener'); }
function calculate(expression) { const expr = expression.replace(/,/g,'').trim(); if (!expr || !/^[\d+\-*/().%\s]+$/.test(expr)) return null; try { const result = Function(`"use strict"; return (${expr});`)(); return Number.isFinite(result) ? String(result) : 'That calculation is not valid.'; } catch { return 'I could not calculate that. Try something like 12 * 5.'; } }
function commandReply(raw) {
  const input = raw.trim(); const text = input.toLowerCase();
  if (/\b(hello|hi|hey|vanakkam|வணக்கம்)\b/.test(text)) return 'Vanakkam! 😊 Sollunga, enna help venum?';
  if (/\b(who are you|your name|nee yaaru|நீ யாரு)\b/.test(text)) return 'I am NOVA, your browser-based personal assistant. I can help with quick commands, tasks, notes, calculations, and web searches.';
  if (/\b(time|neram|நேரம்)\b/.test(text)) return `The time now is ${new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}.`;
  if (/\b(date|today|naal|தேதி)\b/.test(text)) return `Today is ${new Date().toLocaleDateString([], {weekday:'long',year:'numeric',month:'long',day:'numeric'})}.`;
  if (/\b(open\s+google|google\s+open|google திற)\b/.test(text)) { window.open('https://www.google.com','_blank','noopener'); return 'Opening Google in a new tab.'; }
  if (/\b(open\s+youtube|youtube\s+open|youtube திற)\b/.test(text)) { window.open('https://www.youtube.com','_blank','noopener'); return 'Opening YouTube in a new tab.'; }
  if (/\b(open\s+calculator|calculator|கணக்கிட)\b/.test(text)) { navigate('assistant'); $('chatInput').value=''; return 'Calculator ready. Ask like “calculate 45 * 2” or type an expression such as 45 * 2.'; }
  if (/\b(search|google|find)\b/.test(text) || /தேடு|search pannu/.test(text)) { let query=input.replace(/^(hey\s+)?(nova\s+)?(please\s+)?(search\s+for|search|find|google)\s*/i,'').replace(/\s*(search pannu|thedu)$/i,'').trim(); if (!query) query=input; doSearch(query); return `Searching Google for: ${query}`; }
  if (/\b(help|commands|what can you do)\b/.test(text)) return 'Try these: “What time is it?”, “What is today’s date?”, “Open Google”, “Open YouTube”, “Search Java tutorials”, “Calculate 45 * 2”, “Add task: study Java”, “Add note: project idea”, or “Start a 25 minute focus timer”.';
  const calcMatch = text.match(/(?:calculate|what is|solve)\s+([\d+\-*/().%\s]+)$/i) || text.match(/^([\d.]+\s*[+\-*/%]\s*[\d.()\s]+)$/);
  if (calcMatch) { const result=calculate(calcMatch[1]); return result===null?'Try a simple calculation, e.g. calculate 45 * 2.':`Answer: ${result}`; }
  const taskMatch = input.match(/^(?:add\s+task|task)\s*[:\-]?\s*(.+)$/i);
  if (taskMatch) { addTask(taskMatch[1]); return `Added your task: ${taskMatch[1]}`; }
  const noteMatch = input.match(/^(?:add\s+note|note)\s*[:\-]?\s*(.+)$/i);
  if (noteMatch) { addNote('Quick note',noteMatch[1]); return 'Saved that as a quick note.'; }
  if (/\b(stop|exit|goodbye|bye)\b/.test(text)) { if (recognition) recognition.stop(); window.speechSynthesis?.cancel(); return 'Okay, I will stop listening. You can start again anytime.'; }
  if (/\b(joke|funny)\b/.test(text)) return 'Why did the computer go to the doctor? Because it had a virus! 😄';
  return 'I am a command-based demo assistant for now. Try “help” to see commands, or use the quick actions to manage tasks and notes.';
}
function handleMessage(text) { const value=text.trim(); if(!value) return; addMessage(value,'user'); const reply=commandReply(value); setTimeout(()=>{addMessage(reply,'assistant');speak(reply);},180); }
function startListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { $('voiceStatus').textContent='Speech recognition is not available in this browser. Try Chrome on a secure context (localhost or HTTPS).'; showToast('Voice recognition unsupported in this browser.'); return; }
  if (recognition) { try { recognition.stop(); } catch {} }
  recognition = new SpeechRecognition(); recognition.lang='en-IN'; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onstart=()=>{$('micBtn').classList.add('listening');$('voiceStatus').textContent='Listening… speak now';};
  recognition.onresult=(event)=>{const spoken=event.results?.[0]?.[0]?.transcript || ''; if(spoken){$('chatInput').value=spoken;handleMessage(spoken);$('chatInput').value='';}};
  recognition.onerror=(event)=>{$('voiceStatus').textContent=`Voice error: ${event.error}. You can type instead.`;};
  recognition.onend=()=>{$('micBtn').classList.remove('listening');$('voiceStatus').textContent='Voice recognition works in supported browsers (try Chrome).';};
  try { recognition.start(); } catch(err) { showToast('Mic is busy. Try again in a moment.'); }
}
function setTimer(minutes) { clearInterval(timerInterval); timerRunning=false; timerSeconds=minutes*60; updateTimerDisplay(); $('timerStart').textContent='Start'; document.querySelectorAll('.mode-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.minutes)===minutes)); $('timerLabel').textContent=minutes===25?'FOCUS SESSION':minutes===5?'SHORT BREAK':'LONG BREAK'; }
function updateTimerDisplay() { const m=Math.floor(timerSeconds/60); const s=timerSeconds%60; $('timerDisplay').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
function startTimer() { if(timerRunning){clearInterval(timerInterval);timerRunning=false;$('timerStart').textContent='Resume';return;} timerRunning=true;$('timerStart').textContent='Pause';timerInterval=setInterval(()=>{if(timerSeconds<=0){clearInterval(timerInterval);timerRunning=false;$('timerStart').textContent='Start';showToast('Timer finished! Take a break.');speak('Timer finished. Take a break.');return;}timerSeconds--;updateTimerDisplay();},1000); }
$('nav-list'); document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.section)));
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.go)));
$('menuBtn').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('themeBtn').addEventListener('click',()=>{document.body.classList.toggle('light');showToast(document.body.classList.contains('light')?'Light theme enabled':'Dark theme enabled');});
$('heroTalkBtn').addEventListener('click',()=>{navigate('assistant');startListening();});
$('sendBtn').addEventListener('click',()=>{handleMessage($('chatInput').value);$('chatInput').value='';$('chatInput').focus();});
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('sendBtn').click();}});
$('micBtn').addEventListener('click',startListening);
$('clearChat').addEventListener('click',()=>{const chat=$('chatMessages');chat.innerHTML='';addMessage('Chat cleared. What would you like to do?','assistant');});
$('taskForm').addEventListener('submit',e=>{e.preventDefault();if(addTask($('taskInput').value)) $('taskInput').value='';});
$('clearCompleted').addEventListener('click',()=>{tasks=tasks.filter(t=>!t.done);persistTasks();showToast('Completed tasks cleared.');});
$('noteForm').addEventListener('submit',e=>{e.preventDefault();if(addNote($('noteTitle').value,$('noteBody').value)){$('noteTitle').value='';$('noteBody').value='';}});
document.querySelectorAll('.quick-action').forEach(btn=>btn.addEventListener('click',()=>{const action=btn.dataset.action;if(action==='search'){const q=prompt('What would you like to search?');if(q)doSearch(q);}if(action==='calculator'){navigate('assistant');$('chatInput').placeholder='Try: calculate 25 * 4';$('chatInput').focus();}if(action==='newtask'){navigate('tasks');$('taskInput').focus();}if(action==='newnote'){navigate('notes');$('noteTitle').focus();}}));
document.querySelectorAll('.mode-btn').forEach(btn=>btn.addEventListener('click',()=>setTimer(Number(btn.dataset.minutes))));
$('timerStart').addEventListener('click',startTimer); $('timerReset').addEventListener('click',()=>{const active=Number(document.querySelector('.mode-btn.active')?.dataset.minutes||25);setTimer(active);});
updateClock();setInterval(updateClock,1000);renderTasks();renderNotes();updateTimerDisplay();
