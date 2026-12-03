const rows = document.querySelector("#teacher-rows"), search = document.querySelector("#search"), modal = document.querySelector("#modal"), form = document.querySelector("#teacher-form"), errorBox = document.querySelector("#form-error");
let teachers = [], page = 1, pages = 1, total = 0, editingId = null, toastTimer;
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = response.status === 204 ? null : await response.json();
  if (response.status === 401) { location.href = "/login"; throw new Error("Please log in."); }
  if (!response.ok) throw new Error(data?.message || "The request could not be completed.");
  return data;
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]); }
function initials(name) { return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase(); }
function render() {
  const query = search.value.trim().toLowerCase();
  const visible = teachers.filter(t => `${t.name} ${t.email} ${t.subject} ${t.id}`.toLowerCase().includes(query));
  rows.innerHTML = visible.map(t => `<tr><td class="name-cell"><div class="student-cell"><span class="student-avatar">${escapeHtml(initials(t.name))}</span>${escapeHtml(t.name)}</div></td><td class="student-id">TCH-${String(t.id).padStart(4,"0")}</td><td>${escapeHtml(t.email)}</td><td><span class="course-pill">${escapeHtml(t.subject)}</span></td><td><span class="row-actions"><button class="row-action" data-action="edit" data-id="${t.id}" aria-label="Edit ${escapeHtml(t.name)}" title="Edit">✎</button><button class="row-action delete" data-action="delete" data-id="${t.id}" aria-label="Delete ${escapeHtml(t.name)}" title="Delete">⌫</button></span></td></tr>`).join("");
  document.querySelector("#empty-state").hidden = visible.length > 0;
  document.querySelector("#total-count").textContent = total;
  document.querySelector("#subject-count").textContent = new Set(teachers.map(t => t.subject.toLowerCase())).size;
  document.querySelector("#table-count").textContent = total;
  document.querySelector("#nav-count").textContent = total;
  document.querySelector("#showing-count").textContent = `Showing ${visible.length ? (page - 1) * 8 + 1 : 0}-${(page - 1) * 8 + visible.length} of ${total} teachers`;
  document.querySelector("#page-indicator").textContent = `Page ${page} of ${pages}`;
  document.querySelector("#previous-page").disabled = page <= 1;
  document.querySelector("#next-page").disabled = page >= pages;
}
function toast(message) { const box = document.querySelector("#toast"); box.textContent = message; box.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.remove("show"), 2600); }
async function loadTeachers() { try { const result = await api(`/api/teachers?page=${page}&limit=8`); teachers = result.teachers; total = result.total; page = result.page; pages = result.pages; render(); } catch (error) { if (error.message !== "Please log in.") toast(error.message); } }
function openModal(teacher = null) { editingId = teacher?.id ?? null; form.reset(); errorBox.textContent = ""; document.querySelector("#modal-title").textContent = teacher ? "Edit teacher" : "Add a teacher"; document.querySelector("#save-teacher").innerHTML = teacher ? "Save changes <span>â†’</span>" : "Add teacher <span>â†’</span>"; if (teacher) Object.assign(form.elements, {}), [form.elements.name.value, form.elements.email.value, form.elements.subject.value] = [teacher.name, teacher.email, teacher.subject]; modal.hidden = false; document.body.style.overflow = "hidden"; form.elements.name.focus(); }
function closeModal() { modal.hidden = true; document.body.style.overflow = ""; editingId = null; }
document.querySelector("#add-teacher").addEventListener("click", () => openModal()); document.querySelector("#empty-add").addEventListener("click", () => openModal()); document.querySelector("#close-modal").addEventListener("click", closeModal); document.querySelector("#cancel-modal").addEventListener("click", closeModal); document.querySelector("#refresh").addEventListener("click", loadTeachers); search.addEventListener("input", render); document.querySelector("#previous-page").addEventListener("click", () => { if (page > 1) { page--; loadTeachers(); } }); document.querySelector("#next-page").addEventListener("click", () => { if (page < pages) { page++; loadTeachers(); } });
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); }); document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });
form.addEventListener("submit", async event => { event.preventDefault(); const button = document.querySelector("#save-teacher"), wasEditing = editingId !== null; button.disabled = true; errorBox.textContent = ""; try { await api(wasEditing ? `/api/teachers/${editingId}` : "/api/teachers", { method: wasEditing ? "PUT" : "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) }); closeModal(); if (!wasEditing) page = Math.max(1, Math.ceil((total + 1) / 8)); await loadTeachers(); toast(wasEditing ? "Teacher details updated." : "Teacher added to your directory."); } catch (error) { errorBox.textContent = error.message; } finally { button.disabled = false; } });
rows.addEventListener("click", async event => { const button = event.target.closest("button[data-action]"); if (!button) return; const teacher = teachers.find(t => t.id === Number(button.dataset.id)); if (!teacher) return; if (button.dataset.action === "edit") return openModal(teacher); if (!confirm(`Delete ${teacher.name} from the teacher directory?`)) return; try { await api(`/api/teachers/${teacher.id}`, { method: "DELETE" }); if (teachers.length === 1 && page > 1) page--; await loadTeachers(); toast("Teacher removed from your directory."); } catch (error) { toast(error.message); } });
document.querySelectorAll("[data-logout]").forEach(button => button.addEventListener("click", async () => { await fetch("/api/logout", { method: "POST" }); location.href = "/login"; }));
loadTeachers();

