// /* ═══════════════════════════════════════
//    THEME
// ═══════════════════════════════════════ */
// function toggleTheme() {
//   const html = document.documentElement;
//   const dark = html.getAttribute("data-theme") === "dark";
//   html.setAttribute("data-theme", dark ? "light" : "dark");
//   localStorage.setItem("algviz-admin-theme", dark ? "light" : "dark");
// }
// (function () {
//   const saved = localStorage.getItem("algviz-admin-theme");
//   if (saved) document.documentElement.setAttribute("data-theme", saved);
// })();

// /* ═══════════════════════════════════════
//    NAVIGATION
// ═══════════════════════════════════════ */
// const TAB_TITLES = {
//   dashboard: ["fa-chart-pie", "Dashboard"],
//   users: ["fa-users", "Quản lý người dùng"],
//   exercises: ["fa-list-check", "Trắc nghiệm"],
//   theory: ["fa-book-open", "Lý thuyết"],
//   graphs: ["fa-project-diagram", "Kho đồ thị"],
// };

// function switchTab(tabId, el) {
//   document
//     .querySelectorAll(".content-tab")
//     .forEach((t) => t.classList.remove("active"));
//   document
//     .querySelectorAll(".nav-item")
//     .forEach((i) => i.classList.remove("active"));
//   document.getElementById("tab-" + tabId).classList.add("active");
//   if (el) el.classList.add("active");
//   const [icon, title] = TAB_TITLES[tabId] || ["fa-circle", ""];
//   document.getElementById("topbar-title").innerHTML =
//     `<i class="fas ${icon}"></i> ${title}`;
// }

// /* ═══════════════════════════════════════
//    API
// ═══════════════════════════════════════ */
// const API_BASE = "http://localhost:5107/api";

// /* ═══════════════════════════════════════
//    DATA & STATE
// ═══════════════════════════════════════ */
// let theoryData = [];
// let quizData = [];
// let usersData = [];
// let currentEditingType = null;
// let currentEditingId = null;
// let editingUserId = null;
// let deleteCallback = null;
// let quill;

// /* ─── MOCK DATA (offline fallback) ─── */
// const MOCK_USERS = [
//   {
//     id: 1,
//     name: "Nguyễn Văn An",
//     email: "an@email.com",
//     role: "Admin",
//     status: "Active",
//     createdAt: "2024-01-10",
//   },
//   {
//     id: 2,
//     name: "Trần Thị Bình",
//     email: "binh@email.com",
//     role: "Teacher",
//     status: "Active",
//     createdAt: "2024-02-14",
//   },
//   {
//     id: 3,
//     name: "Lê Hoàng Cường",
//     email: "cuong@email.com",
//     role: "Student",
//     status: "Active",
//     createdAt: "2024-03-05",
//   },
//   {
//     id: 4,
//     name: "Phạm Minh Đức",
//     email: "duc@email.com",
//     role: "Student",
//     status: "Inactive",
//     createdAt: "2024-03-18",
//   },
//   {
//     id: 5,
//     name: "Hoàng Thị Em",
//     email: "em@email.com",
//     role: "Student",
//     status: "Active",
//     createdAt: "2024-04-02",
//   },
//   {
//     id: 6,
//     name: "Vũ Quang Phúc",
//     email: "phuc@email.com",
//     role: "Teacher",
//     status: "Active",
//     createdAt: "2024-04-20",
//   },
// ];
// const MOCK_THEORY = [
//   {
//     id: 1,
//     title: "Đại cương về Đồ thị",
//     content: "Đồ thị là một tập hợp các đỉnh...",
//   },
//   {
//     id: 2,
//     title: "Thuật toán Dijkstra",
//     content: "Dùng để tìm đường đi ngắn nhất...",
//   },
//   {
//     id: 3,
//     title: "DFS & BFS",
//     content: "Hai thuật toán duyệt đồ thị cơ bản...",
//   },
// ];
// const MOCK_QUIZ = [
//   {
//     id: 1,
//     title: "BFS sử dụng cấu trúc dữ liệu nào?",
//     options: ["Stack", "Queue", "Heap", "Tree"],
//     correct: 1,
//   },
//   {
//     id: 2,
//     title: "Dijkstra không xử lý được trường hợp nào?",
//     options: [
//       "Đồ thị có hướng",
//       "Cạnh âm",
//       "Đỉnh cô lập",
//       "Đồ thị không liên thông",
//     ],
//     correct: 1,
//   },
// ];

// /* ─── LOAD FROM SERVER ─── */
// async function loadDataFromServer() {
//   try {
//     const [tRes, qRes, uRes] = await Promise.all([
//       fetch(`${API_BASE}/theories`).catch(() => null),
//       fetch(`${API_BASE}/quizzes`).catch(() => null),
//       fetch(`${API_BASE}/users`).catch(() => null),
//     ]);
//     if (tRes?.ok) theoryData = await tRes.json();
//     if (qRes?.ok) quizData = await qRes.json();
//     if (uRes?.ok) usersData = await uRes.json();
//     if (!tRes?.ok && !qRes?.ok && !uRes?.ok) throw new Error("all offline");
//   } catch (e) {
//     console.warn("API offline — dùng mock data");
//     usersData = [...MOCK_USERS];
//     theoryData = [...MOCK_THEORY];
//     quizData = [...MOCK_QUIZ];
//   }
//   renderAll();
// }

// /* ─── RENDER ALL ─── */
// function renderAll() {
//   renderDashboard();
//   renderUsers(usersData);
//   renderQuiz();
//   renderTheory();
//   document.getElementById("user-count-badge").textContent = usersData.length;
// }

// /* ═══════════════════════════════════════
//    DASHBOARD
// ═══════════════════════════════════════ */
// function renderDashboard() {
//   document.getElementById("dash-users").textContent = usersData.length;
//   document.getElementById("dash-quizzes").textContent = quizData.length;
//   document.getElementById("dash-theories").textContent = theoryData.length;
//   document.getElementById("user-count-text").textContent = usersData.length;

//   const activities = [
//     {
//       icon: "fas fa-user-plus",
//       color: "#22d3ee",
//       text: "Thêm người dùng Lê Hoàng Cường",
//       time: "5 phút trước",
//     },
//     {
//       icon: "fas fa-list-check",
//       color: "#6366f1",
//       text: "Tạo câu hỏi mới về BFS",
//       time: "1 giờ trước",
//     },
//     {
//       icon: "fas fa-book-open",
//       color: "#10b981",
//       text: "Cập nhật bài giảng Dijkstra",
//       time: "2 giờ trước",
//     },
//     {
//       icon: "fas fa-project-diagram",
//       color: "#f59e0b",
//       text: 'Lưu đồ thị mẫu "SP-Example"',
//       time: "Hôm qua",
//     },
//   ];
//   document.getElementById("recent-activity").innerHTML = activities
//     .map(
//       (a) => `
//     <div style="display:flex;align-items:center;gap:.8rem;padding:.6rem .8rem;border-radius:var(--r-md);transition:background .15s;cursor:default"
//          onmouseover="this.style.background='var(--bg-2)'" onmouseout="this.style.background=''">
//       <div style="width:34px;height:34px;border-radius:50%;background:${a.color}20;display:flex;align-items:center;justify-content:center;flex-shrink:0">
//         <i class="${a.icon}" style="color:${a.color};font-size:.8rem"></i>
//       </div>
//       <div style="flex:1;min-width:0">
//         <div style="font-size:.83rem;color:var(--text);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.text}</div>
//         <div style="font-size:.7rem;color:var(--text-3);margin-top:.1rem">${a.time}</div>
//       </div>
//     </div>
//   `,
//     )
//     .join("");
// }

// /* ═══════════════════════════════════════
//    USERS
// ═══════════════════════════════════════ */
// const ROLE_BADGE = {
//   Admin: "badge-cyan",
//   Teacher: "badge-blue",
//   Student: "badge-gray",
// };
// const AVATAR_COLORS = [
//   "#22d3ee",
//   "#6366f1",
//   "#10b981",
//   "#f59e0b",
//   "#a855f7",
//   "#ef4444",
//   "#3b82f6",
// ];

// function userInitials(name) {
//   const parts = name.trim().split(" ");
//   return parts.length >= 2
//     ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
//     : name.slice(0, 2).toUpperCase();
// }

// function renderUsers(list) {
//   const tbody = document.getElementById("user-tbody");
//   if (!list || !list.length) {
//     tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
//       <div class="empty-icon"><i class="fas fa-users"></i></div>
//       <div class="empty-title">Không có người dùng nào</div>
//     </div></td></tr>`;
//     return;
//   }
//   tbody.innerHTML = list
//     .map((u) => {
//       const color = AVATAR_COLORS[u.id % AVATAR_COLORS.length];
//       const isActive = u.status === "Active";
//       return `
//     <tr>
//       <td>
//         <div class="avatar-cell">
//           <div class="user-avatar" style="background:${color}">${userInitials(u.name)}</div>
//           <div>
//             <div class="cell-name">${u.name}</div>
//             <div class="cell-sub">#${u.id}</div>
//           </div>
//         </div>
//       </td>
//       <td style="font-family:var(--mono);font-size:.8rem">${u.email}</td>
//       <td><span class="badge ${ROLE_BADGE[u.role] || "badge-gray"}">${u.role}</span></td>
//       <td>
//         <span class="badge ${isActive ? "badge-green" : "badge-red"}">
//           <span class="status-dot ${isActive ? "dot-green" : "dot-red"}"></span>
//           ${isActive ? "Hoạt động" : "Tạm khóa"}
//         </span>
//       </td>
//       <td style="color:var(--text-3);font-size:.8rem">${u.createdAt || "—"}</td>
//       <td>
//         <div class="action-group">
//           <button class="btn-action" title="Chỉnh sửa" onclick="editUser(${u.id})"><i class="fas fa-pen"></i></button>
//           <button class="btn-action" title="Đổi trạng thái" onclick="toggleUserStatus(${u.id})">
//             <i class="fas fa-toggle-${isActive ? "on" : "off"}"></i>
//           </button>
//           <button class="btn-action danger" title="Xóa" onclick="promptDeleteUser(${u.id})"><i class="fas fa-trash-alt"></i></button>
//         </div>
//       </td>
//     </tr>`;
//     })
//     .join("");
// }

// function filterUsers() {
//   const q = document.getElementById("user-search").value.toLowerCase();
//   const role = document.getElementById("role-filter").value;
//   const status = document.getElementById("status-filter").value;
//   const filtered = usersData.filter(
//     (u) =>
//       (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
//       (!role || u.role === role) &&
//       (!status || u.status === status),
//   );
//   renderUsers(filtered);
//   document.getElementById("user-count-text").textContent = filtered.length;
// }

// function openUserModal(user = null) {
//   editingUserId = user ? user.id : null;
//   document.getElementById("user-modal-title").textContent = user
//     ? "Chỉnh sửa người dùng"
//     : "Thêm người dùng";
//   const nameParts = user ? user.name.split(" ") : [];
//   document.getElementById("u-firstname").value = nameParts.length
//     ? nameParts[nameParts.length - 1]
//     : "";
//   document.getElementById("u-lastname").value =
//     nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "";
//   document.getElementById("u-email").value = user?.email || "";
//   document.getElementById("u-role").value = user?.role || "Student";
//   document.getElementById("u-status").value = user?.status || "Active";
//   document.getElementById("u-password").value = "";
//   document.getElementById("modal-user").classList.add("show");
// }

// function editUser(id) {
//   const u = usersData.find((u) => u.id === id);
//   if (u) openUserModal(u);
// }

// function closeUserModal() {
//   document.getElementById("modal-user").classList.remove("show");
// }

// async function saveUser() {
//   const last = document.getElementById("u-lastname").value.trim();
//   const first = document.getElementById("u-firstname").value.trim();
//   const email = document.getElementById("u-email").value.trim();
//   const role = document.getElementById("u-role").value;
//   const status = document.getElementById("u-status").value;
//   if (!first || !email) {
//     alert("Vui lòng nhập đầy đủ tên và email.");
//     return;
//   }

//   const payload = {
//     name: last ? last + " " + first : first,
//     email,
//     role,
//     status,
//   };

//   if (editingUserId) {
//     try {
//       await fetch(`${API_BASE}/users/${editingUserId}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ ...payload, id: editingUserId }),
//       });
//     } catch {}
//     const idx = usersData.findIndex((u) => u.id === editingUserId);
//     if (idx !== -1) usersData[idx] = { ...usersData[idx], ...payload };
//   } else {
//     const newId = Math.max(0, ...usersData.map((u) => u.id)) + 1;
//     const newUser = {
//       ...payload,
//       id: newId,
//       createdAt: new Date().toISOString().slice(0, 10),
//     };
//     try {
//       await fetch(`${API_BASE}/users`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(newUser),
//       });
//     } catch {}
//     usersData.push(newUser);
//   }

//   closeUserModal();
//   renderUsers(usersData);
//   renderDashboard();
//   document.getElementById("user-count-badge").textContent = usersData.length;
// }

// function toggleUserStatus(id) {
//   const u = usersData.find((u) => u.id === id);
//   if (!u) return;
//   u.status = u.status === "Active" ? "Inactive" : "Active";
//   renderUsers(usersData);
// }

// function promptDeleteUser(id) {
//   const u = usersData.find((u) => u.id === id);
//   document.getElementById("delete-text").textContent =
//     `Bạn có chắc chắn muốn xóa người dùng "${u?.name}"?`;
//   deleteCallback = () => {
//     usersData = usersData.filter((u) => u.id !== id);
//     renderUsers(usersData);
//     renderDashboard();
//     document.getElementById("user-count-badge").textContent = usersData.length;
//     try {
//       fetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
//     } catch {}
//   };
//   document.getElementById("delete-overlay").classList.add("show");
// }

// function exportUsers() {
//   const csv = [
//     "ID,Tên,Email,Vai trò,Trạng thái,Ngày tạo",
//     ...usersData.map(
//       (u) =>
//         `${u.id},"${u.name}","${u.email}",${u.role},${u.status},${u.createdAt || ""}`,
//     ),
//   ].join("\n");
//   const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
//   const a = document.createElement("a");
//   a.href = URL.createObjectURL(blob);
//   a.download = "users.csv";
//   a.click();
// }

// /* ═══════════════════════════════════════
//    DELETE OVERLAY
// ═══════════════════════════════════════ */
// function closeDeleteOverlay() {
//   document.getElementById("delete-overlay").classList.remove("show");
//   deleteCallback = null;
// }
// function confirmDelete() {
//   if (deleteCallback) deleteCallback();
//   closeDeleteOverlay();
// }

// /* ═══════════════════════════════════════
//    THEORY
// ═══════════════════════════════════════ */
// function renderTheory() {
//   const el = document.getElementById("theory-list");
//   if (!theoryData.length) {
//     el.innerHTML = `<div class="empty-state">
//       <div class="empty-icon"><i class="fas fa-book-open"></i></div>
//       <div class="empty-title">Chưa có bài giảng nào</div>
//       <div class="empty-sub">Nhấn "+ Bài giảng mới" để thêm</div>
//     </div>`;
//     return;
//   }
//   el.innerHTML = theoryData
//     .map(
//       (t) => `
//     <div class="content-item">
//       <div class="content-item-icon" style="background:rgba(34,211,238,.1);color:#22d3ee"><i class="fas fa-book-open"></i></div>
//       <div class="content-item-body">
//         <div class="content-item-title">${t.title}</div>
//         <div class="content-item-meta"><span><i class="fas fa-tag"></i> Lý thuyết</span><span>ID: ${t.id}</span></div>
//       </div>
//       <div class="action-group">
//         <button class="btn-action" onclick="editTheory(${t.id})"><i class="fas fa-pen"></i></button>
//         <button class="btn-action danger" onclick="promptDeleteContent('theory',${t.id},'${t.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash-alt"></i></button>
//       </div>
//     </div>
//   `,
//     )
//     .join("");
// }

// function createNewTheory() {
//   currentEditingType = "theory";
//   currentEditingId = null;
//   document.getElementById("modal-title").textContent = "Thêm bài giảng";
//   document.getElementById("modal-icon").className = "fas fa-book-open";
//   document.getElementById("content-title").value = "";
//   document.getElementById("quiz-options").style.display = "none";
//   quill.root.innerHTML = "";
//   document.getElementById("modal-editor").classList.add("show");
// }

// function editTheory(id) {
//   const item = theoryData.find((t) => t.id === id);
//   currentEditingType = "theory";
//   currentEditingId = id;
//   document.getElementById("modal-title").textContent = "Chỉnh sửa lý thuyết";
//   document.getElementById("modal-icon").className = "fas fa-book-open";
//   document.getElementById("content-title").value = item.title;
//   document.getElementById("quiz-options").style.display = "none";
//   quill.root.innerHTML = item.content || "";
//   document.getElementById("modal-editor").classList.add("show");
// }

// /* ═══════════════════════════════════════
//    QUIZ
// ═══════════════════════════════════════ */
// function renderQuiz() {
//   const el = document.getElementById("exercise-list");
//   if (!quizData.length) {
//     el.innerHTML = `<div class="empty-state">
//       <div class="empty-icon"><i class="fas fa-list-check"></i></div>
//       <div class="empty-title">Chưa có câu hỏi nào</div>
//       <div class="empty-sub">Nhấn "+ Câu hỏi mới" để thêm</div>
//     </div>`;
//     return;
//   }
//   el.innerHTML = quizData
//     .map(
//       (q) => `
//     <div class="content-item">
//       <div class="content-item-icon" style="background:rgba(99,102,241,.1);color:#818cf8"><i class="fas fa-list-check"></i></div>
//       <div class="content-item-body">
//         <div class="content-item-title">${q.title}</div>
//         <div class="content-item-meta"><span><i class="fas fa-check-circle"></i> Trắc nghiệm</span><span>${q.options?.length || 0} lựa chọn</span></div>
//       </div>
//       <div class="action-group">
//         <button class="btn-action" onclick="editQuiz(${q.id})"><i class="fas fa-pen"></i></button>
//         <button class="btn-action danger" onclick="promptDeleteContent('quiz',${q.id},'${q.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash-alt"></i></button>
//       </div>
//     </div>
//   `,
//     )
//     .join("");
// }

// function createNewQuiz() {
//   currentEditingType = "quiz";
//   currentEditingId = null;
//   document.getElementById("modal-title").textContent = "Tạo câu hỏi mới";
//   document.getElementById("modal-icon").className = "fas fa-list-check";
//   document.getElementById("content-title").value = "";
//   document.getElementById("quiz-options").style.display = "block";
//   document.querySelectorAll(".opt-text").forEach((i) => (i.value = ""));
//   quill.root.innerHTML = "";
//   document.getElementById("modal-editor").classList.add("show");
// }

// function editQuiz(id) {
//   const item = quizData.find((q) => q.id === id);
//   currentEditingType = "quiz";
//   currentEditingId = id;
//   document.getElementById("modal-title").textContent = "Chỉnh sửa câu hỏi";
//   document.getElementById("modal-icon").className = "fas fa-list-check";
//   document.getElementById("content-title").value = item.title;
//   document.getElementById("quiz-options").style.display = "block";
//   const opts = document.querySelectorAll(".opt-text");
//   (item.options || []).forEach((o, i) => {
//     if (opts[i]) opts[i].value = typeof o === "string" ? o : o.optionText || "";
//   });
//   quill.root.innerHTML = item.question || "";
//   document.getElementById("modal-editor").classList.add("show");
// }

// function promptDeleteContent(type, id, title) {
//   document.getElementById("delete-text").textContent =
//     `Bạn có chắc chắn muốn xóa "${title}"?`;
//   deleteCallback = async () => {
//     const endpoint = type === "theory" ? "theories" : "quizzes";
//     try {
//       await fetch(`${API_BASE}/${endpoint}/${id}`, { method: "DELETE" });
//     } catch {}
//     if (type === "theory") {
//       theoryData = theoryData.filter((t) => t.id !== id);
//       renderTheory();
//     } else {
//       quizData = quizData.filter((q) => q.id !== id);
//       renderQuiz();
//     }
//     renderDashboard();
//   };
//   document.getElementById("delete-overlay").classList.add("show");
// }

// /* ═══════════════════════════════════════
//    SAVE MODAL (theory / quiz)
// ═══════════════════════════════════════ */
// async function saveModalData() {
//   const title = document.getElementById("content-title").value.trim();
//   const content = quill.root.innerHTML;
//   if (!title) {
//     document.getElementById("content-title").focus();
//     return;
//   }

//   const isTheory = currentEditingType === "theory";
//   const endpoint = isTheory ? "theories" : "quizzes";
//   let payload = { title };

//   if (isTheory) {
//     payload.content = content;
//   } else {
//     const options = Array.from(document.querySelectorAll(".opt-text")).map(
//       (inp, i) => ({
//         quizId: currentEditingId || 0,
//         optionText: inp.value,
//         isCorrect:
//           document.querySelectorAll('input[name="ans"]')[i]?.checked || false,
//       }),
//     );
//     payload.question = content;
//     payload.options = options;
//   }

//   const method = currentEditingId ? "PUT" : "POST";
//   const url = currentEditingId
//     ? `${API_BASE}/${endpoint}/${currentEditingId}`
//     : `${API_BASE}/${endpoint}`;

//   try {
//     const r = await fetch(url, {
//       method,
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });
//     if (r.ok) {
//       closeModal();
//       loadDataFromServer();
//       return;
//     }
//   } catch {}

//   // Offline fallback
//   if (currentEditingId) {
//     if (isTheory) {
//       const i = theoryData.findIndex((t) => t.id === currentEditingId);
//       if (i !== -1) theoryData[i] = { ...theoryData[i], ...payload };
//     } else {
//       const i = quizData.findIndex((q) => q.id === currentEditingId);
//       if (i !== -1) quizData[i] = { ...quizData[i], ...payload };
//     }
//   } else {
//     const newId = Date.now();
//     if (isTheory) theoryData.push({ id: newId, ...payload });
//     else quizData.push({ id: newId, ...payload });
//   }
//   closeModal();
//   renderTheory();
//   renderQuiz();
//   renderDashboard();
// }

// function closeModal() {
//   document.getElementById("modal-editor").classList.remove("show");
//   currentEditingId = null;
// }

// /* ═══════════════════════════════════════
//    QUILL
// ═══════════════════════════════════════ */
// function initQuill() {
//   quill = new Quill("#editor-container", {
//     theme: "snow",
//     modules: {
//       toolbar: [
//         ["bold", "italic", "underline"],
//         ["blockquote", "code-block"],
//         ["link"],
//         ["clean"],
//       ],
//     },
//   });
// }

// /* ═══════════════════════════════════════
//    GRAPH
// ═══════════════════════════════════════ */
// let nodes = [],
//   links = [],
//   sourceNode = null,
//   dragLine = null;
// let pendingEdgeData = null,
//   deletingNode = null;
// const svg = d3.select("#graph-svg");

// function getNextAvailableId() {
//   const ids = nodes.map((n) => n.id);
//   for (let c = 65; c <= 90; c++) {
//     const ch = String.fromCharCode(c);
//     if (!ids.includes(ch)) return ch;
//   }
//   return "N" + (nodes.length + 1);
// }

// function updateSVGSize() {
//   const wrap = document.querySelector(".canvas-wrap");
//   const el = document.getElementById("graph-svg");
//   if (wrap && el) {
//     el.setAttribute("width", wrap.clientWidth);
//     el.setAttribute("height", wrap.clientHeight);
//   }
// }

// function renderGraph() {
//   svg.selectAll("*").remove();

//   svg
//     .selectAll("line")
//     .data(links)
//     .enter()
//     .append("line")
//     .attr("x1", (d) => d.source.x)
//     .attr("y1", (d) => d.source.y)
//     .attr("x2", (d) => d.target.x)
//     .attr("y2", (d) => d.target.y)
//     .attr("stroke", "#334155")
//     .attr("stroke-width", 2);

//   svg
//     .selectAll(".weight-label")
//     .data(links)
//     .enter()
//     .append("text")
//     .attr("class", "weight-text")
//     .attr("x", (d) => (d.source.x + d.target.x) / 2)
//     .attr("y", (d) => (d.source.y + d.target.y) / 2 - 10)
//     .attr("text-anchor", "middle")
//     .text((d) => d.weight);

//   const gNodes = svg
//     .selectAll("g.node")
//     .data(nodes)
//     .enter()
//     .append("g")
//     .attr("class", "node")
//     .on("dblclick", (e, d) => {
//       e.stopPropagation();
//       openDeleteNodeOverlay(d);
//     })
//     .call(
//       d3
//         .drag()
//         .filter((e) => !e.shiftKey)
//         .on("drag", (e, d) => {
//           d.x = e.x;
//           d.y = e.y;
//           renderGraph();
//         }),
//     );

//   gNodes
//     .append("circle")
//     .attr("r", 22)
//     .attr("cx", (d) => d.x)
//     .attr("cy", (d) => d.y)
//     .attr("fill", "#1e293b")
//     .attr("stroke", "#22d3ee")
//     .attr("stroke-width", 2);

//   gNodes
//     .append("text")
//     .attr("x", (d) => d.x)
//     .attr("y", (d) => d.y)
//     .attr("text-anchor", "middle")
//     .attr("dy", ".35em")
//     .attr("fill", "#e2e8f0")
//     .attr("font-family", "JetBrains Mono, monospace")
//     .attr("font-size", "12")
//     .attr("font-weight", "600")
//     .text((d) => d.id);
// }

// svg.on("mousedown", (e) => {
//   const [x, y] = d3.pointer(e);
//   const target = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 25);

//   if (e.shiftKey && e.button === 0 && target) {
//     e.preventDefault();
//     sourceNode = target;
//     dragLine = svg
//       .append("line")
//       .attr("stroke", "#22d3ee")
//       .attr("stroke-dasharray", "6,4")
//       .attr("x1", target.x)
//       .attr("y1", target.y)
//       .attr("x2", x)
//       .attr("y2", y);
//     return;
//   }
//   if (e.button === 0 && !target) {
//     nodes.push({ id: getNextAvailableId(), x, y });
//     renderGraph();
//   }
// });

// svg.on("mousemove", (e) => {
//   if (dragLine) {
//     const [x, y] = d3.pointer(e);
//     dragLine.attr("x2", x).attr("y2", y);
//   }
// });

// svg.on("mouseup", (e) => {
//   if (!sourceNode) return;
//   const [x, y] = d3.pointer(e);
//   const target = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 25);
//   if (target && target !== sourceNode)
//     openEdgeWeightOverlay(sourceNode, target);
//   if (dragLine) dragLine.remove();
//   sourceNode = null;
//   dragLine = null;
// });

// svg.on("contextmenu", (e) => e.preventDefault());

// function openDeleteNodeOverlay(node) {
//   deletingNode = node;
//   document.getElementById("delete-text").textContent =
//     `Xóa đỉnh "${node.id}" và tất cả cạnh liên quan?`;
//   deleteCallback = () => {
//     nodes = nodes.filter((n) => n.id !== node.id);
//     links = links.filter(
//       (l) => l.source.id !== node.id && l.target.id !== node.id,
//     );
//     renderGraph();
//   };
//   document.getElementById("delete-overlay").classList.add("show");
// }

// function openEdgeWeightOverlay(source, target) {
//   pendingEdgeData = { source, target };
//   const input = document.getElementById("edge-weight-input");
//   input.value = "";
//   document.getElementById("edge-overlay").classList.add("show");
//   setTimeout(() => input.focus(), 60);
// }

// function confirmEdgeWeight() {
//   const w = document.getElementById("edge-weight-input").value.trim();
//   if (!w || isNaN(w) || +w <= 0) {
//     document.getElementById("edge-weight-input").focus();
//     return;
//   }
//   links.push({
//     source: pendingEdgeData.source,
//     target: pendingEdgeData.target,
//     weight: w,
//   });
//   document.getElementById("edge-overlay").classList.remove("show");
//   pendingEdgeData = null;
//   renderGraph();
// }

// function cancelEdgeWeight() {
//   document.getElementById("edge-overlay").classList.remove("show");
//   pendingEdgeData = null;
// }

// document.addEventListener("DOMContentLoaded", () => {
//   document
//     .getElementById("edge-weight-input")
//     .addEventListener("keydown", (e) => {
//       if (e.key === "Enter") confirmEdgeWeight();
//       if (e.key === "Escape") cancelEdgeWeight();
//     });
// });

// async function saveGraph() {
//   const name = document.getElementById("g-name").value.trim();
//   if (!name) {
//     document.getElementById("g-name").focus();
//     return;
//   }
//   const payload = {
//     name,
//     nodes: JSON.stringify(nodes),
//     links: JSON.stringify(
//       links.map((l) => ({
//         source: l.source.id || l.source,
//         target: l.target.id || l.target,
//         weight: l.weight,
//       })),
//     ),
//   };
//   try {
//     const r = await fetch(`${API_BASE}/graphs`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });
//     if (r.ok) {
//       showToast('Đã lưu đồ thị "' + name + '"', "success");
//       return;
//     }
//   } catch {}
//   showToast("Đã lưu cục bộ (server offline)", "warning");
// }

// function resetGraph() {
//   nodes = [];
//   links = [];
//   renderGraph();
//   document.getElementById("g-name").value = "";
// }

// window.addEventListener("resize", () => {
//   updateSVGSize();
//   renderGraph();
// });

// /* ═══════════════════════════════════════
//    TOAST
// ═══════════════════════════════════════ */
// function showToast(msg, type = "success") {
//   const colors = { success: "#10b981", error: "#ef4444", warning: "#f59e0b" };
//   const icons = {
//     success: "fa-check-circle",
//     error: "fa-times-circle",
//     warning: "fa-exclamation-circle",
//   };
//   const t = document.createElement("div");
//   t.style.cssText = `
//     position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;
//     display:flex;align-items:center;gap:.7rem;
//     background:var(--surface);border:1px solid ${colors[type]}44;
//     border-radius:var(--r-lg);padding:.8rem 1.1rem;
//     box-shadow:0 8px 24px rgba(0,0,0,.3);
//     font-size:.85rem;color:var(--text);font-family:var(--font);
//     animation:slideUp .3s var(--ease) both;max-width:320px;`;
//   t.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]}"></i><span>${msg}</span>`;
//   document.body.appendChild(t);
//   setTimeout(() => {
//     t.style.opacity = "0";
//     t.style.transform = "translateY(10px)";
//     t.style.transition = ".3s";
//     setTimeout(() => t.remove(), 300);
//   }, 3000);
// }

// /* ═══════════════════════════════════════
//    BOOT
// ═══════════════════════════════════════ */
// document.addEventListener("DOMContentLoaded", () => {
//   initQuill();
//   updateSVGSize();
//   renderGraph();
//   loadDataFromServer();
//   document.querySelector(".nav-item").classList.add("active");
// });
function toggleTheme() {
  const html = document.documentElement;
  const dark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", dark ? "light" : "dark");
  localStorage.setItem("algviz-admin-theme", dark ? "light" : "dark");
}
(function () {
  const saved = localStorage.getItem("algviz-admin-theme");
  if (saved) document.documentElement.setAttribute("data-theme", saved);
})();

const TAB_TITLES = {
  dashboard: ["fa-chart-pie", "Dashboard"],
  users: ["fa-users", "Quản lý người dùng"],
  exercises: ["fa-list-check", "Trắc nghiệm"],
  theory: ["fa-book-open", "Lý thuyết"],
  graphs: ["fa-project-diagram", "Kho đồ thị"],
  "game-pixeljump": ["fa-gamepad", "Pixel Jump"],
  "game-carogame": ["fa-chess-board", "Cờ Caro"],
  "game-racegame": ["fa-car", "Chạy xe"],
};

function switchTab(tabId, el) {
  document
    .querySelectorAll(".content-tab")
    .forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((i) => {
    if (!i.querySelector(".nav-chevron")) i.classList.remove("active");
  });
  document
    .querySelectorAll(".nav-sub-item")
    .forEach((i) => i.classList.remove("active"));
  document.getElementById("tab-" + tabId).classList.add("active");
  if (el) {
    if (el.classList.contains("nav-item")) {
      document.querySelectorAll(".nav-item").forEach((i) => {
        if (!i.querySelector(".nav-chevron")) i.classList.remove("active");
      });
      el.classList.add("active");
    }
  }
  const [icon, title] = TAB_TITLES[tabId] || ["fa-circle", ""];
  document.getElementById("topbar-title").innerHTML =
    `<i class="fas ${icon}"></i> ${title}`;
}

function toggleGameNav(gameId, el) {
  const sub = document.getElementById("sub-" + gameId);
  const isOpen = sub.classList.contains("open");
  document
    .querySelectorAll(".nav-sub")
    .forEach((s) => s.classList.remove("open"));
  document
    .querySelectorAll(".nav-item[id^='nav-game']")
    .forEach((i) => i.classList.remove("open", "active"));
  if (!isOpen) {
    sub.classList.add("open");
    el.classList.add("open", "active");
    switchGameSubTab(gameId, "overview", null);
  }
}

function switchGameSubTab(gameId, subTab, el) {
  document
    .querySelectorAll(".nav-sub-item")
    .forEach((i) => i.classList.remove("active"));
  if (el) el.classList.add("active");
  switchTab("game-" + gameId, null);
  document.getElementById("nav-game-" + gameId).classList.add("active");
  const [icon, title] = TAB_TITLES["game-" + gameId] || ["fa-gamepad", ""];
  document.getElementById("topbar-title").innerHTML =
    `<i class="fas ${icon}"></i> ${title}`;
}

const API_BASE = "http://localhost:5107/api";
let theoryData = [],
  quizData = [],
  usersData = [];
let currentEditingType = null,
  currentEditingId = null,
  editingUserId = null;
let deleteCallback = null,
  quill;
let currentGameSettings = null;

const MOCK_USERS = [
  {
    id: 1,
    name: "Nguyễn Văn An",
    email: "an@email.com",
    role: "Admin",
    status: "Active",
    createdAt: "2024-01-10",
  },
  {
    id: 2,
    name: "Trần Thị Bình",
    email: "binh@email.com",
    role: "Teacher",
    status: "Active",
    createdAt: "2024-02-14",
  },
  {
    id: 3,
    name: "Lê Hoàng Cường",
    email: "cuong@email.com",
    role: "Student",
    status: "Active",
    createdAt: "2024-03-05",
  },
  {
    id: 4,
    name: "Phạm Minh Đức",
    email: "duc@email.com",
    role: "Student",
    status: "Inactive",
    createdAt: "2024-03-18",
  },
  {
    id: 5,
    name: "Hoàng Thị Em",
    email: "em@email.com",
    role: "Student",
    status: "Active",
    createdAt: "2024-04-02",
  },
  {
    id: 6,
    name: "Vũ Quang Phúc",
    email: "phuc@email.com",
    role: "Teacher",
    status: "Active",
    createdAt: "2024-04-20",
  },
];
const MOCK_THEORY = [
  {
    id: 1,
    title: "Đại cương về Đồ thị",
    content: "Đồ thị là một tập hợp các đỉnh...",
  },
  {
    id: 2,
    title: "Thuật toán Dijkstra",
    content: "Dùng để tìm đường đi ngắn nhất...",
  },
  {
    id: 3,
    title: "DFS & BFS",
    content: "Hai thuật toán duyệt đồ thị cơ bản...",
  },
];
const MOCK_QUIZ = [
  {
    id: 1,
    title: "BFS sử dụng cấu trúc dữ liệu nào?",
    options: ["Stack", "Queue", "Heap", "Tree"],
    correct: 1,
  },
  {
    id: 2,
    title: "Dijkstra không xử lý được trường hợp nào?",
    options: [
      "Đồ thị có hướng",
      "Cạnh âm",
      "Đỉnh cô lập",
      "Đồ thị không liên thông",
    ],
    correct: 1,
  },
];

const MOCK_LEADERBOARDS = {
  pixeljump: [
    { id: 1, name: "Nguyễn Văn An", score: 8450, level: 12, plays: 34 },
    { id: 2, name: "Lê Hoàng Cường", score: 7200, level: 10, plays: 28 },
    { id: 3, name: "Hoàng Thị Em", score: 6800, level: 9, plays: 22 },
    { id: 4, name: "Phạm Minh Đức", score: 5100, level: 7, plays: 18 },
    { id: 5, name: "Vũ Quang Phúc", score: 3900, level: 5, plays: 11 },
  ],
  carogame: [
    { id: 1, name: "Trần Thị Bình", wins: 18, losses: 4, rate: 82 },
    { id: 2, name: "Nguyễn Văn An", wins: 14, losses: 7, rate: 67 },
    { id: 3, name: "Lê Hoàng Cường", wins: 11, losses: 9, rate: 55 },
    { id: 4, name: "Hoàng Thị Em", wins: 8, losses: 12, rate: 40 },
    { id: 5, name: "Phạm Minh Đức", wins: 5, losses: 14, rate: 26 },
  ],
  racegame: [
    {
      id: 1,
      name: "Trần Thị Bình",
      bestTime: "3:12",
      map: "Hà Nội",
      plays: 41,
    },
    {
      id: 2,
      name: "Vũ Quang Phúc",
      bestTime: "3:48",
      map: "Hồ Chí Minh",
      plays: 33,
    },
    {
      id: 3,
      name: "Nguyễn Văn An",
      bestTime: "4:05",
      map: "Hà Nội",
      plays: 27,
    },
    {
      id: 4,
      name: "Hoàng Thị Em",
      bestTime: "4:33",
      map: "Đà Nẵng",
      plays: 19,
    },
    {
      id: 5,
      name: "Lê Hoàng Cường",
      bestTime: "5:10",
      map: "Hồ Chí Minh",
      plays: 14,
    },
  ],
};

const GAME_SETTINGS_CONFIG = {
  pixeljump: {
    title: "Pixel Jump — Cài đặt",
    fields: [
      {
        label: "Tốc độ ban đầu",
        id: "pj-speed",
        type: "number",
        value: "3",
        min: "1",
        max: "10",
      },
      {
        label: "Tần suất chướng ngại vật",
        id: "pj-obstacle",
        type: "number",
        value: "4",
        min: "1",
        max: "10",
      },
      {
        label: "Cho phép chơi offline",
        id: "pj-offline",
        type: "toggle",
        value: true,
      },
      {
        label: "Hiển thị đường BFS",
        id: "pj-bfs-vis",
        type: "toggle",
        value: false,
      },
      {
        label: "Giới hạn màn chơi",
        id: "pj-maxlevel",
        type: "number",
        value: "20",
        min: "5",
        max: "100",
      },
    ],
  },
  carogame: {
    title: "Cờ Caro — Cài đặt",
    fields: [
      {
        label: "Độ sâu Minimax (1-8)",
        id: "cg-depth",
        type: "number",
        value: "4",
        min: "1",
        max: "8",
      },
      {
        label: "Kích thước bàn cờ",
        id: "cg-size",
        type: "select",
        value: "10",
        options: ["8", "10", "12", "15"],
      },
      {
        label: "Thời gian giới hạn (giây)",
        id: "cg-timer",
        type: "number",
        value: "30",
        min: "10",
        max: "120",
      },
      {
        label: "Cho phép gợi ý nước đi",
        id: "cg-hint",
        type: "toggle",
        value: true,
      },
      {
        label: "Alpha-Beta pruning",
        id: "cg-alphabeta",
        type: "toggle",
        value: true,
      },
    ],
  },
  racegame: {
    title: "Chạy xe — Cài đặt",
    fields: [
      {
        label: "Số bản đồ tối đa",
        id: "rg-maps",
        type: "number",
        value: "6",
        min: "1",
        max: "20",
      },
      {
        label: "Hiện đường Dijkstra",
        id: "rg-dijkstra",
        type: "toggle",
        value: true,
      },
      {
        label: "Tốc độ xe mặc định",
        id: "rg-speed",
        type: "select",
        value: "medium",
        options: ["slow", "medium", "fast"],
      },
      {
        label: "Chế độ nhiên liệu",
        id: "rg-fuel",
        type: "toggle",
        value: false,
      },
      {
        label: "Giới hạn thời gian (phút)",
        id: "rg-timelimit",
        type: "number",
        value: "10",
        min: "2",
        max: "30",
      },
    ],
  },
};

async function loadDataFromServer() {
  try {
    const [tRes, qRes, uRes] = await Promise.all([
      fetch(`${API_BASE}/theories`).catch(() => null),
      fetch(`${API_BASE}/quizzes`).catch(() => null),
      fetch(`${API_BASE}/users`).catch(() => null),
    ]);
    if (tRes?.ok) theoryData = await tRes.json();
    if (qRes?.ok) quizData = await qRes.json();
    if (uRes?.ok) usersData = await uRes.json();
    if (!tRes?.ok && !qRes?.ok && !uRes?.ok) throw new Error("all offline");
  } catch (e) {
    usersData = [...MOCK_USERS];
    theoryData = [...MOCK_THEORY];
    quizData = [...MOCK_QUIZ];
  }
  renderAll();
}

function renderAll() {
  renderDashboard();
  renderUsers(usersData);
  renderQuiz();
  renderTheory();
  renderLeaderboard("pixeljump");
  renderLeaderboard("carogame");
  renderLeaderboard("racegame");
  document.getElementById("user-count-badge").textContent = usersData.length;
}

function renderDashboard() {
  document.getElementById("dash-users").textContent = usersData.length;
  document.getElementById("dash-quizzes").textContent = quizData.length;
  document.getElementById("dash-theories").textContent = theoryData.length;
  document.getElementById("user-count-text").textContent = usersData.length;
  const activities = [
    {
      icon: "fas fa-user-plus",
      color: "#22d3ee",
      text: "Thêm người dùng Lê Hoàng Cường",
      time: "5 phút trước",
    },
    {
      icon: "fas fa-gamepad",
      color: "#c084fc",
      text: "Pixel Jump: kỷ lục mới 8,450 điểm",
      time: "22 phút trước",
    },
    {
      icon: "fas fa-list-check",
      color: "#6366f1",
      text: "Tạo câu hỏi mới về BFS",
      time: "1 giờ trước",
    },
    {
      icon: "fas fa-chess-board",
      color: "#a855f7",
      text: "Cờ Caro: Trần Thị Bình thắng AI",
      time: "2 giờ trước",
    },
    {
      icon: "fas fa-book-open",
      color: "#10b981",
      text: "Cập nhật bài giảng Dijkstra",
      time: "3 giờ trước",
    },
    {
      icon: "fas fa-car",
      color: "#f59e0b",
      text: "Chạy xe: bản đồ Đà Nẵng được thêm mới",
      time: "Hôm qua",
    },
  ];
  document.getElementById("recent-activity").innerHTML = activities
    .map(
      (a) => `
    <div style="display:flex;align-items:center;gap:.8rem;padding:.6rem .8rem;border-radius:var(--r-md);transition:background .15s;cursor:default"
         onmouseover="this.style.background='var(--bg-2)'" onmouseout="this.style.background=''">
      <div style="width:34px;height:34px;border-radius:50%;background:${a.color}20;display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <i class="${a.icon}" style="color:${a.color};font-size:.8rem"></i>
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:.83rem;color:var(--text);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.text}</div>
        <div style="font-size:.7rem;color:var(--text-3);margin-top:.1rem">${a.time}</div>
      </div>
    </div>
  `,
    )
    .join("");
}

const ROLE_BADGE = {
  Admin: "badge-cyan",
  Teacher: "badge-blue",
  Student: "badge-gray",
};
const AVATAR_COLORS = [
  "#22d3ee",
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#ef4444",
  "#3b82f6",
];

function userInitials(name) {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function renderUsers(list) {
  const tbody = document.getElementById("user-tbody");
  if (!list || !list.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
      <div class="empty-icon"><i class="fas fa-users"></i></div>
      <div class="empty-title">Không có người dùng nào</div>
    </div></td></tr>`;
    return;
  }
  tbody.innerHTML = list
    .map((u) => {
      const color = AVATAR_COLORS[u.id % AVATAR_COLORS.length];
      const isActive = u.status === "Active";
      return `
    <tr>
      <td>
        <div class="avatar-cell">
          <div class="user-avatar" style="background:${color}">${userInitials(u.name)}</div>
          <div>
            <div class="cell-name">${u.name}</div>
            <div class="cell-sub">#${u.id}</div>
          </div>
        </div>
      </td>
      <td style="font-family:var(--mono);font-size:.8rem">${u.email}</td>
      <td><span class="badge ${ROLE_BADGE[u.role] || "badge-gray"}">${u.role}</span></td>
      <td>
        <span class="badge ${isActive ? "badge-green" : "badge-red"}">
          <span class="status-dot ${isActive ? "dot-green" : "dot-red"}"></span>
          ${isActive ? "Hoạt động" : "Tạm khóa"}
        </span>
      </td>
      <td style="color:var(--text-3);font-size:.8rem">${u.createdAt || "—"}</td>
      <td>
        <div class="action-group">
          <button class="btn-action" title="Chỉnh sửa" onclick="editUser(${u.id})"><i class="fas fa-pen"></i></button>
          <button class="btn-action" title="Đổi trạng thái" onclick="toggleUserStatus(${u.id})">
            <i class="fas fa-toggle-${isActive ? "on" : "off"}"></i>
          </button>
          <button class="btn-action danger" title="Xóa" onclick="promptDeleteUser(${u.id})"><i class="fas fa-trash-alt"></i></button>
        </div>
      </td>
    </tr>`;
    })
    .join("");
}

function filterUsers() {
  const q = document.getElementById("user-search").value.toLowerCase();
  const role = document.getElementById("role-filter").value;
  const status = document.getElementById("status-filter").value;
  const filtered = usersData.filter(
    (u) =>
      (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (!role || u.role === role) &&
      (!status || u.status === status),
  );
  renderUsers(filtered);
  document.getElementById("user-count-text").textContent = filtered.length;
}

function openUserModal(user = null) {
  editingUserId = user ? user.id : null;
  document.getElementById("user-modal-title").textContent = user
    ? "Chỉnh sửa người dùng"
    : "Thêm người dùng";
  const nameParts = user ? user.name.split(" ") : [];
  document.getElementById("u-firstname").value = nameParts.length
    ? nameParts[nameParts.length - 1]
    : "";
  document.getElementById("u-lastname").value =
    nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "";
  document.getElementById("u-email").value = user?.email || "";
  document.getElementById("u-role").value = user?.role || "Student";
  document.getElementById("u-status").value = user?.status || "Active";
  document.getElementById("u-password").value = "";
  document.getElementById("modal-user").classList.add("show");
}

function editUser(id) {
  const u = usersData.find((u) => u.id === id);
  if (u) openUserModal(u);
}

function closeUserModal() {
  document.getElementById("modal-user").classList.remove("show");
}

async function saveUser() {
  const last = document.getElementById("u-lastname").value.trim();
  const first = document.getElementById("u-firstname").value.trim();
  const email = document.getElementById("u-email").value.trim();
  const role = document.getElementById("u-role").value;
  const status = document.getElementById("u-status").value;
  if (!first || !email) {
    alert("Vui lòng nhập đầy đủ tên và email.");
    return;
  }
  const payload = {
    name: last ? last + " " + first : first,
    email,
    role,
    status,
  };
  if (editingUserId) {
    try {
      await fetch(`${API_BASE}/users/${editingUserId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, id: editingUserId }),
      });
    } catch {}
    const idx = usersData.findIndex((u) => u.id === editingUserId);
    if (idx !== -1) usersData[idx] = { ...usersData[idx], ...payload };
  } else {
    const newId = Math.max(0, ...usersData.map((u) => u.id)) + 1;
    const newUser = {
      ...payload,
      id: newId,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    try {
      await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
    } catch {}
    usersData.push(newUser);
  }
  closeUserModal();
  renderUsers(usersData);
  renderDashboard();
  document.getElementById("user-count-badge").textContent = usersData.length;
}

function toggleUserStatus(id) {
  const u = usersData.find((u) => u.id === id);
  if (!u) return;
  u.status = u.status === "Active" ? "Inactive" : "Active";
  renderUsers(usersData);
}

function promptDeleteUser(id) {
  const u = usersData.find((u) => u.id === id);
  document.getElementById("delete-text").textContent =
    `Bạn có chắc chắn muốn xóa người dùng "${u?.name}"?`;
  deleteCallback = () => {
    usersData = usersData.filter((u) => u.id !== id);
    renderUsers(usersData);
    renderDashboard();
    document.getElementById("user-count-badge").textContent = usersData.length;
    try {
      fetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
    } catch {}
  };
  document.getElementById("delete-overlay").classList.add("show");
}

function exportUsers() {
  const csv = [
    "ID,Tên,Email,Vai trò,Trạng thái,Ngày tạo",
    ...usersData.map(
      (u) =>
        `${u.id},"${u.name}","${u.email}",${u.role},${u.status},${u.createdAt || ""}`,
    ),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "users.csv";
  a.click();
}

function closeDeleteOverlay() {
  document.getElementById("delete-overlay").classList.remove("show");
  deleteCallback = null;
}
function confirmDelete() {
  if (deleteCallback) deleteCallback();
  closeDeleteOverlay();
}

function renderTheory() {
  const el = document.getElementById("theory-list");
  if (!theoryData.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon"><i class="fas fa-book-open"></i></div>
      <div class="empty-title">Chưa có bài giảng nào</div>
      <div class="empty-sub">Nhấn "+ Bài giảng mới" để thêm</div>
    </div>`;
    return;
  }
  el.innerHTML = theoryData
    .map(
      (t) => `
    <div class="content-item">
      <div class="content-item-icon" style="background:rgba(34,211,238,.1);color:#22d3ee"><i class="fas fa-book-open"></i></div>
      <div class="content-item-body">
        <div class="content-item-title">${t.title}</div>
        <div class="content-item-meta"><span><i class="fas fa-tag"></i> Lý thuyết</span><span>ID: ${t.id}</span></div>
      </div>
      <div class="action-group">
        <button class="btn-action" onclick="editTheory(${t.id})"><i class="fas fa-pen"></i></button>
        <button class="btn-action danger" onclick="promptDeleteContent('theory',${t.id},'${t.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash-alt"></i></button>
      </div>
    </div>
  `,
    )
    .join("");
}

function createNewTheory() {
  currentEditingType = "theory";
  currentEditingId = null;
  document.getElementById("modal-title").textContent = "Thêm bài giảng";
  document.getElementById("modal-icon").className = "fas fa-book-open";
  document.getElementById("content-title").value = "";
  document.getElementById("quiz-options").style.display = "none";
  quill.root.innerHTML = "";
  document.getElementById("modal-editor").classList.add("show");
}

function editTheory(id) {
  const item = theoryData.find((t) => t.id === id);
  currentEditingType = "theory";
  currentEditingId = id;
  document.getElementById("modal-title").textContent = "Chỉnh sửa lý thuyết";
  document.getElementById("modal-icon").className = "fas fa-book-open";
  document.getElementById("content-title").value = item.title;
  document.getElementById("quiz-options").style.display = "none";
  quill.root.innerHTML = item.content || "";
  document.getElementById("modal-editor").classList.add("show");
}

function renderQuiz() {
  const el = document.getElementById("exercise-list");
  if (!quizData.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon"><i class="fas fa-list-check"></i></div>
      <div class="empty-title">Chưa có câu hỏi nào</div>
      <div class="empty-sub">Nhấn "+ Câu hỏi mới" để thêm</div>
    </div>`;
    return;
  }
  el.innerHTML = quizData
    .map(
      (q) => `
    <div class="content-item">
      <div class="content-item-icon" style="background:rgba(99,102,241,.1);color:#818cf8"><i class="fas fa-list-check"></i></div>
      <div class="content-item-body">
        <div class="content-item-title">${q.title}</div>
        <div class="content-item-meta"><span><i class="fas fa-check-circle"></i> Trắc nghiệm</span><span>${q.options?.length || 0} lựa chọn</span></div>
      </div>
      <div class="action-group">
        <button class="btn-action" onclick="editQuiz(${q.id})"><i class="fas fa-pen"></i></button>
        <button class="btn-action danger" onclick="promptDeleteContent('quiz',${q.id},'${q.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash-alt"></i></button>
      </div>
    </div>
  `,
    )
    .join("");
}

function createNewQuiz() {
  currentEditingType = "quiz";
  currentEditingId = null;
  document.getElementById("modal-title").textContent = "Tạo câu hỏi mới";
  document.getElementById("modal-icon").className = "fas fa-list-check";
  document.getElementById("content-title").value = "";
  document.getElementById("quiz-options").style.display = "block";
  document.querySelectorAll(".opt-text").forEach((i) => (i.value = ""));
  quill.root.innerHTML = "";
  document.getElementById("modal-editor").classList.add("show");
}

function editQuiz(id) {
  const item = quizData.find((q) => q.id === id);
  currentEditingType = "quiz";
  currentEditingId = id;
  document.getElementById("modal-title").textContent = "Chỉnh sửa câu hỏi";
  document.getElementById("modal-icon").className = "fas fa-list-check";
  document.getElementById("content-title").value = item.title;
  document.getElementById("quiz-options").style.display = "block";
  const opts = document.querySelectorAll(".opt-text");
  (item.options || []).forEach((o, i) => {
    if (opts[i]) opts[i].value = typeof o === "string" ? o : o.optionText || "";
  });
  quill.root.innerHTML = item.question || "";
  document.getElementById("modal-editor").classList.add("show");
}

function promptDeleteContent(type, id, title) {
  document.getElementById("delete-text").textContent =
    `Bạn có chắc chắn muốn xóa "${title}"?`;
  deleteCallback = async () => {
    const endpoint = type === "theory" ? "theories" : "quizzes";
    try {
      await fetch(`${API_BASE}/${endpoint}/${id}`, { method: "DELETE" });
    } catch {}
    if (type === "theory") {
      theoryData = theoryData.filter((t) => t.id !== id);
      renderTheory();
    } else {
      quizData = quizData.filter((q) => q.id !== id);
      renderQuiz();
    }
    renderDashboard();
  };
  document.getElementById("delete-overlay").classList.add("show");
}

async function saveModalData() {
  const title = document.getElementById("content-title").value.trim();
  const content = quill.root.innerHTML;
  if (!title) {
    document.getElementById("content-title").focus();
    return;
  }
  const isTheory = currentEditingType === "theory";
  const endpoint = isTheory ? "theories" : "quizzes";
  let payload = { title };
  if (isTheory) {
    payload.content = content;
  } else {
    const options = Array.from(document.querySelectorAll(".opt-text")).map(
      (inp, i) => ({
        quizId: currentEditingId || 0,
        optionText: inp.value,
        isCorrect:
          document.querySelectorAll('input[name="ans"]')[i]?.checked || false,
      }),
    );
    payload.question = content;
    payload.options = options;
  }
  const method = currentEditingId ? "PUT" : "POST";
  const url = currentEditingId
    ? `${API_BASE}/${endpoint}/${currentEditingId}`
    : `${API_BASE}/${endpoint}`;
  try {
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      closeModal();
      loadDataFromServer();
      return;
    }
  } catch {}
  if (currentEditingId) {
    if (isTheory) {
      const i = theoryData.findIndex((t) => t.id === currentEditingId);
      if (i !== -1) theoryData[i] = { ...theoryData[i], ...payload };
    } else {
      const i = quizData.findIndex((q) => q.id === currentEditingId);
      if (i !== -1) quizData[i] = { ...quizData[i], ...payload };
    }
  } else {
    const newId = Date.now();
    if (isTheory) theoryData.push({ id: newId, ...payload });
    else quizData.push({ id: newId, ...payload });
  }
  closeModal();
  renderTheory();
  renderQuiz();
  renderDashboard();
}

function closeModal() {
  document.getElementById("modal-editor").classList.remove("show");
  currentEditingId = null;
}

function renderLeaderboard(gameId) {
  const data = MOCK_LEADERBOARDS[gameId];
  const tbody = document.getElementById(gameId + "-leaderboard");
  if (!tbody || !data) return;
  const rankClass = (i) =>
    i === 0 ? "rank-1" : i === 1 ? "rank-2" : i === 2 ? "rank-3" : "rank-other";
  if (gameId === "pixeljump") {
    const maxScore = Math.max(...data.map((d) => d.score));
    tbody.innerHTML = data
      .map(
        (d, i) => `
      <tr>
        <td><div class="rank-cell"><div class="rank-num ${rankClass(i)}">${i + 1}</div></div></td>
        <td>
          <div class="avatar-cell">
            <div class="user-avatar" style="background:${AVATAR_COLORS[d.id % AVATAR_COLORS.length]}">${userInitials(d.name)}</div>
            <div class="cell-name">${d.name}</div>
          </div>
        </td>
        <td>
          <div class="score-bar-wrap">
            <div class="score-bar"><div class="score-bar-fill" style="width:${((d.score / maxScore) * 100).toFixed(1)}%"></div></div>
            <span class="score-val">${d.score.toLocaleString()}</span>
          </div>
        </td>
        <td><span class="badge badge-amber">Màn ${d.level}</span></td>
        <td style="color:var(--text-3);font-size:.8rem">${d.plays} lượt</td>
        <td>
          <div class="action-group">
            <button class="btn-action danger" title="Xóa điểm" onclick="promptResetScore('${gameId}',${d.id},'${d.name}')"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      </tr>
    `,
      )
      .join("");
  } else if (gameId === "carogame") {
    tbody.innerHTML = data
      .map(
        (d, i) => `
      <tr>
        <td><div class="rank-cell"><div class="rank-num ${rankClass(i)}">${i + 1}</div></div></td>
        <td>
          <div class="avatar-cell">
            <div class="user-avatar" style="background:${AVATAR_COLORS[d.id % AVATAR_COLORS.length]}">${userInitials(d.name)}</div>
            <div class="cell-name">${d.name}</div>
          </div>
        </td>
        <td><span class="badge badge-green">${d.wins} thắng</span></td>
        <td><span class="badge badge-red">${d.losses} thua</span></td>
        <td>
          <div class="score-bar-wrap">
            <div class="score-bar"><div class="score-bar-fill" style="width:${d.rate}%"></div></div>
            <span class="score-val">${d.rate}%</span>
          </div>
        </td>
        <td>
          <div class="action-group">
            <button class="btn-action danger" title="Xóa điểm" onclick="promptResetScore('${gameId}',${d.id},'${d.name}')"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      </tr>
    `,
      )
      .join("");
  } else if (gameId === "racegame") {
    tbody.innerHTML = data
      .map(
        (d, i) => `
      <tr>
        <td><div class="rank-cell"><div class="rank-num ${rankClass(i)}">${i + 1}</div></div></td>
        <td>
          <div class="avatar-cell">
            <div class="user-avatar" style="background:${AVATAR_COLORS[d.id % AVATAR_COLORS.length]}">${userInitials(d.name)}</div>
            <div class="cell-name">${d.name}</div>
          </div>
        </td>
        <td><span class="badge badge-cyan" style="font-family:var(--mono)">${d.bestTime}</span></td>
        <td><span class="badge badge-blue">${d.map}</span></td>
        <td style="color:var(--text-3);font-size:.8rem">${d.plays} lượt</td>
        <td>
          <div class="action-group">
            <button class="btn-action danger" title="Xóa điểm" onclick="promptResetScore('${gameId}',${d.id},'${d.name}')"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      </tr>
    `,
      )
      .join("");
  }
}

function promptResetScore(gameId, userId, name) {
  document.getElementById("delete-text").textContent =
    `Xóa điểm của "${name}" khỏi bảng xếp hạng?`;
  deleteCallback = () => {
    MOCK_LEADERBOARDS[gameId] = MOCK_LEADERBOARDS[gameId].filter(
      (d) => d.id !== userId,
    );
    renderLeaderboard(gameId);
    showToast(`Đã xóa điểm của ${name}`, "success");
  };
  document.getElementById("delete-overlay").classList.add("show");
}

function resetLeaderboard(gameId) {
  document.getElementById("delete-text").textContent =
    `Đặt lại toàn bộ bảng xếp hạng trò chơi này?`;
  deleteCallback = () => {
    MOCK_LEADERBOARDS[gameId] = [];
    renderLeaderboard(gameId);
    showToast("Đã đặt lại bảng xếp hạng", "success");
  };
  document.getElementById("delete-overlay").classList.add("show");
}

function exportGameData(gameId) {
  const data = MOCK_LEADERBOARDS[gameId];
  const rows = data.map((d, i) => Object.values(d).join(","));
  const csv = [Object.keys(data[0] || {}).join(","), ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${gameId}-data.csv`;
  a.click();
}

function openGameSettingsModal(gameId) {
  currentGameSettings = gameId;
  const config = GAME_SETTINGS_CONFIG[gameId];
  document.getElementById("game-settings-title").textContent = config.title;
  const body = document.getElementById("game-settings-body");
  body.innerHTML = config.fields
    .map((f) => {
      if (f.type === "toggle") {
        return `
        <div class="form-group" style="display:flex;align-items:center;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid var(--border)">
          <label class="form-label" style="margin:0">${f.label}</label>
          <label class="toggle-switch">
            <input type="checkbox" id="${f.id}" ${f.value ? "checked" : ""}>
            <span class="toggle-slider"></span>
          </label>
        </div>`;
      }
      if (f.type === "select") {
        return `
        <div class="form-group">
          <label class="form-label">${f.label}</label>
          <select id="${f.id}" class="form-input form-select">
            ${f.options.map((o) => `<option value="${o}" ${o === f.value ? "selected" : ""}>${o}</option>`).join("")}
          </select>
        </div>`;
      }
      return `
      <div class="form-group">
        <label class="form-label">${f.label}</label>
        <input type="number" id="${f.id}" class="form-input" value="${f.value}" min="${f.min || 0}" max="${f.max || 999}">
      </div>`;
    })
    .join("");
  document.getElementById("modal-game-settings").classList.add("show");
}

function closeGameSettingsModal() {
  document.getElementById("modal-game-settings").classList.remove("show");
  currentGameSettings = null;
}

function saveGameSettings() {
  closeGameSettingsModal();
  showToast("Đã lưu cài đặt trò chơi", "success");
}

function initQuill() {
  quill = new Quill("#editor-container", {
    theme: "snow",
    modules: {
      toolbar: [
        ["bold", "italic", "underline"],
        ["blockquote", "code-block"],
        ["link"],
        ["clean"],
      ],
    },
  });
}

let nodes = [],
  links = [],
  sourceNode = null,
  dragLine = null;
let pendingEdgeData = null;
const svg = d3.select("#graph-svg");

function getNextAvailableId() {
  const ids = nodes.map((n) => n.id);
  for (let c = 65; c <= 90; c++) {
    const ch = String.fromCharCode(c);
    if (!ids.includes(ch)) return ch;
  }
  return "N" + (nodes.length + 1);
}

function updateSVGSize() {
  const wrap = document.querySelector(".canvas-wrap");
  const el = document.getElementById("graph-svg");
  if (wrap && el) {
    el.setAttribute("width", wrap.clientWidth);
    el.setAttribute("height", wrap.clientHeight);
  }
}

function renderGraph() {
  svg.selectAll("*").remove();
  svg
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("x1", (d) => d.source.x)
    .attr("y1", (d) => d.source.y)
    .attr("x2", (d) => d.target.x)
    .attr("y2", (d) => d.target.y)
    .attr("stroke", "#334155")
    .attr("stroke-width", 2);
  svg
    .selectAll(".weight-label")
    .data(links)
    .enter()
    .append("text")
    .attr("class", "weight-text")
    .attr("x", (d) => (d.source.x + d.target.x) / 2)
    .attr("y", (d) => (d.source.y + d.target.y) / 2 - 10)
    .attr("text-anchor", "middle")
    .text((d) => d.weight);
  const gNodes = svg
    .selectAll("g.node")
    .data(nodes)
    .enter()
    .append("g")
    .attr("class", "node")
    .on("dblclick", (e, d) => {
      e.stopPropagation();
      openDeleteNodeOverlay(d);
    })
    .call(
      d3
        .drag()
        .filter((e) => !e.shiftKey)
        .on("drag", (e, d) => {
          d.x = e.x;
          d.y = e.y;
          renderGraph();
        }),
    );
  gNodes
    .append("circle")
    .attr("r", 22)
    .attr("cx", (d) => d.x)
    .attr("cy", (d) => d.y)
    .attr("fill", "#1e293b")
    .attr("stroke", "#22d3ee")
    .attr("stroke-width", 2);
  gNodes
    .append("text")
    .attr("x", (d) => d.x)
    .attr("y", (d) => d.y)
    .attr("text-anchor", "middle")
    .attr("dy", ".35em")
    .attr("fill", "#e2e8f0")
    .attr("font-family", "JetBrains Mono, monospace")
    .attr("font-size", "12")
    .attr("font-weight", "600")
    .text((d) => d.id);
}

svg.on("mousedown", (e) => {
  const [x, y] = d3.pointer(e);
  const target = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 25);
  if (e.shiftKey && e.button === 0 && target) {
    e.preventDefault();
    sourceNode = target;
    dragLine = svg
      .append("line")
      .attr("stroke", "#22d3ee")
      .attr("stroke-dasharray", "6,4")
      .attr("x1", target.x)
      .attr("y1", target.y)
      .attr("x2", x)
      .attr("y2", y);
    return;
  }
  if (e.button === 0 && !target) {
    nodes.push({ id: getNextAvailableId(), x, y });
    renderGraph();
  }
});
svg.on("mousemove", (e) => {
  if (dragLine) {
    const [x, y] = d3.pointer(e);
    dragLine.attr("x2", x).attr("y2", y);
  }
});
svg.on("mouseup", (e) => {
  if (!sourceNode) return;
  const [x, y] = d3.pointer(e);
  const target = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 25);
  if (target && target !== sourceNode)
    openEdgeWeightOverlay(sourceNode, target);
  if (dragLine) dragLine.remove();
  sourceNode = null;
  dragLine = null;
});
svg.on("contextmenu", (e) => e.preventDefault());

function openDeleteNodeOverlay(node) {
  document.getElementById("delete-text").textContent =
    `Xóa đỉnh "${node.id}" và tất cả cạnh liên quan?`;
  deleteCallback = () => {
    nodes = nodes.filter((n) => n.id !== node.id);
    links = links.filter(
      (l) => l.source.id !== node.id && l.target.id !== node.id,
    );
    renderGraph();
  };
  document.getElementById("delete-overlay").classList.add("show");
}

function openEdgeWeightOverlay(source, target) {
  pendingEdgeData = { source, target };
  const input = document.getElementById("edge-weight-input");
  input.value = "";
  document.getElementById("edge-overlay").classList.add("show");
  setTimeout(() => input.focus(), 60);
}

function confirmEdgeWeight() {
  const w = document.getElementById("edge-weight-input").value.trim();
  if (!w || isNaN(w) || +w <= 0) {
    document.getElementById("edge-weight-input").focus();
    return;
  }
  links.push({
    source: pendingEdgeData.source,
    target: pendingEdgeData.target,
    weight: w,
  });
  document.getElementById("edge-overlay").classList.remove("show");
  pendingEdgeData = null;
  renderGraph();
}

function cancelEdgeWeight() {
  document.getElementById("edge-overlay").classList.remove("show");
  pendingEdgeData = null;
}

async function saveGraph() {
  const name = document.getElementById("g-name").value.trim();
  if (!name) {
    document.getElementById("g-name").focus();
    return;
  }
  const payload = {
    name,
    nodes: JSON.stringify(nodes),
    links: JSON.stringify(
      links.map((l) => ({
        source: l.source.id || l.source,
        target: l.target.id || l.target,
        weight: l.weight,
      })),
    ),
  };
  try {
    const r = await fetch(`${API_BASE}/graphs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      showToast('Đã lưu đồ thị "' + name + '"', "success");
      return;
    }
  } catch {}
  showToast("Đã lưu cục bộ (server offline)", "warning");
}

function resetGraph() {
  nodes = [];
  links = [];
  renderGraph();
  document.getElementById("g-name").value = "";
}

window.addEventListener("resize", () => {
  updateSVGSize();
  renderGraph();
});

function showToast(msg, type = "success") {
  const colors = { success: "#10b981", error: "#ef4444", warning: "#f59e0b" };
  const icons = {
    success: "fa-check-circle",
    error: "fa-times-circle",
    warning: "fa-exclamation-circle",
  };
  const t = document.createElement("div");
  t.style.cssText = `position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;
    display:flex;align-items:center;gap:.7rem;
    background:var(--surface);border:1px solid ${colors[type]}44;
    border-radius:var(--r-lg);padding:.8rem 1.1rem;
    box-shadow:0 8px 24px rgba(0,0,0,.3);
    font-size:.85rem;color:var(--text);font-family:var(--font);
    animation:slideUp .3s var(--ease) both;max-width:320px;`;
  t.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]}"></i><span>${msg}</span>`;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    t.style.transform = "translateY(10px)";
    t.style.transition = ".3s";
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
  initQuill();
  updateSVGSize();
  renderGraph();
  loadDataFromServer();
  document
    .getElementById("edge-weight-input")
    .addEventListener("keydown", (e) => {
      if (e.key === "Enter") confirmEdgeWeight();
      if (e.key === "Escape") cancelEdgeWeight();
    });
});