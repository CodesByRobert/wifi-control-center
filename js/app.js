const STORAGE_KEY = "wificontrol.devices.v1";
const CATEGORY = {
  phone: ["▯", "Celular"], tv: ["▣", "Televisor"], computer: ["▤", "Computador"],
  laptop: ["▱", "Portátil"], tablet: ["▯", "Tablet"], console: ["◈", "Consola"],
  camera: ["◎", "Cámara"], speaker: ["♫", "Altavoz inteligente"],
  smart: ["⌘", "Dispositivo inteligente"], unknown: ["?", "Desconocido"]
};

const $ = (selector) => document.querySelector(selector);
const views = [...document.querySelectorAll(".view")];
const navItems = [...document.querySelectorAll(".nav-item")];
let devices = loadDevices();
let toastTimer;

function loadDevices() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveDevices() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
  renderDevices();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function navigate(viewName) {
  const target = document.getElementById(`view-${viewName}`);
  if (!target) return;
  views.forEach((view) => view.classList.toggle("active", view === target));
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === viewName));
  if (location.hash !== `#${viewName}`) history.replaceState(null, "", `#${viewName}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderDevices() {
  $("#device-count").textContent = String(devices.length);
  $("#inventory-count").textContent = String(devices.length);
  const list = $("#device-list");
  if (!devices.length) {
    list.innerHTML = '<div class="empty-state"><span class="empty-icon">▦</span><strong>Aún no hay dispositivos</strong><p>Añade los equipos que quieras tener organizados en tu inventario local.</p><button class="secondary-button" id="empty-add" type="button">Añadir primer dispositivo</button></div>';
    $("#empty-add").addEventListener("click", openDeviceDialog);
    return;
  }
  list.replaceChildren();
  devices.forEach((device) => {
    const [symbol, categoryName] = CATEGORY[device.category] || CATEGORY.unknown;
    const row = document.createElement("article");
    row.className = "device-row";
    const avatar = document.createElement("span");
    avatar.className = "device-avatar";
    avatar.textContent = symbol;
    const meta = document.createElement("div");
    meta.className = "device-meta";
    const name = document.createElement("strong");
    name.textContent = device.name;
    const detail = document.createElement("small");
    detail.textContent = device.ip ? `${categoryName} · ${device.ip} · Registro manual` : `${categoryName} · Registro manual`;
    meta.append(name, detail);
    const remove = document.createElement("button");
    remove.className = "device-remove";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Eliminar ${device.name}`);
    remove.addEventListener("click", () => {
      if (!confirm(`¿Eliminar "${device.name}" del inventario local?`)) return;
      devices = devices.filter((item) => item.id !== device.id);
      saveDevices();
      showToast("Dispositivo eliminado");
    });
    row.append(avatar, meta, remove);
    list.append(row);
  });
}

function openDeviceDialog() {
  $("#device-dialog").showModal();
}

function addDevice(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const ip = String(data.get("ip") || "").trim();
  if (!name) return;
  if (ip && !/^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/.test(ip)) {
    showToast("Revisa el formato de la dirección IP");
    return;
  }
  devices.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `device-${Date.now()}`,
    name,
    category: String(data.get("category") || "unknown"),
    ip,
    notes: String(data.get("notes") || "").trim(),
    source: "manual",
    createdAt: new Date().toISOString()
  });
  saveDevices();
  form.reset();
  $("#device-dialog").close();
  showToast("Dispositivo guardado en este navegador");
}

function exportDevices() {
  const payload = {
    exportedAt: new Date().toISOString(),
    source: "WiFi Control Center — inventario local manual",
    devices
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wifi-control-center-devices.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Inventario exportado");
}

async function checkConnectivity() {
  const button = $("#check-connection");
  const label = $("#internet-status");
  const detail = $("#internet-detail");
  const dot = $("#internet-dot");
  button.disabled = true;
  button.textContent = "Comprobando…";
  label.textContent = "Comprobando";
  detail.textContent = "Consultando la conectividad básica del navegador.";
  try {
    // navigator.onLine only reports the browser's network-link estimate, not Internet reachability.
    if (!navigator.onLine) throw new Error("El dispositivo informa que no tiene conexión de red.");
    const response = await fetch("https://www.gstatic.com/generate_204", {
      method: "GET",
      cache: "no-store",
      mode: "no-cors",
      signal: AbortSignal.timeout(7000)
    });
    // A no-cors opaque response cannot prove the remote HTTP status; successful fetch completion is only a reachability hint.
    label.textContent = "Respuesta recibida";
    detail.textContent = "El navegador pudo completar una solicitud externa; no es una prueba de velocidad.";
    $("#diagnostic-detail").textContent = `Última comprobación: ${new Date().toLocaleTimeString()} · indicio de conectividad externa.`;
    dot.classList.add("ok");
    dot.classList.remove("neutral");
  } catch (error) {
    label.textContent = navigator.onLine ? "Sin confirmación" : "Sin conexión";
    detail.textContent = error.name === "TimeoutError" ? "La solicitud agotó el tiempo de espera." : "No se pudo confirmar una respuesta externa desde el navegador.";
    $("#diagnostic-detail").textContent = "No se pudo confirmar la conectividad externa. Esto no determina el estado del router.";
    dot.classList.remove("ok");
    dot.classList.add("neutral");
  } finally {
    button.disabled = false;
    button.textContent = "Comprobar conexión";
  }
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => navigate(button.dataset.view));
});
$("#add-device").addEventListener("click", openDeviceDialog);
$("#device-form").addEventListener("submit", addDevice);
$("#close-dialog").addEventListener("click", () => $("#device-dialog").close());
$("#cancel-device").addEventListener("click", () => $("#device-dialog").close());
$("#export-devices").addEventListener("click", exportDevices);
$("#check-connection").addEventListener("click", checkConnectivity);
$("#clear-data").addEventListener("click", () => {
  if (!confirm("¿Borrar todos los dispositivos guardados en este navegador?")) return;
  devices = [];
  saveDevices();
  showToast("Inventario local borrado");
});
$("#theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  const current = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = current === "dark" ? "light" : "dark";
  localStorage.setItem("wificontrol.theme", root.dataset.theme);
});
const savedTheme = localStorage.getItem("wificontrol.theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
$("#today-label").textContent = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short" }).format(new Date());
renderDevices();
const initialView = location.hash.replace("#", "");
if (initialView) navigate(initialView);
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {
    console.info("Service Worker no disponible en este origen.");
  }));
}
