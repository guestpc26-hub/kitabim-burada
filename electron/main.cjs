const { app, BrowserWindow, ipcMain, session } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
};

let staticServer = null;

function startDistServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = (req.url || '/').split('?')[0];
      let relPath = decodeURIComponent(reqUrl === '/' ? '/index.html' : reqUrl);
      let filePath = path.join(distDir, relPath);

      if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      fs.createReadStream(filePath).pipe(res);
    });

    const tryListen = (port) => {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && port < 45799) {
          tryListen(port + 1);
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => {
        staticServer = server;
        resolve(`http://127.0.0.1:${port}`);
      });
    };

    tryListen(45781);
  });
}

async function createWindow() {
  const distDir = path.join(__dirname, '..', 'dist');
  let startUrl = null;
  try {
    startUrl = await startDistServer(distDir);
  } catch {
    startUrl = null;
  }

  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    title: 'Kitabım Burada',
    autoHideMenuBar: true,
    backgroundColor: '#020617',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (startUrl) {
    await win.loadURL(startUrl);
  } else {
    await win.loadFile(path.join(distDir, 'index.html'));
  }
}

ipcMain.handle('tts:synthesizeEdge', async (_event, { text, neuralVoice, pitchHz, ratePercent }) => {
  const tts = new MsEdgeTTS();
  try {
    const voiceName = neuralVoice || 'tr-TR-AhmetNeural';
    await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const prosody = {};
    if (pitchHz && pitchHz !== '0Hz') prosody.pitch = pitchHz;
    if (ratePercent && ratePercent !== '0%') prosody.rate = ratePercent;

    const { audioStream } = tts.toStream(String(text || '').slice(0, 600), prosody);
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const buf = Buffer.concat(chunks);
    return buf.length > 100 ? new Uint8Array(buf) : null;
  } catch {
    return null;
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore close error
    }
  }
});

ipcMain.handle('tts:fetchAudio', async (_event, { text, lang }) => {
  try {
    const tl = encodeURIComponent(lang || 'tr');
    const q = encodeURIComponent(String(text || '').slice(0, 190));
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${q}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/'
      }
    });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
});

ipcMain.handle('web:fetchUrl', async (_event, { url }) => {
  try {
    const parsed = new URL(String(url || '').trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Yalnızca http:// ve https:// bağlantıları desteklenir.' };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(parsed.toString(), {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/pdf,text/plain,*/*'
      }
    });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status} hatası` };
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const ab = await res.arrayBuffer();
    const bytes = new Uint8Array(ab);
    const looksLikePdf =
      contentType.includes('application/pdf') ||
      parsed.pathname.toLowerCase().endsWith('.pdf') ||
      (bytes.length > 4 &&
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46);

    if (looksLikePdf) {
      return {
        ok: true,
        contentType: contentType || 'application/pdf',
        finalUrl: res.url || parsed.toString(),
        isBinary: true,
        base64: Buffer.from(bytes).toString('base64')
      };
    }

    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    return {
      ok: true,
      contentType: contentType || 'text/html',
      finalUrl: res.url || parsed.toString(),
      isBinary: false,
      text
    };
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : 'Bağlantı taranamadı'
    };
  }
});

app.whenReady().then(() => {
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    if (permission === 'media' || permission === 'audioCapture' || permission === 'microphone') {
      return true;
    }
    return true;
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'media' || permission === 'audioCapture' || permission === 'microphone') {
      callback(true);
      return;
    }
    callback(true);
  });

  if (typeof session.defaultSession.setDevicePermissionHandler === 'function') {
    session.defaultSession.setDevicePermissionHandler(() => true);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (staticServer) {
    try {
      staticServer.close();
    } catch {
      // Ignore
    }
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
