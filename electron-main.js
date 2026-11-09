// eslint-disable-next-line @typescript-eslint/no-require-imports
const { app, BrowserWindow, Menu, globalShortcut } = require("electron");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path");

let mainWindow = null;

console.log("[Electron] Starting main process...");

function createWindow() {
  try {
    console.log("[Electron] Initializing BrowserWindow...");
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
    console.log("[Electron] Loading URL:", startUrl);

    mainWindow.loadURL(startUrl).catch((err) => {
      console.warn("[Electron] Initial load failed, retrying in 2s:", err.message);
      setTimeout(() => {
        mainWindow && mainWindow.loadURL(startUrl);
      }, 2000);
    });

    mainWindow.maximize();

    mainWindow.on("closed", () => {
      console.log("[Electron] MainWindow closed.");
      mainWindow = null;
    });

    console.log("[Electron] BrowserWindow initialized successfully.");
  } catch (err) {
    console.error("[Electron] Fatal error in createWindow:", err);
  }
}

app.whenReady().then(() => {
  console.log("[Electron] app.whenReady resolved.");
  createWindow();

  try {
    globalShortcut.register("F11", () => {
      if (mainWindow) {
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    });
  } catch (err) {
    console.warn("[Electron] Global shortcut registration failed:", err);
  }

  Menu.setApplicationMenu(null);
}).catch((err) => {
  console.error("[Electron] app.whenReady rejected:", err);
});

app.on("window-all-closed", () => {
  console.log("[Electron] All windows closed.");
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});
