const rows = document.querySelector("#student-rows");
const search = document.querySelector("#search");
const modal = document.querySelector("#modal");
const form = document.querySelector("#student-form");
const errorBox = document.querySelector("#form-error");
let students = [];
let editingId = null;
let toastTimer;

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = response.status === 204 ? null : await response.json();
  if (response.status === 401) { window.location.href = "/login"; throw new Error("Please log in."); }
  if (!response.ok) throw new Error(data?.message || "The request could not be completed.");
  return data;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = students.filter(student => `${student.name} ${student.course} ${student.id}`.toLowerCase().includes(query));
  rows.innerHTML = visible.map(student => `<tr>
    <td class="name-cell"><div class="student-cell"><span class="student-avatar">${escapeHtml(initials(student.name))}</span>${escapeHtml(student.name)}</div></td>
    <td class="student-id">STU-${String(student.id).padStart(4, "0")}</td>
    <td><span class="course-pill">${escapeHtml(student.course)}</span></td>
    <td><span class="status-pill"><span class="online-dot"></span> Active</span></td>
    <td><span class="row-actions"><button class="row-action" data-action="edit" data-id="${student.id}" aria-label="Edit ${escapeHtml(student.name)}" title="Edit">✎</button><button class="row-action delete" data-action="delete" data-id="${student.id}" aria-label="Delete ${escapeHtml(student.name)}" title="Delete">⌫</button></span></td>
  </tr>`).join("");
  document.querySelector("#empty-state").hidden = visible.length > 0;
  document.querySelector("#total-count").textContent = students.length;
  document.querySelector("#course-count").textContent = new Set(students.map(student => student.course.toLowerCase())).size;
  document.querySelector("#table-count").textContent = students.length;
  document.querySelector("#nav-count").textContent = String(students.length).padStart(2, "0");
  document.querySelector("#showing-count").textContent = `Showing ${visible.length} of ${students.length} student${students.length === 1 ? "" : "s"}`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll("[data-logout]").forEach(button => button.addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST" });
  window.location.href = "/login";
}));

async function loadStudents() {
  try {
    students = await api("/api/students");
    render();
  } catch (error) {
    showToast(error.message);
  }
}

function openModal(student = null) {
  editingId = student?.id ?? null;
  form.reset();
  errorBox.textContent = "";
  document.querySelector("#modal-title").textContent = student ? "Edit student" : "Add a student";
  document.querySelector("#save-student").innerHTML = student ? 'Save changes <span>→</span>' : 'Add student <span>→</span>';
  if (student) {
    form.elements.name.value = student.name;
    form.elements.course.value = student.course;
  }
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  form.elements.name.focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  editingId = null;
}

document.querySelector("#add-student").addEventListener("click", () => openModal());
document.querySelector("#empty-add").addEventListener("click", () => openModal());
document.querySelector("#close-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-modal").addEventListener("click", closeModal);
document.querySelector("#refresh").addEventListener("click", loadStudents);
search.addEventListener("input", render);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

form.addEventListener("submit", async event => {
  event.preventDefault();
  const student = Object.fromEntries(new FormData(form));
  const saveButton = document.querySelector("#save-student");
  saveButton.disabled = true;
  errorBox.textContent = "";
  try {
    const wasEditing = editingId !== null;
    await api(wasEditing ? `/api/students/${editingId}` : "/api/students", {
      method: wasEditing ? "PUT" : "POST",
      body: JSON.stringify(student)
    });
    closeModal();
    await loadStudents();
    showToast(wasEditing ? "Student details updated." : "Student added to your directory.");
  } catch (error) {
    errorBox.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});

rows.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find(item => item.id === Number(button.dataset.id));
  if (!student) return;
  if (button.dataset.action === "edit") return openModal(student);
  if (!window.confirm(`Delete ${student.name} from the student directory?`)) return;
  try {
    await api(`/api/students/${student.id}`, { method: "DELETE" });
    await loadStudents();
    showToast("Student removed from your directory.");
  } catch (error) {
    showToast(error.message);
  }
});

loadStudents();
