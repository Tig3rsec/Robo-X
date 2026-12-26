// popup.js

let collected200Urls = [];

document.addEventListener('DOMContentLoaded', async function () {
  const domainInput = document.getElementById('domain');
  const resultsDiv = document.getElementById('results');
  const resultsContent = document.getElementById('resultsContent');
  const btnText = document.getElementById('btnText');
  const progressFill = document.getElementById('progressFill');
  const saveCheckbox = document.getElementById('saveResults');
  const totalDirs = document.getElementById('totalDirs');
  const accessibleDirs = document.getElementById('accessibleDirs');
  const scanTime = document.getElementById('scanTime');
  const stats = document.getElementById('stats');
  const scanBtn = document.getElementById('scanBtn');
  const full200List = document.getElementById('full200List');
  const clearBtn = document.getElementById('clearBtn');

  // Add "OPEN ALL" button inside FULL 200 RESULTS tab
  const openAllBtn = document.createElement('button');
  openAllBtn.textContent = 'OPEN ALL LIVE URLS';
  openAllBtn.className = 'btn';
  openAllBtn.style.marginTop = '10px';
  openAllBtn.addEventListener('click', () => {
    collected200Urls.forEach(url => chrome.tabs.create({ url }));
  });
  full200List.parentElement.appendChild(openAllBtn);

  // Footer with your social media
  const footer = document.createElement('div');
  footer.className = 'footer-links';
  footer.innerHTML = `
    <hr style="border-color:#0f0;">
    <div style="color:#0f0; text-align:center; font-size:12px; margin-top:10px;">
      Created by <b>D4RK TIG3R</b>
    </div>
    <div style="text-align:center; margin-top:5px;">
      <a href="https://github.com/D4RKTIG3R" target="_blank" style="color:#f44; margin:0 6px">GitHub</a>
      <a href="https://twitter.com/D4RKTIG3R" target="_blank" style="color:#f44; margin:0 6px">Twitter</a>
      <a href="https://bugcrowd.com/D4RKTIG3R" target="_blank" style="color:#f44; margin:0 6px">BugCrowd</a>
      <a href="https://hackerone.com/D4RKTIG3R" target="_blank" style="color:#f44; margin:0 6px">HackerOne</a>
    </div>
  `;
  document.body.appendChild(footer);

  // Tab switching logic
  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });

  // Clear
  clearBtn.addEventListener('click', () => {
    resultsContent.innerHTML = '';
    full200List.innerHTML = '';
    resultsDiv.style.display = 'none';
    stats.style.display = 'none';
    totalDirs.textContent = '0';
    accessibleDirs.textContent = '0';
    scanTime.textContent = '0s';
    progressFill.style.width = '0%';
    collected200Urls = [];
  });

  scanBtn.addEventListener('click', startScan);

  // Auto-load active tab
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      const url = new URL(tab.url);
      domainInput.value = url.hostname;
      startScan();
    }
  } catch (err) {
    console.warn('Unable to get active tab:', err);
  }

  // Main scan logic
  async function startScan() {
    const domain = domainInput.value.trim();
    if (!domain) return;

    const robotsUrl = `https://${domain}/robots.txt`;
    resultsDiv.style.display = 'block';
    resultsContent.innerHTML = `📡 Scanning robots.txt from <b>${domain}</b>...\n`;
    btnText.textContent = 'SCANNING...';
    progressFill.style.width = '0%';
    full200List.innerHTML = '';
    collected200Urls = [];

    const startTime = Date.now();
    let total = 0, accessible = 0;

    try {
      const res = await fetch(robotsUrl);
      const text = await res.text();

      resultsContent.innerHTML += `<pre style="color:#999">${text.slice(0, 300)}...</pre>\n`;

      const disallowed = [];
      text.split('\n').forEach(line => {
        const match = line.match(/^Disallow:\s*(\/[\S]*)/i);
        if (match && match[1]) {
          disallowed.push(match[1].trim());
        }
      });

      total = disallowed.length;
      totalDirs.textContent = total;

      for (let i = 0; i < disallowed.length; i++) {
        const path = disallowed[i];
        const fullUrl = `https://${domain}${path}`;
        let code = 0;

        try {
          const r = await fetch(fullUrl, { method: 'HEAD' });
          code = r.status;
        } catch {
          code = 'ERR';
        }

        const color = code === 200 ? 'lime' : code === 403 ? 'orange' : code === 404 ? '#999' : 'red';
        resultsContent.innerHTML += `
          <div><span class="path">📂 ${path}</span> <span class="status" style="color:${color}">→ ${code}</span></div>
        `;

        if (code === 200) {
          accessible++;
          collected200Urls.push(fullUrl);
          const link = document.createElement('div');
          link.innerHTML = `🔗 <a href="${fullUrl}" target="_blank" style="color:#0f0">${fullUrl}</a>`;
          full200List.appendChild(link);
        }

        progressFill.style.width = `${((i + 1) / total) * 100}%`;
      }

      accessibleDirs.textContent = accessible;
      scanTime.textContent = ((Date.now() - startTime) / 1000).toFixed(1) + 's';
      stats.style.display = 'block';

      if (saveCheckbox.checked) {
        const blob = new Blob([resultsContent.innerText], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `robots_${domain}.txt`;
        a.click();
      }
    } catch (err) {
      resultsContent.innerHTML += `❌ <span style="color:red">Failed to fetch robots.txt</span>\n`;
    }

    btnText.textContent = 'INITIATE SCAN';
  }
});
