// eslint-disable-next-line @typescript-eslint/no-require-imports
const { app, BrowserWindow, Menu, globalShortcut, shell } = require("electron");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");

const logFile = path.join(__dirname, "electron-debug.log");
function log(...args) {
  const line = `[${new Date().toISOString()}] ${args.join(" ")}\n`;
  try {
    fs.appendFileSync(logFile, line);
  } catch {}
  console.log(...args);
}

process.on("uncaughtException", (err) => {
  log("[CRASH] uncaughtException:", err.stack || err);
});
process.on("unhandledRejection", (reason) => {
  log("[CRASH] unhandledRejection:", reason);
});

let mainWindow = null;
const secondaryWindows = new Set();

log("[Electron] Starting NUR Finance Sovereign Workstation v5.0...");

function sendViewCommand(win, view, splitView = null) {
  if (!win || win.isDestroyed()) return;
  const baseUrl = "http://localhost:3000/terminal/pro";
  const url = splitView ? `${baseUrl}?view=${view}&split=${splitView}` : `${baseUrl}?view=${view}`;
  win.loadURL(url).catch((e) => log("[Electron] Nav error:", e.message));
}

function spawnSecondaryMonitorWindow(initialView = "cyber-radar", titleSuffix = "Monitör #2 (NUR-SYNC-BUS)") {
  try {
    const secWin = new BrowserWindow({
      width: 1360,
      height: 860,
      minWidth: 960,
      minHeight: 640,
      title: `NUR Sovereign Workstation v5.0 — ${titleSuffix}`,
      icon: path.join(__dirname, "public", "favicon.ico"),
      backgroundColor: "#06080f",
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true,
      },
      autoHideMenuBar: false,
      frame: true,
      show: true,
    });

    const url = `http://localhost:3000/terminal/pro?view=${initialView}`;
    secWin.loadURL(url).catch((err) => log("[Electron] Secondary load error:", err.message));
    secWin.focus();

    secondaryWindows.add(secWin);
    secWin.on("closed", () => {
      secondaryWindows.delete(secWin);
    });
  } catch (err) {
    log("[Electron] Failed to spawn secondary window:", err.message);
  }
}

function buildSovereignMenu() {
  const template = [
    {
      label: "🖥️ Çoklu-Monitör & Masaüstü",
      submenu: [
        {
          label: "Yeni Senkronize Monitör Penceresi Aç (NUR-SYNC-BUS)",
          accelerator: "CmdOrCtrl+Shift+N",
          click: () => spawnSecondaryMonitorWindow("charts", "Monitör #2 — 60 FPS Grafik & DOM"),
        },
        {
          label: "2. Ekranda Siber Savaş & BGP Radarını Aç (CYBER)",
          accelerator: "CmdOrCtrl+Shift+C",
          click: () => spawnSecondaryMonitorWindow("cyber-radar", "Monitör #2 — Küresel Siber Savaş Radarı"),
        },
        {
          label: "2. Ekranda CTBTO Nükleer & Sismik Radarı Aç (NUKE)",
          accelerator: "CmdOrCtrl+Shift+U",
          click: () => spawnSecondaryMonitorWindow("nuclear-radar", "Monitör #2 — CTBTO Nükleer & EMP Radarı"),
        },
        {
          label: "2. Ekranda NUR Earth 3D Küresel Çatışma & Boğazlar Radarı Aç (GEO)",
          accelerator: "CmdOrCtrl+Shift+G",
          click: () => spawnSecondaryMonitorWindow("geopolitics", "Monitör #2 — NUR Earth 3D & Boğazlar Radarı"),
        },
        {
          label: "2. Ekranda 7/24 Canlı AI Finans TV Yayını Aç (15 Kanal & Spikere Sor)",
          accelerator: "CmdOrCtrl+Shift+T",
          click: () => {
            const tvWin = new BrowserWindow({
              width: 1440,
              height: 900,
              title: "NUR Media Empire v6.0 — 15 Küresel Kanal, Canlı Spiker Soru-Cevap & Video Fabrikası",
              icon: path.join(__dirname, "public", "favicon.ico"),
              backgroundColor: "#05070e",
              autoHideMenuBar: false,
            });
            tvWin.loadURL("http://localhost:3000/tv");
            tvWin.focus();
          },
        },
        { type: "separator" },
        {
          label: "Tam Ekran Modu (Bloomberg Workstation)",
          accelerator: "F11",
          click: () => {
            if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
          },
        },
        {
          label: "Yenile (Hard Reload)",
          accelerator: "CmdOrCtrl+R",
          click: () => {
            if (mainWindow) mainWindow.reload();
          },
        },
        { type: "separator" },
        {
          label: "Çıkış",
          accelerator: "Alt+F4",
          click: () => app.quit(),
        },
      ],
    },
    {
      label: "⌨️ Bloomberg & NUR Fonksiyon Tuşları (F2-F10)",
      submenu: [
        {
          label: "F2 — GP: 60 FPS Kurumsal Grafik",
          accelerator: "F2",
          click: () => sendViewCommand(mainWindow, "charts"),
        },
        {
          label: "F3 — FA: SEC EDGAR XBRL Bilanço & Çarpanlar",
          accelerator: "F3",
          click: () => sendViewCommand(mainWindow, "fundamentals"),
        },
        {
          label: "F4 — OVME: Opsiyon Zinciri & SVI Volatilite Yüzeyi",
          accelerator: "F4",
          click: () => sendViewCommand(mainWindow, "options"),
        },
        {
          label: "F5 — GEO: NUR Earth 3D (Küresel Çatışma, Nükleer & Boğazlar Radar)",
          accelerator: "F5",
          click: () => sendViewCommand(mainWindow, "geopolitics"),
        },
        {
          label: "F6 — EMSX: L2 Emir Defteri (DOM) & Çoklu-Broker DMA",
          accelerator: "F6",
          click: () => sendViewCommand(mainWindow, "oms-ems"),
        },
        { type: "separator" },
        {
          label: "F7 — DEBATE: 4-Ajanlı Münazara Mahkemesi (NUR-Council)",
          accelerator: "F7",
          click: () => sendViewCommand(mainWindow, "ai-debate"),
        },
        {
          label: "F8 — CYBER: Küresel Siber Savaş, BGP & 0-Day Radarı",
          accelerator: "F8",
          click: () => sendViewCommand(mainWindow, "cyber-radar"),
        },
        {
          label: "F9 — NUKE: CTBTO Nükleer Sismik, Radyasyon & NUKEMAP",
          accelerator: "F9",
          click: () => sendViewCommand(mainWindow, "nuclear-radar"),
        },
        {
          label: "F10 — GEN: Sıfırdan Ekran Kodlayan Generative UI",
          accelerator: "F10",
          click: () => sendViewCommand(mainWindow, "gen-ui"),
        },
        {
          label: "FORENSIC: Beneish M-Score Hile Tespiti & Kriz Zaman Makinesi",
          click: () => sendViewCommand(mainWindow, "forensic-quant"),
        },
      ],
    },
    {
      label: "⚡ DePIN Atıl GPU & Bedava NUR AI Ağı",
      submenu: [
        {
          label: "🟢 DePIN P2P AI Çıkarım Düğümü: AKTİF ($0.00 Bedava AI + $NUR Ödülü)",
          click: () => sendViewCommand(mainWindow, "depin-miner"),
        },
        {
          label: "🧠 Yerel Ollama / WebGPU Hibrit AI Köprüsü: BAĞLI (127.0.0.1:11434)",
          click: () => sendViewCommand(mainWindow, "ai-debate"),
        },
        {
          label: "🪙 $NUR Coin Hazine & Staking Kasası",
          click: () => sendViewCommand(mainWindow, "nur-coin-vault"),
        },
      ],
    },
    {
      label: "🌐 Web & Canlı TV",
      submenu: [
        {
          label: "Ana Web Portalını Aç (Landing Page)",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/"),
        },
        {
          label: "Free Web Terminal Görünümü",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/terminal/free"),
        },
        {
          label: "Pro 38-Panel Terminal Görünümü",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/terminal/pro"),
        },
        {
          label: "Harici Tarayıcıda Aç",
          click: () => shell.openExternal("http://localhost:3000/terminal/pro"),
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createWindow() {
  try {
    log("[Electron] Initializing BrowserWindow...");
    mainWindow = new BrowserWindow({
      width: 1680,
      height: 980,
      minWidth: 1280,
      minHeight: 800,
      title: "NUR Finance Sovereign Workstation v5.0 — Bedava 5-Beyinli NUR AI • Siber & Nükleer Radar • DePIN GPU Düğümü",
      icon: path.join(__dirname, "public", "favicon.ico"),
      backgroundColor: "#06080f",
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true,
      },
      autoHideMenuBar: false,
      frame: true,
      show: true,
    });

    const startUrl = process.env.ELECTRON_START_URL || "http://localhost:3000/terminal/pro?view=geopolitics";
    log("[Electron] Loading URL:", startUrl);

    mainWindow.webContents.on("did-finish-load", () => {
      log("[Electron] did-finish-load successfully");
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setTitle(
          "NUR Finance Sovereign Workstation v5.0 — Bedava 5-Beyinli NUR AI • Siber & Nükleer Radar • DePIN GPU Düğümü"
        );
      }
    });

    mainWindow.loadURL(startUrl).catch((err) => {
      log("[Electron] Initial load failed, retrying in 2s:", err.message);
      setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.loadURL(startUrl);
        }
      }, 2000);
    });

    mainWindow.maximize();
    mainWindow.show();
    mainWindow.focus();
    // Briefly bring window to top of desktop so the user sees it immediately
    mainWindow.setAlwaysOnTop(true);
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setAlwaysOnTop(false);
      }
    }, 2500);

    mainWindow.on("closed", () => {
      log("[Electron] MainWindow closed.");
      mainWindow = null;
    });

    log("[Electron] BrowserWindow initialized successfully.");
  } catch (err) {
    log("[Electron] Fatal error in createWindow:", err.stack || err);
  }
}

app.whenReady()
  .then(() => {
    log("[Electron] app.whenReady resolved.");
    buildSovereignMenu();
    createWindow();

    try {
      globalShortcut.register("CommandOrControl+Shift+N", () => {
        spawnSecondaryMonitorWindow("cyber-radar", "Monitör #2 (NUR-SYNC-BUS)");
      });
    } catch (err) {
      log("[Electron] Global shortcut registration failed:", err);
    }
  })
  .catch((err) => {
    log("[Electron] app.whenReady rejected:", err.stack || err);
  });

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
