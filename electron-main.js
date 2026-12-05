// eslint-disable-next-line @typescript-eslint/no-require-imports
const { app, BrowserWindow, Menu, globalShortcut, shell, Notification } = require("electron");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");

const logFile = path.join(app.getPath("userData"), "electron-debug.log");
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

const BASE_ORIGIN =
  process.env.ELECTRON_BASE_ORIGIN ||
  (app.isPackaged ? "https://nurfinance.com" : "http://localhost:3000");

const ICON_PATH = path.join(__dirname, "public", "favicon.ico");
const APP_TITLE =
  "NUR Finance Sovereign Workstation v8.1 — Dual Bloomberg & Reuters/LSEG Engine • Cyber Defense • 3D Earth";

let mainWindow = null;
const secondaryWindows = new Set();

log(`[Electron] Starting NUR Finance Sovereign Workstation v8.1 (origin: ${BASE_ORIGIN})...`);

function sendViewCommand(win, view, splitView = null) {
  if (!win || win.isDestroyed()) return;
  const baseUrl = `${BASE_ORIGIN}/terminal`;
  const url = splitView ? `${baseUrl}?view=${view}&split=${splitView}` : `${baseUrl}?view=${view}`;
  win.loadURL(url).catch((e) => log("[Electron] Nav error:", e.message));
}

function spawnSecondaryMonitorWindow(initialView = "cyber-radar", titleSuffix = "Monitor #2 (NUR-SYNC-BUS)") {
  try {
    const secWin = new BrowserWindow({
      width: 1360,
      height: 860,
      minWidth: 960,
      minHeight: 640,
      title: `NUR Sovereign Workstation v8.1 — ${titleSuffix}`,
      icon: ICON_PATH,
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

    const url = `${BASE_ORIGIN}/terminal?view=${initialView}`;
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
      label: "🖥️ Multi-Monitor & Terminals",
      submenu: [
        {
          label: "Monitor #2 — 60 FPS Charts (BBG: GP / LSEG: CHART)",
          accelerator: "CmdOrCtrl+Shift+N",
          click: () => spawnSecondaryMonitorWindow("charts", "Monitor #2 — Charts (GP / CHART)"),
        },
        {
          label: "Monitor #2 — Dual CLI Shell (BBG & Reuters/LSEG Codes)",
          accelerator: "CmdOrCtrl+Shift+L",
          click: () => spawnSecondaryMonitorWindow("terminal", "Monitor #2 — Dual BBG + LSEG CLI"),
        },
        {
          label: "Monitor #2 — NUR-FCDS Cyber Defense Command (FCDS / DORA)",
          accelerator: "CmdOrCtrl+Shift+D",
          click: () => spawnSecondaryMonitorWindow("fcds-command", "Monitor #2 — NUR-FCDS Cyber Defense"),
        },
        {
          label: "Monitor #2 — 10 Sovereign Verticals (VERT)",
          accelerator: "CmdOrCtrl+Shift+V",
          click: () => spawnSecondaryMonitorWindow("sovereign-verticals", "Monitor #2 — 10 Sovereign Verticals"),
        },
        {
          label: "Monitor #2 — Global Cyber Warfare & BGP Radar (CYBER)",
          accelerator: "CmdOrCtrl+Shift+C",
          click: () => spawnSecondaryMonitorWindow("cyber-radar", "Monitor #2 — Cyber Warfare Radar"),
        },
        {
          label: "Monitor #2 — CTBTO Nuclear & Seismic Radar (NUKE)",
          accelerator: "CmdOrCtrl+Shift+U",
          click: () => spawnSecondaryMonitorWindow("nuclear-radar", "Monitor #2 — CTBTO Nuclear Radar"),
        },
        {
          label: "Monitor #2 — NUR Earth 3D Geopolitics (GEO / EARTH)",
          accelerator: "CmdOrCtrl+Shift+G",
          click: () => spawnSecondaryMonitorWindow("geopolitics", "Monitor #2 — NUR Earth 3D"),
        },
        {
          label: "Monitor #2 — 7-Region Live TV & Audio Briefing (/tv)",
          accelerator: "CmdOrCtrl+Shift+T",
          click: () => {
            const tvWin = new BrowserWindow({
              width: 1440,
              height: 900,
              title: "NUR Media — 7-Region Audio Briefing & Live TV Studio",
              icon: ICON_PATH,
              backgroundColor: "#05070e",
              autoHideMenuBar: false,
            });
            tvWin.loadURL(`${BASE_ORIGIN}/tv`);
            tvWin.focus();
          },
        },
        { type: "separator" },
        {
          label: "Full Screen Workstation",
          accelerator: "F11",
          click: () => {
            if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
          },
        },
        {
          label: "Reload Terminal",
          accelerator: "CmdOrCtrl+R",
          click: () => {
            if (mainWindow) mainWindow.reload();
          },
        },
        { type: "separator" },
        {
          label: "Exit",
          accelerator: "Alt+F4",
          click: () => app.quit(),
        },
      ],
    },
    {
      label: "⌨️ Dual Bloomberg ⟺ Reuters/LSEG Keys",
      submenu: [
        {
          label: "F2 — GP / CHART: 60 FPS Institutional Charts",
          accelerator: "F2",
          click: () => sendViewCommand(mainWindow, "charts"),
        },
        {
          label: "F3 — FA / FIN & DES / OV: Fundamentals & XBRL",
          accelerator: "F3",
          click: () => sendViewCommand(mainWindow, "fundamentals"),
        },
        {
          label: "F4 — OVME / OPTCHAIN: Options Chains & Greeks",
          accelerator: "F4",
          click: () => sendViewCommand(mainWindow, "options"),
        },
        {
          label: "F5 — GEO / EARTH: 3D Geopolitical & Straits Radar",
          accelerator: "F5",
          click: () => sendViewCommand(mainWindow, "geopolitics"),
        },
        {
          label: "F6 — EMSX / REDI: L2 Order Book (DOM) & Execution",
          accelerator: "F6",
          click: () => sendViewCommand(mainWindow, "oms-ems"),
        },
        { type: "separator" },
        {
          label: "F7 — DEBATE / COUNCIL: 4-Agent AI Investment Court",
          accelerator: "F7",
          click: () => sendViewCommand(mainWindow, "ai-debate"),
        },
        {
          label: "F8 — CYBER / FCDS: Cyber Warfare & EU DORA Defense",
          accelerator: "F8",
          click: () => sendViewCommand(mainWindow, "cyber-radar"),
        },
        {
          label: "F9 — NUKE / CTBTO: Nuclear Seismic & Radiation",
          accelerator: "F9",
          click: () => sendViewCommand(mainWindow, "nuclear-radar"),
        },
        {
          label: "F10 — WEI / MKT: World Indices & Global Markets",
          accelerator: "F10",
          click: () => sendViewCommand(mainWindow, "global-markets"),
        },
        {
          label: "F12 — BRIEFING / TOP & NEWS: Audio Desk & News Wire",
          accelerator: "F12",
          click: () => sendViewCommand(mainWindow, "briefing"),
        },
        { type: "separator" },
        {
          label: "TOP / NEWS — Institutional Real-Time News Wire",
          click: () => sendViewCommand(mainWindow, "news-feed"),
        },
        {
          label: "YCRV / YC — Sovereign Yield Curves (NSS)",
          click: () => sendViewCommand(mainWindow, "yield-curve"),
        },
        {
          label: "FXIP / FX — Cross-FX Matrix & Commodities",
          click: () => sendViewCommand(mainWindow, "currency-matrix"),
        },
        {
          label: "EQS / SCREEN — Multi-Factor Equity Screener",
          click: () => sendViewCommand(mainWindow, "screener"),
        },
        {
          label: "BQNT / CODEBOOK — Python & PineScript Quant IDE",
          click: () => sendViewCommand(mainWindow, "editor"),
        },
        {
          label: "CODES — Dual Bloomberg ⟺ Reuters CLI Shell",
          click: () => sendViewCommand(mainWindow, "terminal"),
        },
      ],
    },
    {
      label: "🛡️ Sovereign & Media",
      submenu: [
        {
          label: "10 Sovereign Verticals (VERT)",
          click: () => sendViewCommand(mainWindow, "sovereign-verticals"),
        },
        {
          label: "NUR-FCDS Financial Cyber Defense (FCDS / DORA)",
          click: () => sendViewCommand(mainWindow, "fcds-command"),
        },
        {
          label: "Omnichannel Media & 28-Ch Studio (SOCIAL)",
          click: () => sendViewCommand(mainWindow, "social-distribution"),
        },
        {
          label: "7-Rail Global Billing & License (PRICE)",
          click: () => sendViewCommand(mainWindow, "pricing"),
        },
        { type: "separator" },
        {
          label: "🔔 Show Morning Market Briefing Notification",
          click: () => notifyBriefingReady("MORNING"),
        },
      ],
    },
    {
      label: "🌐 Web & Portals",
      submenu: [
        {
          label: "Corporate Landing Page (/)",
          click: () => mainWindow && mainWindow.loadURL(`${BASE_ORIGIN}/`),
        },
        {
          label: "Sovereign Terminal (/terminal)",
          click: () => mainWindow && mainWindow.loadURL(`${BASE_ORIGIN}/terminal`),
        },
        {
          label: "3D Earth Standalone (/earth)",
          click: () => mainWindow && mainWindow.loadURL(`${BASE_ORIGIN}/earth`),
        },
        {
          label: "Live TV Studio (/tv)",
          click: () => mainWindow && mainWindow.loadURL(`${BASE_ORIGIN}/tv`),
        },
        {
          label: "Open in External Browser",
          click: () => shell.openExternal(`${BASE_ORIGIN}/terminal`),
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function loadWithRetry(win, url, retriesLeft = 15) {
  if (!win || win.isDestroyed()) return;
  win.loadURL(url).catch((err) => {
    log(`[Electron] Load failed (${retriesLeft} retries left):`, err.message);
    if (retriesLeft > 0) {
      setTimeout(() => loadWithRetry(win, url, retriesLeft - 1), 1500);
    }
  });
}

function createWindow() {
  try {
    log("[Electron] Initializing BrowserWindow...");
    mainWindow = new BrowserWindow({
      width: 1680,
      height: 980,
      minWidth: 1180,
      minHeight: 740,
      title: APP_TITLE,
      icon: ICON_PATH,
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

    const startUrl = process.env.ELECTRON_START_URL || `${BASE_ORIGIN}/terminal`;
    log("[Electron] Loading URL:", startUrl);

    mainWindow.webContents.on("did-finish-load", () => {
      log("[Electron] did-finish-load successfully");
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setTitle(APP_TITLE);
      }
    });

    loadWithRetry(mainWindow, startUrl, 15);

    mainWindow.maximize();
    mainWindow.show();
    mainWindow.focus();

    mainWindow.on("closed", () => {
      log("[Electron] MainWindow closed.");
      mainWindow = null;
    });
  } catch (err) {
    log("[Electron] Fatal error in createWindow:", err.stack || err);
  }
}

function notifyBriefingReady(edition = "MORNING") {
  try {
    if (!Notification.isSupported()) return;
    const isMorning = edition === "MORNING";
    const n = new Notification({
      title: isMorning
        ? "🎙️ NUR Finance — Morning Market Briefing Ready"
        : "🎙️ NUR Finance — Market Close Briefing Ready",
      body: "7 Sovereign Regions and Central Bank analysis ready with neural audio synthesis. Click to listen.",
      icon: ICON_PATH,
    });
    n.on("click", () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
        sendViewCommand(mainWindow, "briefing");
      }
    });
    n.show();
  } catch (err) {
    log("[Electron] Notification error:", err.message);
  }
}

app.whenReady()
  .then(() => {
    log("[Electron] app.whenReady resolved.");
    buildSovereignMenu();
    createWindow();

    try {
      globalShortcut.register("CommandOrControl+Shift+N", () => {
        spawnSecondaryMonitorWindow("charts", "Monitor #2 — Charts (GP / CHART)");
      });
      globalShortcut.register("CommandOrControl+Shift+B", () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
          sendViewCommand(mainWindow, "briefing");
        }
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
