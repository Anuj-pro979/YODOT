const FILES = {
  "editor.html": { path: "editor.html", type: "html" },
  "index.html": { path: "index.html", type: "html" },
  "script.js": { path: "script.js", type: "javascript" },
  "style.css": { path: "style.css", type: "css" }
};

let editor, models = {}, activeFile = "index.html";
let term, currentCommand = '', commandHistory = [], historyIndex = -1;
let currentLine = 1, currentCol = 1;

// File Icons
function getFileIcon(name) {
  if (name.endsWith('.html')) return '<i class="fab fa-html5" style="color:#e34c26;"></i>';
  if (name.endsWith('.css')) return '<i class="fab fa-css3-alt" style="color:#519aba;"></i>';
  if (name.endsWith('.js')) return '<i class="fab fa-js-square" style="color:#f0db4f;"></i>';
  return '<i class="fas fa-file"></i>';
}

function getLang(name) {
  if (name.endsWith(".css")) return "css";
  if (name.endsWith(".js")) return "javascript";
  return "html";
}

// Initialize Terminal
function initTerminal() {
  term = new Terminal({
    cursorBlink: true,
    fontSize: 14,
    fontFamily: 'Consolas, Courier New, monospace',
    theme: {
      background: '#0c0c0c',
      foreground: '#cccccc',
      cursor: '#ffffff',
      black: '#0c0c0c',
      red: '#c50f1f',
      green: '#13a10e',
      yellow: '#c19c00',
      blue: '#0037da',
      magenta: '#881798',
      cyan: '#3a96dd',
      white: '#cccccc',
      brightBlack: '#767676',
      brightRed: '#e74856',
      brightGreen: '#16c60c',
      brightYellow: '#f9f1a5',
      brightBlue: '#3b78ff',
      brightMagenta: '#b4009e',
      brightCyan: '#61d6d6',
      brightWhite: '#f2f2f2'
    },
    cols: 120,
    rows: 12
  });
  
  term.open(document.getElementById('terminal'));
  term.writeln('Microsoft Windows [Version 10.0.26100.6584]');
  term.writeln('(c) Microsoft Corporation. All rights reserved.');
  term.writeln('');
  term.write('C:\\Users\\user\\code-editor-pro> ');

  term.onKey(e => {
    const char = e.key;
    const ev = e.domEvent;
    
    if (ev.keyCode === 13) {
      term.write('\r\n');
      executeCommand(currentCommand.trim());
      if (currentCommand.trim()) {
        commandHistory.push(currentCommand.trim());
        historyIndex = commandHistory.length;
      }
      currentCommand = '';
      term.write('C:\\Users\\user\\code-editor-pro> ');
    } else if (ev.keyCode === 8) {
      if (currentCommand.length > 0) {
        currentCommand = currentCommand.slice(0, -1);
        term.write('\b \b');
      }
    } else if (ev.keyCode === 38) {
      if (historyIndex > 0) {
        historyIndex--;
        const spaces = ' '.repeat(currentCommand.length);
        term.write('\r' + ' '.repeat(33 + currentCommand.length) + '\r');
        term.write('C:\\Users\\user\\code-editor-pro> ');
        currentCommand = commandHistory[historyIndex];
        term.write(currentCommand);
      }
    } else if (ev.keyCode === 40) {
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++;
        term.write('\r' + ' '.repeat(33 + currentCommand.length) + '\r');
        term.write('C:\\Users\\user\\code-editor-pro> ');
        currentCommand = commandHistory[historyIndex];
        term.write(currentCommand);
      } else {
        historyIndex = commandHistory.length;
        term.write('\r' + ' '.repeat(33 + currentCommand.length) + '\r');
        term.write('C:\\Users\\user\\code-editor-pro> ');
        currentCommand = '';
      }
    } else if (!ev.ctrlKey && !ev.altKey && !ev.metaKey && char.length === 1) {
      currentCommand += char;
      term.write(char);
    }
  });
}

// Execute Commands
function executeCommand(cmd) {
  if (!cmd) return;
  
  const parts = cmd.toLowerCase().split(' ');
  const command = parts[0];
  
  switch(command) {
    case 'help':
      term.writeln('Available commands:');
      term.writeln('  dir          List files');
      term.writeln('  cls          Clear screen');
      term.writeln('  run          Run preview');
      term.writeln('  echo         Print text');
      term.writeln('  date         Show date');
      term.writeln('  time         Show time');
      break;
    case 'cls':
      term.clear();
      break;
    case 'dir':
      term.writeln(' Directory of C:\\Users\\user\\code-editor-pro');
      term.writeln('');
      Object.keys(FILES).forEach(f => {
        term.writeln(`  ${f}`);
      });
      break;
    case 'run':
      buildPreview();
      if (!document.getElementById('preview-container').classList.contains('show')) {
        togglePreview();
      }
      break;
    case 'echo':
      term.writeln(parts.slice(1).join(' '));
      break;
    case 'date':
      term.writeln(new Date().toLocaleDateString());
      break;
    case 'time':
      term.writeln(new Date().toLocaleTimeString());
      break;
    default:
      term.writeln(`'${command}' is not recognized as an internal or external command.`);
  }
}

// Folder Toggle
function toggleFolder(el) {
  el.classList.toggle('expanded');
}

// Panel Functions
function switchPanel(panel) {
  document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
  event.target.closest('.panel-tab').classList.add('active');
  
  if (panel === 'terminal') {
    document.getElementById('terminal-container').style.display = 'block';
    document.getElementById('console').style.display = 'none';
  } else if (panel === 'console') {
    document.getElementById('terminal-container').style.display = 'none';
    document.getElementById('console').style.display = 'block';
  }
}

function toggleBottomPanel() {
  document.getElementById('bottom-panel').classList.toggle('collapsed');
}

function closeBottomPanel() {
  document.getElementById('bottom-panel').classList.add('hidden');
}

// Sidebar Rendering
function renderSidebar() {
  const list = document.getElementById("fileList");
  list.innerHTML = Object.keys(FILES)
    .filter(f => !f.startsWith('editor-'))
    .map(name => 
      `<div class="file ${name===activeFile?'active':''}" data-name="${name}" onclick="switchFile('${name}')">
        ${getFileIcon(name)}
        <span>${name}</span>
      </div>`
    ).join('');
}

function renderTabs() {
  const tabs = document.getElementById("tabs");
  tabs.innerHTML = Object.keys(FILES).map(name =>
    `<div class="tab ${name===activeFile?'active':''}" onclick="switchFile('${name}')">
      ${getFileIcon(name)}
      <span>${name}</span>
      <span class="tab-close" onclick="event.stopPropagation(); deleteFile('${name}')">×</span>
    </div>`
  ).join('');
}

function switchFile(name) {
  activeFile = name;
  if (editor && models[name]) {
    editor.setModel(models[name]);
    updateStatusBar();
  }
  renderSidebar();
  renderTabs();
}

function deleteFile(name) {
  if (Object.keys(FILES).length <= 1) return;
  delete FILES[name];
  delete models[name];
  if (activeFile === name) {
    activeFile = Object.keys(FILES)[0];
    switchFile(activeFile);
  }
  renderSidebar();
  renderTabs();
}

function updateStatusBar() {
  if (!editor) return;
  const pos = editor.getPosition();
  currentLine = pos.lineNumber;
  currentCol = pos.column;
  document.querySelector('.status-right .status-item').textContent = `Ln ${currentLine}, Col ${currentCol}`;
}

function openModal() {
  document.getElementById("addModal").classList.add("show");
  document.getElementById("newFileName").focus();
}

function closeModal() {
  document.getElementById("addModal").classList.remove("show");
  document.getElementById("newFileName").value = "";
}

function addNewFile() {
  const name = document.getElementById("newFileName").value.trim();
  if (!name || FILES[name]) {
    closeModal();
    return;
  }
  
  FILES[name] = { path: name, type: getLang(name) };
  models[name] = monaco.editor.createModel("", getLang(name));
  switchFile(name);
  closeModal();
}

function togglePreview() {
  const container = document.getElementById("preview-container");
  container.classList.toggle("show");
  if (container.classList.contains("show")) buildPreview();
}

function buildPreview() {
  const html = models["index.html"]?.getValue() || "";
  const css = models["style.css"]?.getValue() || "";
  const js = models["script.js"]?.getValue() || "";

  const code = `${html}
<style>${css}</style>
<script>${js}<\/script>`;

  const blob = new Blob([code], { type:"text/html" });
  document.getElementById("preview").src = URL.createObjectURL(blob);
}

// Initialize Monaco
require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.34.0/min/vs" }});
require(["vs/editor/editor.main"], () => {
  const files = Object.keys(FILES);
  let loaded = 0;

  files.forEach(name => {
    fetch(FILES[name].path).then(r => r.text()).then(text => {
      models[name] = monaco.editor.createModel(text, FILES[name].type);
      loaded++;
      if (loaded === files.length) {
        editor = monaco.editor.create(document.getElementById("editor"), {
          model: models[activeFile],
          theme: "vs-dark",
          automaticLayout: true,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          scrollBeyondLastLine: false
        });

        editor.onDidChangeCursorPosition(updateStatusBar);
        editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter, buildPreview);
        
        renderSidebar();
        renderTabs();
        initTerminal();
        updateStatusBar();
      }
    }).catch(() => {
      models[name] = monaco.editor.createModel("", FILES[name].type);
      loaded++;
      if (loaded === files.length) {
        editor = monaco.editor.create(document.getElementById("editor"), {
          model: models[activeFile],
          theme: "vs-dark",
          automaticLayout: true,
          minimap: { enabled: false },
          fontSize: 14
        });
        renderSidebar();
        renderTabs();
        initTerminal();
      }
    });
  });
});

document.getElementById("newFileName")?.addEventListener("keypress", e => {
  if (e.key === "Enter") addNewFile();
});

document.getElementById("addModal")?.addEventListener("click", e => {
  if (e.target.id === "addModal") closeModal();
});