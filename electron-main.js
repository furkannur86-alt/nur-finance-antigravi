// eslint-disable-next-line @typescript-eslint/no-require-imports
const { app, BrowserWindow, Menu, globalShortcut, shell, Notification } = require("electron");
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

function spawnSecondaryMonitorWindow(initialView = "cyber-radar", titleSuffix = "Monitor #2 (NUR-SYNC-BUS)") {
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
      label: "🖥️ Multi-Monitor & Desktop",
      submenu: [
        {
          label: "Open Synchronized Monitor Window (NUR-SYNC-BUS)",
          accelerator: "CmdOrCtrl+Shift+N",
          click: () => spawnSecondaryMonitorWindow("charts", "Monitor #2 — 60 FPS Charts & DOM"),
        },
        {
          label: "Open Cyber Warfare & BGP Radar on Secondary Display (CYBER)",
          accelerator: "CmdOrCtrl+Shift+C",
          click: () => spawnSecondaryMonitorWindow("cyber-radar", "Monitor #2 — Global Cyber Warfare Radar"),
        },
        {
          label: "Open CTBTO Nuclear & Seismic Radar on Secondary Display (NUKE)",
          accelerator: "CmdOrCtrl+Shift+U",
          click: () => spawnSecondaryMonitorWindow("nuclear-radar", "Monitor #2 — CTBTO Nuclear & EMP Radar"),
        },
        {
          label: "Open NUR Earth 3D Geopolitical Radar on Secondary Display (GEO)",
          accelerator: "CmdOrCtrl+Shift+G",
          click: () => spawnSecondaryMonitorWindow("geopolitics", "Monitor #2 — NUR Earth 3D & Maritime Chokepoints"),
        },
        {
          label: "Open 7-Region Audio Briefing & Studio on Secondary Display (BRIEFING)",
          accelerator: "CmdOrCtrl+Shift+T",
          click: () => {
            const tvWin = new BrowserWindow({
              width: 1440,
              height: 900,
              title: "NUR Media — 7-Region Audio Briefing & WebGL Studio",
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
          label: "Full Screen Mode (Bloomberg Workstation)",
          accelerator: "F11",
          click: () => {
            if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
          },
        },
        {
          label: "Reload (Hard Reload)",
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
      label: "⌨️ Bloomberg & NUR Function Keys (F2-F12)",
      submenu: [
        {
          label: "F2 — GP: 60 FPS Institutional Charts",
          accelerator: "F2",
          click: () => sendViewCommand(mainWindow, "charts"),
        },
        {
          label: "F3 — FA: SEC EDGAR XBRL Financials & Ratios",
          accelerator: "F3",
          click: () => sendViewCommand(mainWindow, "fundamentals"),
        },
        {
          label: "F4 — OVME: Options Chains & SVI Volatility Surface",
          accelerator: "F4",
          click: () => sendViewCommand(mainWindow, "options"),
        },
        {
          label: "F5 — GEO: NUR Earth 3D (Conflicts, Nuclear & Chokepoints)",
          accelerator: "F5",
          click: () => sendViewCommand(mainWindow, "geopolitics"),
        },
        {
          label: "F6 — EMSX: L2 Order Book (DOM) & Multi-Broker DMA",
          accelerator: "F6",
          click: () => sendViewCommand(mainWindow, "oms-ems"),
        },
        { type: "separator" },
        {
          label: "F7 — DEBATE: 4-Agent Debate Council (NUR-Council)",
          accelerator: "F7",
          click: () => sendViewCommand(mainWindow, "ai-debate"),
        },
        {
          label: "F8 — CYBER: Global Cyber Warfare, BGP & 0-Day Radar",
          accelerator: "F8",
          click: () => sendViewCommand(mainWindow, "cyber-radar"),
        },
        {
          label: "F9 — NUKE: CTBTO Nuclear Seismic, Radiation & NUKEMAP",
          accelerator: "F9",
          click: () => sendViewCommand(mainWindow, "nuclear-radar"),
        },
        {
          label: "F10 — GEN: Real-Time Generative UI Synthesizer",
          accelerator: "F10",
          click: () => sendViewCommand(mainWindow, "gen-ui"),
        },
        {
          label: "F12 — BRIEFING: 7-Region Neural Audio Briefing",
          accelerator: "F12",
          click: () => sendViewCommand(mainWindow, "briefing"),
        },
        {
          label: "DESK: Global Sovereign Regional Desks (7 Regions)",
          click: () => sendViewCommand(mainWindow, "sovereign-desk"),
        },
        {
          label: "FORENSIC: Beneish M-Score Detection & Forensic Replay",
          click: () => sendViewCommand(mainWindow, "forensic-quant"),
        },
      ],
    },
    {
      label: "⚡ DePIN GPU & Sovereign AI Network",
      submenu: [
        {
          label: "🟢 DePIN P2P Inference Node: ACTIVE (Zero-Cost AI + NCC Rewards)",
          click: () => sendViewCommand(mainWindow, "depin-miner"),
        },
        {
          label: "🧠 Local Ollama / WebGPU Hybrid AI Bridge: CONNECTED (127.0.0.1:11434)",
          click: () => sendViewCommand(mainWindow, "ai-debate"),
        },
        {
          label: "⚡ NCC Discount Credit Vault (PSD2 Art. 3(k) Closed-Loop)",
          click: () => sendViewCommand(mainWindow, "nur-coin-vault"),
        },
        { type: "separator" },
        {
          label: "🔔 Show Morning Market Briefing Notification",
          click: () => notifyBriefingReady("MORNING"),
        },
      ],
    },
    {
      label: "🌐 Web & Live TV",
      submenu: [
        {
          label: "Open Main Web Portal (Landing Page)",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/"),
        },
        {
          label: "Free Web Terminal View",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/terminal/free"),
        },
        {
          label: "Pro Sovereign Terminal View",
          click: () => mainWindow && mainWindow.loadURL("http://localhost:3000/terminal/pro"),
        },
        {
          label: "Open in External Browser",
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
      title: "NUR Finance Sovereign Workstation v5.0 — 5-Engine Sovereign AI • Cyber & Nuclear Radar • DePIN Node",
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
          "NUR Finance Sovereign Workstation v5.0 — 5-Engine Sovereign AI • Cyber & Nuclear Radar • DePIN Node"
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

function notifyBriefingReady(edition = "MORNING") {
  try {
    if (!Notification.isSupported()) return;
    const isMorning = edition === "MORNING";
    const n = new Notification({
      title: isMorning
        ? "🎙️ NUR Finance — Morning Market Briefing Ready"
        : "🎙️ NUR Finance — Market Close Briefing Ready",
      body: "7 Sovereign Regions and Central Bank analysis ready with neural audio synthesis. Click to listen.",
      icon: path.join(__dirname, "public", "favicon.ico"),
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
        spawnSecondaryMonitorWindow("cyber-radar", "Monitor #2 (NUR-SYNC-BUS)");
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
