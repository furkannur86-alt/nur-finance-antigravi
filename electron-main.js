// eslint-disable-next-line @typescript-eslint/no-require-imports
const { app, BrowserWindow, Menu, globalShortcut } = require("electron");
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

log("[Electron] Starting main process...");

function createWindow() {
  try {
    log("[Electron] Initializing BrowserWindow...");
    mainWindow = new BrowserWindow({
      width: 1600,
      height: 950,
      minWidth: 1280,
      minHeight: 800,
      title: "NUR Finance Bloomberg & Reuters Desktop Terminal",
      icon: path.join(__dirname, "public", "favicon.ico"),
      backgroundColor: "#07090e",
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true,
      },
      autoHideMenuBar: true,
      frame: true,
      show: true,
    });

    const startUrl = process.env.ELECTRON_START_URL || "http://localhost:3000/terminal/pro";
    log("[Electron] Loading URL:", startUrl);

    mainWindow.webContents.on("did-finish-load", () => {
      log("[Electron] did-finish-load successfully");
    });
    mainWindow.webContents.on("did-fail-load", (event, errorCode, errorDescription) => {
      log("[Electron] did-fail-load:", errorCode, errorDescription);
    });
    mainWindow.webContents.on("render-process-gone", (event, details) => {
      log("[Electron] render-process-gone:", JSON.stringify(details));
    });

    mainWindow.loadURL(startUrl).catch((err) => {
      log("[Electron] Initial load failed, retrying in 2s:", err.message);
      setTimeout(() => {
        mainWindow && mainWindow.loadURL(startUrl);
      }, 2000);
    });

    mainWindow.maximize();

    mainWindow.on("closed", () => {
      log("[Electron] MainWindow closed.");
      mainWindow = null;
    });

    log("[Electron] BrowserWindow initialized successfully.");
  } catch (err) {
    log("[Electron] Fatal error in createWindow:", err.stack || err);
  }
}

app.whenReady().then(() => {
  log("[Electron] app.whenReady resolved.");
  createWindow();

  try {
    globalShortcut.register("F11", () => {
      if (mainWindow) {
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    });
  } catch (err) {
    log("[Electron] Global shortcut registration failed:", err);
  }

  Menu.setApplicationMenu(null);
}).catch((err) => {
  log("[Electron] app.whenReady rejected:", err.stack || err);
});

app.on("window-all-closed", () => {
  log("[Electron] All windows closed event triggered. platform:", process.platform);
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("quit", (event, exitCode) => {
  log("[Electron] app quit event triggered with code:", exitCode);
});
