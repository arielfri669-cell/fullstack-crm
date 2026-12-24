const API_URL = "http://localhost:8000"

const state = {
  token: localStorage.getItem("crmToken") || "",
  role: localStorage.getItem("crmRole") || "",
  userId: localStorage.getItem("crmUserId") || "",
  currentUser: JSON.parse(localStorage.getItem("crmUser") || "null"),
  leads: [],
  services: [],
  users: [],
}

const $ = (selector, parent = document) => parent.querySelector(selector)
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)]

const statusLabels = {
  lead: "ליד חדש",
  "in-progress": "בטיפול",
  converted: "הומר",
  lost: "אבוד",
}

const roleLabels = { user: "משתמש", manager: "מנהל", admin: "מנהל מערכת" }

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (state.token) headers["x-api-key"] = state.token
  if (!(options.body instanceof FormData) && options.body) headers["Content-Type"] = "application/json"

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  let data
  try {
    data = await response.json()
  } catch {
    data = { message: "השרת החזיר תשובה לא תקינה" }
  }

  if (!response.ok) {
    if (response.status === 401 && state.token) logout(false)
    throw new Error(translateMessage(data.message) || `שגיאה ${response.status}`)
  }
  return data
}

function translateMessage(message = "") {
  const messages = {
    "Email and password are required": "יש להזין אימייל וסיסמה",
    "Invalid email or password": "האימייל או הסיסמה שגויים",
    "Email already exists": "כתובת האימייל כבר קיימת",
    "Token missing": "חסר Token. יש להתחבר מחדש",
    "Invalid token": "ה־Token אינו תקין או שפג תוקפו",
    "Access denied": "אין לך הרשאה לבצע פעולה זו",
    "Lead not found": "הליד לא נמצא",
    "Service not found": "השירות לא נמצא",
    "User not found": "המשתמש לא נמצא",
    "Too many requests. Please try again later": "נשלחו יותר מדי בקשות. נסה שוב מאוחר יותר",
    "Only image files are allowed": "ניתן להעלות קובץ תמונה בלבד",
    "Image must be smaller than 5MB": "התמונה חייבת להיות קטנה מ־5MB",
  }
  return messages[message] || message
}

function toast(message, type = "success") {
  const item = document.createElement("div")
  item.className = `toast ${type}`
  item.textContent = message
  $("#toastContainer").append(item)
  setTimeout(() => item.remove(), 4000)
}

function setLoading(button, loading) {
  if (!button) return
  if (loading) {
    button.dataset.text = button.textContent
    button.textContent = "טוען..."
    button.disabled = true
  } else {
    button.textContent = button.dataset.text || button.textContent
    button.disabled = false
  }
}

function getTokenPayload(token) {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
  } catch {
    return {}
  }
}

async function login(event) {
  event.preventDefault()
  const button = $("button[type='submit']", event.currentTarget)
  setLoading(button, true)
  try {
    const data = await api("/users/login", {
      method: "POST",
      body: JSON.stringify({ email: $("#loginEmail").value.trim(), password: $("#loginPassword").value }),
    })
    const payload = getTokenPayload(data.token)
    state.token = data.token
    state.role = data.role
    state.userId = payload.userId || ""
    localStorage.setItem("crmToken", state.token)
    localStorage.setItem("crmRole", state.role)
    localStorage.setItem("crmUserId", state.userId)
    await enterApp()
    toast("התחברת בהצלחה")
  } catch (error) {
    toast(error.message, "error")
  } finally {
    setLoading(button, false)
  }
}

async function register(event) {
  event.preventDefault()
  const form = event.currentTarget
  const button = $("button[type='submit']", form)
  const body = Object.fromEntries(new FormData(form))
  body.age = Number(body.age)
  setLoading(button, true)
  try {
    await api("/users/register", { method: "POST", body: JSON.stringify(body) })
    toast("החשבון נוצר בהצלחה. כעת ניתן להתחבר")
    form.reset()
    switchAuthTab("login")
    $("#loginEmail").value = body.email
  } catch (error) {
    toast(error.message, "error")
  } finally {
    setLoading(button, false)
  }
}

async function enterApp() {
  $("#authPage").classList.add("hidden")
  $("#appPage").classList.remove("hidden")
  applyPermissions()

  if (state.userId) {
    try {
      state.currentUser = await api(`/users/single/${state.userId}`)
      localStorage.setItem("crmUser", JSON.stringify(state.currentUser))
    } catch (error) {
      toast(error.message, "error")
    }
  }

  updateUserUI()
  await loadCoreData()
  showView("dashboard")
}

function logout(showMessage = true) {
  Object.assign(state, { token: "", role: "", userId: "", currentUser: null, leads: [], services: [], users: [] })
  ;["crmToken", "crmRole", "crmUserId", "crmUser"].forEach(key => localStorage.removeItem(key))
  $("#appPage").classList.add("hidden")
  $("#authPage").classList.remove("hidden")
  $("#loginForm").reset()
  if (showMessage) toast("התנתקת מהמערכת")
}

function applyPermissions() {
  const canManage = ["manager", "admin"].includes(state.role)
  $$(".manager-only").forEach(element => element.classList.toggle("hidden", !canManage))
  $$(".admin-only").forEach(element => element.classList.toggle("hidden", state.role !== "admin"))
  $("#roleBadge").textContent = roleLabels[state.role] || state.role
}

function updateUserUI() {
  const user = state.currentUser || {}

  const name =
    user.name ||
    getTokenPayload(state.token).email?.split("@")[0] ||
    "משתמש"

  const image =
    user.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=e8eefc&color=23429b`

  $("#sidebarUser").textContent = name
  $("#sidebarRole").textContent = roleLabels[state.role] || state.role
  $("#sidebarAvatar").src = image
  $("#welcomeName").textContent = name.split(" ")[0]
  $("#profileName").textContent = name
  $("#profileEmail").textContent = user.email || ""
  $("#profileRole").textContent = roleLabels[state.role] || state.role
  $("#profileImage").src = image
}

async function loadCoreData() {
  try {
    const [leadData, serviceData] = await Promise.all([api("/leads/list"), api("/services/list")])
    state.leads = leadData.leads || []
    state.services = serviceData.services || []
    if (state.role === "admin") state.users = await api("/users/list")
    renderAll()
  } catch (error) {
    toast(error.message, "error")
  }
}

function renderAll() {
  renderDashboard()
  renderLeads()
  renderServices()
  if (state.role === "admin") renderUsers()
}

function renderDashboard() {
  const counts = Object.keys(statusLabels).reduce((result, status) => {
    result[status] = state.leads.filter(lead => lead.status === status).length
    return result
  }, {})
  const cards = [
    ["סה״כ לידים", state.leads.length, "◎", "#315ee7"],
    ["לידים חדשים", counts.lead, "+", "#8066d8"],
    ["בטיפול", counts["in-progress"], "↻", "#e8942f"],
    ["הומרו", counts.converted, "✓", "#1ea672"],
    ["שירותים פעילים", state.services.filter(service => service.isActive !== false).length, "◇", "#1689a3"],
  ]
  if (state.role === "admin") cards.push(["משתמשים", state.users.length, "♙", "#df5361"])
  $("#statsGrid").innerHTML = cards.map(([label, value, icon, color]) =>
    `<article class="stat-card" style="--stat-color:${color}"><small>${label}</small><strong>${value}</strong><span>${icon}</span></article>`
  ).join("")

  const total = state.leads.length || 1
  const colors = { lead: "#315ee7", "in-progress": "#e8942f", converted: "#1ea672", lost: "#df5361" }
  $("#statusBars").innerHTML = Object.entries(statusLabels).map(([status, label]) =>
    `<div class="status-row"><div class="status-info"><span>${label}</span><span>${counts[status]} (${Math.round(counts[status] / total * 100)}%)</span></div><div class="bar"><i style="width:${counts[status] / total * 100}%;background:${colors[status]}"></i></div></div>`
  ).join("")

  const recent = [...state.leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  $("#recentLeads").innerHTML = recent.length ? recent.map(lead =>
    `<div class="recent-item"><span class="avatar">${escapeHtml(lead.name?.charAt(0) || "?")}</span><div><strong>${escapeHtml(lead.name)}</strong><small>${escapeHtml(serviceName(lead))}</small></div><span class="status status-${lead.status}">${statusLabels[lead.status] || lead.status}</span></div>`
  ).join("") : `<div class="empty">עדיין אין לידים</div>`
}

function renderLeads() {
  const search = $("#leadSearch").value.trim().toLowerCase()
  const status = $("#leadStatusFilter").value
  const leads = state.leads.filter(lead => {
    const matchesText = [lead.name, lead.email, lead.phone].some(value => String(value || "").toLowerCase().includes(search))
    return matchesText && (!status || lead.status === status)
  })
  $("#leadsEmpty").classList.toggle("hidden", leads.length > 0)
  $("#leadsTable").innerHTML = leads.map(lead => `
    <tr>
      <td><div class="table-person"><span class="avatar">${escapeHtml(lead.name?.charAt(0) || "?")}</span><div><strong>${escapeHtml(lead.name)}</strong><small>${escapeHtml(lead.email)}</small></div></div></td>
      <td>${escapeHtml(lead.phone)}</td>
      <td><span class="status status-${lead.status}">${statusLabels[lead.status] || lead.status}</span></td>
      <td>${escapeHtml(serviceName(lead))}</td>
      <td>${formatDate(lead.createdAt)}</td>
      <td><div class="actions"><button class="icon-btn" data-action="view-lead" data-id="${lead._id}" title="צפייה">◉</button><button class="icon-btn manager-only ${canManage() ? "" : "hidden"}" data-action="edit-lead" data-id="${lead._id}" title="עריכה">✎</button><button class="icon-btn delete manager-only ${canManage() ? "" : "hidden"}" data-action="delete-lead" data-id="${lead._id}" title="מחיקה">×</button></div></td>
    </tr>`).join("")
}

function renderServices() {
  const search = $("#serviceSearch").value.trim().toLowerCase()
  const services = state.services.filter(service => [service.name, service.description].some(value => String(value || "").toLowerCase().includes(search)))
  $("#servicesEmpty").classList.toggle("hidden", services.length > 0)
  $("#servicesGrid").innerHTML = services.map(service => `
    <article class="service-card">
      <div class="service-top"><span class="service-icon">◇</span><span class="status status-${service.isActive === false ? "inactive" : "active"}">${service.isActive === false ? "לא פעיל" : "פעיל"}</span></div>
      <h3>${escapeHtml(service.name)}</h3><p>${escapeHtml(service.description)}</p>
      <div class="service-bottom"><div class="price">₪${Number(service.price).toLocaleString("he-IL")} <small>לשירות</small></div>
        <div class="actions"><button class="icon-btn" data-action="view-service" data-id="${service._id}">◉</button><button class="icon-btn manager-only ${canManage() ? "" : "hidden"}" data-action="edit-service" data-id="${service._id}">✎</button><button class="icon-btn delete manager-only ${canManage() ? "" : "hidden"}" data-action="delete-service" data-id="${service._id}">×</button></div>
      </div>
    </article>`).join("")
}

function renderUsers() {
  const search = $("#userSearch").value.trim().toLowerCase()
  const users = state.users.filter(user => [user.name, user.email].some(value => String(value || "").toLowerCase().includes(search)))
  $("#usersEmpty").classList.toggle("hidden", users.length > 0)
  $("#usersTable").innerHTML = users.map(user => {
const image =
  user.profileImage ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=e8eefc&color=23429b`
    // const image = user.profileImage?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=e8eefc&color=23429b`
    return `<tr><td><div class="table-person"><img class="avatar" src="${image}" alt=""><div><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(user.email)}</small></div></div></td><td>${escapeHtml(user.phone)}</td><td>${escapeHtml(user.city)}, ${escapeHtml(user.address)}</td><td><span class="role-badge">${roleLabels[user.role] || user.role}</span></td><td>${formatDate(user.createdAt)}</td><td><div class="actions"><button class="icon-btn" data-action="view-user" data-id="${user._id}">◉</button><button class="icon-btn delete" data-action="delete-user" data-id="${user._id}">×</button></div></td></tr>`
  }).join("")
}

function serviceName(lead) {
  if (lead.serviceId && typeof lead.serviceId === "object") return lead.serviceId.name || "ללא שירות"
  return state.services.find(service => service._id === lead.serviceId)?.name || "ללא שירות"
}

function showView(view) {
  $$(".view").forEach(item => item.classList.toggle("active", item.id === `${view}View`))
  $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === view))
  const titles = { dashboard: "לוח בקרה", leads: "ניהול לידים", services: "ניהול שירותים", users: "ניהול משתמשים", profile: "הפרופיל שלי" }
  $("#pageTitle").textContent = titles[view]
  $(".sidebar").classList.remove("open")
}

function openFormModal(type, item = null) {
  const template = $(`#${type}FormTemplate`)
  $("#modalContent").replaceChildren(template.content.cloneNode(true))
  $("#modalBackdrop").classList.remove("hidden")
  const form = $(`#${type}Form`)
  if (type === "lead") {
    const select = $("[name='serviceId']", form)
    select.innerHTML = `<option value="">בחר שירות</option>` + state.services.filter(service => service.isActive !== false || service._id === item?.serviceId?._id).map(service => `<option value="${service._id}">${escapeHtml(service.name)}</option>`).join("")
    form.addEventListener("submit", saveLead)
  } else {
    form.addEventListener("submit", saveService)
  }
  if (item) fillForm(form, item)
  $$("[data-close-modal]", form).forEach(button => button.addEventListener("click", closeModal))
}

function fillForm(form, item) {
  $("[data-form-title]", form).textContent = form.id === "leadForm" ? "עריכת ליד" : "עריכת שירות"
  Object.entries(item).forEach(([key, value]) => {
    const input = form.elements[key]
    if (!input) return
    if (input.type === "checkbox") input.checked = Boolean(value)
    else if (key === "serviceId") input.value = value?._id || value
    else input.value = value
  })
  form.elements.id.value = item._id
}

async function saveLead(event) {
  event.preventDefault()
  const form = event.currentTarget
  const data = Object.fromEntries(new FormData(form))
  const id = data.id
  delete data.id
  const button = $("button[type='submit']", form)
  setLoading(button, true)
  try {
    const result = await api(id ? `/leads/update/${id}` : "/leads/create", { method: id ? "PUT" : "POST", body: JSON.stringify(data) })
    if (id) state.leads = state.leads.map(lead => lead._id === id ? result.lead : lead)
    else state.leads.unshift(result.lead)
    closeModal()
    await refreshLeads()
    toast(id ? "הליד עודכן בהצלחה" : "הליד נוצר בהצלחה")
  } catch (error) {
    toast(error.message, "error")
  } finally {
    setLoading(button, false)
  }
}

async function saveService(event) {
  event.preventDefault()
  const form = event.currentTarget
  const data = Object.fromEntries(new FormData(form))
  const id = data.id
  delete data.id
  data.price = Number(data.price)
  data.isActive = form.elements.isActive.checked
  const button = $("button[type='submit']", form)
  setLoading(button, true)
  try {
    await api(id ? `/services/update/${id}` : "/services/create", { method: id ? "PUT" : "POST", body: JSON.stringify(data) })
    closeModal()
    await refreshServices()
    toast(id ? "השירות עודכן בהצלחה" : "השירות נוצר בהצלחה")
  } catch (error) {
    toast(error.message, "error")
  } finally {
    setLoading(button, false)
  }
}

async function refreshLeads() {
  const data = await api("/leads/list")
  state.leads = data.leads || []
  renderLeads()
  renderDashboard()
}

async function refreshServices() {
  const data = await api("/services/list")
  state.services = data.services || []
  renderServices()
  renderDashboard()
}

async function deleteItem(type, id) {
  const labels = { lead: "הליד", service: "השירות", user: "המשתמש" }
  if (!confirm(`האם למחוק את ${labels[type]}? לא ניתן לבטל פעולה זו.`)) return
  try {
    const base = type === "lead" ? "leads" : type === "service" ? "services" : "users"
    await api(`/${base}/delete/${id}`, { method: "DELETE" })
    if (type === "lead") await refreshLeads()
    if (type === "service") await refreshServices()
    if (type === "user") {
      state.users = await api("/users/list")
      renderUsers()
      renderDashboard()
    }
    toast(`${labels[type]} נמחק בהצלחה`)
  } catch (error) {
    toast(error.message, "error")
  }
}

function showDetails(title, item, fields) {
  $("#modalContent").innerHTML = `<div class="form-heading"><p class="eyebrow">פרטים מלאים</p><h2>${title}</h2></div><div class="detail-list">${fields.map(([label, value]) => `<div class="detail-item"><small>${label}</small><strong>${escapeHtml(value ?? "—")}</strong></div>`).join("")}</div>`
  $("#modalBackdrop").classList.remove("hidden")
}

async function handleAction(button) {
  const { action, id } = button.dataset
  const lead = state.leads.find(item => item._id === id)
  const service = state.services.find(item => item._id === id)
  const user = state.users.find(item => item._id === id)
  if (action === "edit-lead") openFormModal("lead", lead)
  if (action === "edit-service") openFormModal("service", service)
  if (action === "delete-lead") deleteItem("lead", id)
  if (action === "delete-service") deleteItem("service", id)
  if (action === "delete-user") deleteItem("user", id)
  if (action === "view-lead") showDetails(lead.name, [["אימייל", lead.email], ["טלפון", lead.phone], ["סטטוס", statusLabels[lead.status]], ["שירות", serviceName(lead)], ["נוצר בתאריך", formatDate(lead.createdAt)]])
  if (action === "view-service") showDetails(service.name, [["תיאור", service.description], ["מחיר", `₪${Number(service.price).toLocaleString("he-IL")}`], ["מצב", service.isActive === false ? "לא פעיל" : "פעיל"], ["נוצר בתאריך", formatDate(service.createdAt)]])
  if (action === "view-user") showDetails(user.name, [["אימייל", user.email], ["טלפון", user.phone], ["גיל", user.age], ["עיר", user.city], ["כתובת", user.address], ["מיקוד", user.zipCode], ["תפקיד", roleLabels[user.role] || user.role]])
}

async function uploadImage(event) {
  event.preventDefault()
  const file = $("#profileImageInput").files[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) return toast("התמונה חייבת להיות קטנה מ־5MB", "error")
  const body = new FormData()
  body.append("image", file)
  const button = $("button[type='submit']", event.currentTarget)
  setLoading(button, true)
  try {
    const data = await api("/users/profile-image", { method: "PATCH", body })
    state.currentUser = data.user
    localStorage.setItem("crmUser", JSON.stringify(data.user))
    updateUserUI()
    event.currentTarget.reset()
    $("#selectedFile").textContent = ""
    toast("תמונת הפרופיל הועלתה בהצלחה")
  } catch (error) {
    toast(error.message, "error")
  } finally {
    setLoading(button, false)
  }
}

function closeModal() {
  $("#modalBackdrop").classList.add("hidden")
  $("#modalContent").replaceChildren()
}

function switchAuthTab(tab) {
  $$(".auth-tab").forEach(button => button.classList.toggle("active", button.dataset.authTab === tab))
  $("#loginForm").classList.toggle("hidden", tab !== "login")
  $("#registerForm").classList.toggle("hidden", tab !== "register")
}

function canManage() {
  return ["manager", "admin"].includes(state.role)
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("he-IL", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value)) : "—"
}

function escapeHtml(value = "") {
  const div = document.createElement("div")
  div.textContent = String(value)
  return div.innerHTML
}

function bindEvents() {
  $("#loginForm").addEventListener("submit", login)
  $("#registerForm").addEventListener("submit", register)
  $("#logoutBtn").addEventListener("click", () => logout())
  $("#imageForm").addEventListener("submit", uploadImage)
  $("#closeModalBtn").addEventListener("click", closeModal)
  $("#modalBackdrop").addEventListener("click", event => {
    if (event.target === event.currentTarget) closeModal()
  })
  $("#menuBtn").addEventListener("click", () => $(".sidebar").classList.toggle("open"))
  $$(".auth-tab").forEach(button => button.addEventListener("click", () => switchAuthTab(button.dataset.authTab)))
  $("#mainNav").addEventListener("click", event => {
    const button = event.target.closest("[data-view]")
    if (button) showView(button.dataset.view)
  })
  document.addEventListener("click", event => {
    const open = event.target.closest("[data-open-modal]")
    const link = event.target.closest("[data-view-link]")
    const action = event.target.closest("[data-action]")
    if (open) openFormModal(open.dataset.openModal === "leadModal" ? "lead" : "service")
    if (link) showView(link.dataset.viewLink)
    if (action) handleAction(action)
  })
  $("#leadSearch").addEventListener("input", renderLeads)
  $("#leadStatusFilter").addEventListener("change", renderLeads)
  $("#serviceSearch").addEventListener("input", renderServices)
  $("#userSearch").addEventListener("input", renderUsers)
  $("#profileImageInput").addEventListener("change", event => {
    $("#selectedFile").textContent = event.target.files[0]?.name || ""
  })
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal()
  })
}

function init() {
  bindEvents()
  $("#todayDate").textContent = new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long" }).format(new Date())
  $("#year").textContent = new Date().getFullYear()
  if (state.token) enterApp()
}

init()
