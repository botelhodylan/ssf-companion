const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ssfDesktop", {
  getAppVersion: () => ipcRenderer.invoke("app:version"),
  calculatePobBuild: (input) => ipcRenderer.invoke("pob:calculate", { input }),
  openBuildFile: () => ipcRenderer.invoke("build:open-file"),
  openPassiveTreeDataFile: () => ipcRenderer.invoke("tree:open-file"),
  openAtlasTreeFile: () => ipcRenderer.invoke("atlas:open-file"),
  openFilterFile: () => ipcRenderer.invoke("filter:open-file"),
  openFilterBladeOptionsFile: () => ipcRenderer.invoke("filterblade-options:open-file"),
  fetchBuildUrl: (url, contact) => ipcRenderer.invoke("build:fetch-url", { url, contact }),
  saveExport: (name, content, format) => ipcRenderer.invoke("export:save", { name, content, format }),
  openTrustedLink: (url) => ipcRenderer.invoke("external:open-trusted", url),
});
