
/* Simple browser-only demo authentication.
   For real accounts and secure password handling, replace this with Supabase Auth. */
const AUTH_USERS_KEY = "flowboard-demo-users-v1";
const AUTH_SESSION_KEY = "flowboard-demo-session-v1";

function getDemoUsers() {
  try { return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || "[]"); }
  catch { return []; }
}
function saveDemoUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}
function showAuthMode(mode) {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const loginTab = document.getElementById("loginTab");
  const signupTab = document.getElementById("signupTab");
  if (!loginForm || !signupForm) return;
  const isLogin = mode === "login";
  loginForm.hidden = !isLogin;
  signupForm.hidden = isLogin;
  loginTab.classList.toggle("active", isLogin);
  signupTab.classList.toggle("active", !isLogin);
  document.getElementById("loginError").textContent = "";
  document.getElementById("signupError").textContent = "";
}
function enterWorkspace(user) {
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
  document.getElementById("authScreen").hidden = true;
  document.getElementById("appShell").hidden = false;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  const profileName = document.querySelector(".profile b");
  const headerAvatar = document.getElementById("headerAvatar");
  const profileAvatar = document.querySelector(".profile .avatar");
  if (profileName) profileName.textContent = user.name;
  if (headerAvatar) headerAvatar.textContent = initials || "U";
  if (profileAvatar) profileAvatar.textContent = initials || "U";
}
function leaveWorkspace() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  document.getElementById("appShell").hidden = true;
  document.getElementById("authScreen").hidden = false;
  showAuthMode("login");
}
function setupAuthentication() {
  const authScreen = document.getElementById("authScreen");
  if (!authScreen) return;
  document.getElementById("loginTab").addEventListener("click", () => showAuthMode("login"));
  document.getElementById("signupTab").addEventListener("click", () => showAuthMode("signup"));
  document.querySelectorAll("[data-auth-switch]").forEach(button => {
    button.addEventListener("click", () => showAuthMode(button.dataset.authSwitch));
  });

  document.getElementById("signupForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    const confirmPassword = String(data.get("confirmPassword"));
    const error = document.getElementById("signupError");
    error.textContent = "";
    if (password.length < 6) { error.textContent = "Password must be at least 6 characters."; return; }
    if (password !== confirmPassword) { error.textContent = "The passwords do not match."; return; }
    const users = getDemoUsers();
    if (users.some(user => user.email === email)) { error.textContent = "An account with this email already exists. Please log in."; return; }
    users.push({ name, email, password });
    saveDemoUsers(users);
    enterWorkspace({ name, email });
  });

  document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    const user = getDemoUsers().find(item => item.email === email && item.password === password);
    const error = document.getElementById("loginError");
    if (!user) { error.textContent = "Email or password is incorrect. Create an account first if this is your first visit."; return; }
    error.textContent = "";
    enterWorkspace(user);
  });

  document.getElementById("logoutButton").addEventListener("click", leaveWorkspace);
  try {
    const session = JSON.parse(localStorage.getItem(AUTH_SESSION_KEY) || "null");
    if (session && session.email) enterWorkspace(session);
    else { document.getElementById("appShell").hidden = true; authScreen.hidden = false; }
  } catch {
    document.getElementById("appShell").hidden = true;
    authScreen.hidden = false;
  }
}

/*
  FlowBoard - beginner-friendly JavaScript
  This file makes the demo interactive and saves changes in this browser
  using localStorage. It is a front-end demo, not a multi-user server.
*/

"use strict";

const STORAGE_KEY = "flowboard-issues-v1";

const starterIssues = [
  { id: "WB-22", title: "Build contact page", description: "Create the contact page with a form and location details.", status: "todo", priority: "Medium", type: "Task", label: "Design", assignee: "JD", points: 3, comments: [] },
  { id: "WB-24", title: "Write footer content", description: "Add links, copyright text, and social media details.", status: "todo", priority: "Low", type: "Task", label: "Content", assignee: "RT", points: 2, comments: [] },
  { id: "WB-20", title: "Connect login form", description: "Validate user input and show helpful error messages.", status: "progress", priority: "High", type: "Task", label: "Development", assignee: "MK", points: 5, comments: [] },
  { id: "WB-21", title: "Mobile navigation", description: "Check menu layout on small screen sizes.", status: "progress", priority: "Medium", type: "Task", label: "Design", assignee: "AS", points: 3, comments: [] },
  { id: "WB-18", title: "Homepage hero section", description: "Build the main banner and call-to-action area.", status: "done", priority: "Medium", type: "Task", label: "Development", assignee: "AS", points: 3, comments: [] },
  { id: "WB-17", title: "Choose brand colors", description: "Finalize the blue and white visual theme.", status: "done", priority: "Low", type: "Task", label: "Design", assignee: "JD", points: 2, comments: [] }
];

let issues = loadIssues();
let nextNumber = Math.max(28, ...issues.map(issue => Number(issue.id.split("-")[1]) || 0)) + 1;
let activeFilter = "all";

function loadIssues() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [...starterIssues];
  } catch (error) {
    console.warn("Could not read saved FlowBoard data:", error);
    return [...starterIssues];
  }
}

function saveIssues() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
}

function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function priorityClass(priority) {
  return priority.toLowerCase() === "high" ? "priority-high" :
    priority.toLowerCase() === "low" ? "priority-low" : "priority-medium";
}

function statusLabel(status) {
  return status === "todo" ? "To do" : status === "progress" ? "In progress" : "Done";
}

function createIssueCard(issue) {
  const article = document.createElement("article");
  article.className = "task-card";
  article.draggable = true;
  article.dataset.issueId = issue.id;
  article.innerHTML = `
    <div class="task-id">
      <span>${escapeText(issue.id)}</span>
      <span class="priority ${priorityClass(issue.priority)}">● ${escapeText(issue.priority)}</span>
    </div>
    <h3>${escapeText(issue.title)}</h3>
    <p>${escapeText(issue.description)}</p>
    <div class="task-footer">
      <span class="tag ${issue.label === "Design" ? "tag-design" : issue.label === "Content" ? "tag-content" : "tag-development"}">${escapeText(issue.label)}</span>
      <span class="avatar avatar-blue small-avatar">${escapeText(issue.assignee || "NA")}</span>
    </div>
    <div class="issue-actions">
      <button type="button" data-action="edit" data-id="${escapeText(issue.id)}">Edit</button>
      <button type="button" data-action="next" data-id="${escapeText(issue.id)}">Move →</button>
      <button type="button" data-action="delete" data-id="${escapeText(issue.id)}">Delete</button>
    </div>`;
  article.addEventListener("dragstart", event => {
    event.dataTransfer.setData("text/plain", issue.id);
    event.dataTransfer.effectAllowed = "move";
  });
  return article;
}

function renderBoard() {
  const columns = {
    todo: document.querySelector(".board-column:nth-child(1)"),
    progress: document.querySelector(".board-column:nth-child(2)"),
    done: document.querySelector(".board-column:nth-child(3)")
  };

  Object.entries(columns).forEach(([status, column]) => {
    if (!column) return;
    column.querySelectorAll(".task-card").forEach(card => card.remove());
    const matching = issues.filter(issue => issue.status === status)
      .filter(issue => activeFilter === "all" || issue.priority.toLowerCase() === activeFilter);
    column.querySelector(".count").textContent = issues.filter(issue => issue.status === status).length;
    matching.forEach(issue => column.appendChild(createIssueCard(issue)));
  });
  updateDashboardStats();
  renderBacklog();
  updateSprintProgress();
}

function updateDashboardStats() {
  const total = issues.length;
  const done = issues.filter(issue => issue.status === "done").length;
  const progress = issues.filter(issue => issue.status === "progress").length;
  const todo = issues.filter(issue => issue.status === "todo").length;
  const cards = document.querySelectorAll(".stat-card strong");
  if (cards.length >= 4) {
    cards[0].textContent = total;
    cards[1].textContent = done;
    cards[2].textContent = progress;
    cards[3].textContent = todo;
  }
  const completedPercent = total ? Math.round(done / total * 100) : 0;
  const completedLabel = document.querySelector(".stat-card:nth-child(2) > small");
  if (completedLabel) completedLabel.textContent = `${completedPercent}% of all issues`;
}

function updateSprintProgress() {
  const total = issues.length || 1;
  const done = issues.filter(issue => issue.status === "done").length;
  const percent = Math.round(done / total * 100);
  const progressText = document.querySelector(".progress-heading b:last-child");
  const progressBar = document.querySelector(".progress-track span");
  const footer = document.querySelector(".sprint-footer");
  if (progressText) progressText.textContent = `${percent}%`;
  if (progressBar) progressBar.style.width = `${percent}%`;
  if (footer) {
    footer.innerHTML = `<span><b>${done}</b> completed</span>
      <span><b>${issues.filter(issue => issue.status === "progress").length}</b> in progress</span>
      <span><b>${issues.filter(issue => issue.status === "todo").length}</b> to do</span>`;
  }
}

function renderBacklog() {
  const backlog = document.querySelector("#backlog");
  if (!backlog) return;
  // The backlog list is rendered from issues that are still in the To do column.
  backlog.querySelectorAll(".backlog-row").forEach(row => row.remove());
  const intro = backlog.querySelector(".small-copy");
  issues.filter(issue => issue.status === "todo").forEach(issue => {
    const row = document.createElement("div");
    row.className = "backlog-row";
    const typeClass = issue.type === "Story" ? "story" : issue.type === "Bug" ? "bug" : "task";
    const typeText = issue.type === "Story" ? "US" : issue.type === "Bug" ? "BG" : "TK";
    row.innerHTML = `<span class="issue-type ${typeClass}">${typeText}</span>
      <div class="backlog-text"><b>${escapeText(issue.title)}</b>
      <small>${escapeText(issue.id)} · ${Number(issue.points) || 0} story points</small></div>
      <span class="priority ${priorityClass(issue.priority)}">${escapeText(issue.priority)}</span>`;
    if (intro) intro.after(row);
  });
}

function openIssueForm(existingIssue = null) {
  const isEditing = Boolean(existingIssue);
  const overlay = document.createElement("div");
  overlay.className = "modal-backdrop";
  overlay.innerHTML = `
    <form class="issue-modal">
      <div class="modal-heading">
        <div><p class="eyebrow">${isEditing ? "UPDATE WORK ITEM" : "NEW WORK ITEM"}</p>
        <h2>${isEditing ? "Edit issue" : "Create an issue"}</h2></div>
        <button class="modal-close" type="button" aria-label="Close">×</button>
      </div>
      <label>Issue title <input name="title" required maxlength="90" placeholder="e.g. Create dashboard page" value="${escapeText(existingIssue?.title || "")}"></label>
      <label>Description <textarea name="description" rows="3" placeholder="Describe what needs to be done">${escapeText(existingIssue?.description || "")}</textarea></label>
      <div class="form-two">
        <label>Issue type <select name="type">
          ${["Task", "Story", "Bug"].map(value => `<option ${existingIssue?.type === value ? "selected" : ""}>${value}</option>`).join("")}
        </select></label>
        <label>Priority <select name="priority">
          ${["Low", "Medium", "High"].map(value => `<option ${existingIssue?.priority === value ? "selected" : ""}>${value}</option>`).join("")}
        </select></label>
        <label>Status <select name="status">
          ${[["todo","To do"],["progress","In progress"],["done","Done"]].map(([value,label]) => `<option value="${value}" ${existingIssue?.status === value ? "selected" : ""}>${label}</option>`).join("")}
        </select></label>
        <label>Category <select name="label">
          ${["Design", "Development", "Content"].map(value => `<option ${existingIssue?.label === value ? "selected" : ""}>${value}</option>`).join("")}
        </select></label>
        <label>Assignee initials <input name="assignee" maxlength="3" placeholder="AS" value="${escapeText(existingIssue?.assignee || "AS")}"></label>
        <label>Story points <input name="points" type="number" min="0" max="100" value="${Number(existingIssue?.points ?? 2)}"></label>
      </div>
      <div class="modal-actions"><button type="button" class="button button-light modal-cancel">Cancel</button>
      <button type="submit" class="button button-primary">${isEditing ? "Save changes" : "Create issue"}</button></div>
    </form>`;
  document.body.appendChild(overlay);
  const form = overlay.querySelector("form");
  form.querySelector('input[name="title"]').focus();

  function close() { overlay.remove(); }
  overlay.querySelector(".modal-close").addEventListener("click", close);
  overlay.querySelector(".modal-cancel").addEventListener("click", close);
  overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const values = Object.fromEntries(data.entries());
    const issueData = {
      title: values.title.trim(),
      description: values.description.trim(),
      type: values.type,
      priority: values.priority,
      status: values.status,
      label: values.label,
      assignee: (values.assignee.trim().toUpperCase() || "NA").slice(0, 3),
      points: Number(values.points) || 0
    };
    if (!issueData.title) return;
    if (isEditing) {
      Object.assign(existingIssue, issueData);
    } else {
      issues.unshift({ id: `WB-${nextNumber++}`, ...issueData, comments: [] });
    }
    saveIssues();
    renderBoard();
    close();
    showToast(isEditing ? "Issue updated" : "Issue created");
  });
}

function showToast(message) {
  let toast = document.querySelector(".flow-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "flow-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function moveIssue(id) {
  const issue = issues.find(item => item.id === id);
  if (!issue) return;
  issue.status = issue.status === "todo" ? "progress" : issue.status === "progress" ? "done" : "todo";
  saveIssues();
  renderBoard();
  showToast(`${id} moved to ${statusLabel(issue.status)}`);
}

function handleBoardAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const issue = issues.find(item => item.id === button.dataset.id);
  if (!issue) return;
  if (button.dataset.action === "edit") openIssueForm(issue);
  if (button.dataset.action === "next") moveIssue(issue.id);
  if (button.dataset.action === "delete" && confirm(`Delete ${issue.id}: ${issue.title}?`)) {
    issues = issues.filter(item => item.id !== issue.id);
    saveIssues();
    renderBoard();
    showToast("Issue deleted");
  }
}

function addTest() {
  const name = prompt("Enter the test name:");
  if (!name || !name.trim()) return;
  const status = prompt("Enter test result: Passed or Review", "Passed");
  const test = document.createElement("div");
  test.className = "test-box";
  const passed = (status || "").trim().toLowerCase() === "passed";
  test.innerHTML = `<span class="test-icon ${passed ? "green-bg" : "orange-bg"}">${passed ? "✓" : "!"}</span>
    <div><b>${escapeText(name.trim())}</b><small>Added just now · ${passed ? "Passed" : "Needs review"}</small></div>
    <span class="result ${passed ? "result-pass" : "result-review"}">${passed ? "Passed" : "Review"}</span>`;
  document.querySelector(".testing-grid")?.prepend(test);
  showToast("Test result added");
}

function addFeedback() {
  const feedback = prompt("Write your team feedback:");
  if (!feedback || !feedback.trim()) return;
  const box = document.querySelector(".feedback-box");
  if (box) {
    box.innerHTML = `<b>Latest team feedback</b><p>“${escapeText(feedback.trim())}”</p><small>— Alex Smith · Just now</small>`;
    showToast("Feedback saved on this page");
  }
}

function addGoal() {
  const goal = prompt("Enter a sprint goal:");
  if (!goal || !goal.trim()) return;
  const item = document.createElement("li");
  item.innerHTML = `<span class="check"></span> ${escapeText(goal.trim())}`;
  document.querySelector(".goal-list")?.appendChild(item);
  showToast("Sprint goal added");
}

function setupBoardDrop() {
  document.querySelectorAll(".board-column").forEach((column, index) => {
    const targetStatus = ["todo", "progress", "done"][index];
    column.addEventListener("dragover", event => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      column.classList.add("drop-target");
    });
    column.addEventListener("dragleave", () => column.classList.remove("drop-target"));
    column.addEventListener("drop", event => {
      event.preventDefault();
      column.classList.remove("drop-target");
      const id = event.dataTransfer.getData("text/plain");
      const issue = issues.find(item => item.id === id);
      if (issue && issue.status !== targetStatus) {
        issue.status = targetStatus;
        saveIssues();
        renderBoard();
        showToast(`${id} moved to ${statusLabel(targetStatus)}`);
      }
    });
  });
}

function setupButtons() {
  const createLinks = document.querySelectorAll('.page-heading a[href="#backlog"], .board-controls .button-primary');
  createLinks.forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    openIssueForm();
  }));

  document.querySelectorAll(".board-column").forEach(column => column.addEventListener("click", handleBoardAction));

  const addStoryButton = document.querySelector("#backlog .panel-heading .button");
  addStoryButton?.addEventListener("click", () => openIssueForm());

  const filterButton = document.querySelector(".board-controls .button-light");
  filterButton?.addEventListener("click", () => {
    const answer = prompt("Filter by priority: all, high, medium, or low", activeFilter);
    if (!answer) return;
    const choice = answer.trim().toLowerCase();
    if (["all", "high", "medium", "low"].includes(choice)) {
      activeFilter = choice;
      renderBoard();
      showToast(`Showing ${choice} priority issues`);
    } else {
      alert("Please enter all, high, medium, or low.");
    }
  });

  document.querySelector("#testing .button-primary")?.addEventListener("click", addTest);
  document.querySelector(".panel-heading.compact a")?.addEventListener("click", event => {
    event.preventDefault();
    addGoal();
  });

  const feedback = document.querySelector(".feedback-box");
  if (feedback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button button-light feedback-edit";
    button.textContent = "Add feedback";
    button.addEventListener("click", addFeedback);
    feedback.appendChild(button);
  }

  document.querySelectorAll(".goal-list li").forEach(item => {
    item.style.cursor = "pointer";
    item.title = "Click to mark this goal complete or incomplete";
    item.addEventListener("click", () => {
      const check = item.querySelector(".check");
      check.classList.toggle("checked");
      check.textContent = check.classList.contains("checked") ? "✓" : "";
    });
  });
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
      link.classList.add("active");
    });
  });
}

function startFlowBoard() {
  setupAuthentication();
  renderBoard();
  setupBoardDrop();
  setupButtons();
  setupNavigation();
}

document.addEventListener("DOMContentLoaded", startFlowBoard);
