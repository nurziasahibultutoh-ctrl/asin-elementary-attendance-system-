
// DEMO LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    if (username === "admin" && password === "admin123") {
      localStorage.setItem("asinLoggedIn", "true");
      window.location.href = "index.html";
    } else {
      message.textContent = "Invalid username or password!";
    }
  });
}

// CHECK LOGIN
const isDashboard = document.getElementById("pupilForm");

if (isDashboard &&
    localStorage.getItem("asinLoggedIn") !== "true") {
  window.location.href = "login.html";
}

// LOGOUT
function logout() {
  localStorage.removeItem("asinLoggedIn");
  window.location.href = "login.html";
}

// DATABASE (BROWSER STORAGE)
let pupils = JSON.parse(localStorage.getItem("pupils")) || [];
let records = JSON.parse(localStorage.getItem("records")) || [];

function saveData() {
  localStorage.setItem("pupils", JSON.stringify(pupils));
  localStorage.setItem("records", JSON.stringify(records));
}

// DEFAULT DATE
const dateInput = document.getElementById("attendanceDate");

if (dateInput) {
  dateInput.value = new Date().toISOString().split("T")[0];
  dateInput.addEventListener("change", renderAttendance);
}

// ADD PUPIL
const pupilForm = document.getElementById("pupilForm");

if (pupilForm) {
  pupilForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("pupilName").value.trim();
    const grade = document.getElementById("grade").value.trim();
    const section = document.getElementById("section").value.trim();

    if (!name || !grade || !section) return;

    pupils.push({
      id: Date.now(),
      name,
      grade,
      section
    });

    saveData();
    pupilForm.reset();
    renderAttendance();

    alert("Pupil added successfully!");
  });
}

// DISPLAY ATTENDANCE TABLE
function renderAttendance() {
  const table = document.getElementById("attendanceTable");
  if (!table) return;

  const date = dateInput.value;
  table.innerHTML = "";

  pupils.forEach(pupil => {
    const existing = records.find(r =>
      r.pupilId === pupil.id && r.date === date
    );

    const status = existing ? existing.status : "Present";

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHTML(pupil.name)}</td>
      <td>${escapeHTML(pupil.grade)}</td>
      <td>${escapeHTML(pupil.section)}</td>
      <td>
        <select data-id="${pupil.id}">
          ${["Present", "Absent", "Late", "Excused"].map(s =>
            `<option value="${s}" ${s === status ? "selected" : ""}>
              ${s}
            </option>`
          ).join("")}
        </select>
      </td>
    `;

    table.appendChild(row);
  });

  updateDashboard();
  renderRecords();
}

// BASIC HTML ESCAPING
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// SAVE ATTENDANCE
function saveAttendance() {
  const date = dateInput.value;

  if (!date) {
    alert("Please select a date.");
    return;
  }

  document.querySelectorAll("#attendanceTable select")
    .forEach(select => {
      const pupilId = Number(select.dataset.id);

      records = records.filter(r =>
        !(r.pupilId === pupilId && r.date === date)
      );

      records.push({
        pupilId,
        date,
        status: select.value
      });
    });

  saveData();
  renderAttendance();
  alert("Attendance saved successfully!");
}

// DASHBOARD SUMMARY
function updateDashboard() {
  const date = dateInput.value;

  const todayRecords = records.filter(r => r.date === date);

  const count = status =>
    todayRecords.filter(r => r.status === status).length;

  document.getElementById("totalPupils").textContent = pupils.length;
  document.getElementById("presentCount").textContent = count("Present");
  document.getElementById("absentCount").textContent = count("Absent");
  document.getElementById("lateCount").textContent = count("Late");
}

// DISPLAY RECORDS
function renderRecords() {
  const table = document.getElementById("recordsTable");
  if (!table) return;

  table.innerHTML = "";

  records.slice().sort((a, b) =>
    b.date.localeCompare(a.date)
  ).forEach(record => {
    const pupil = pupils.find(p => p.id === record.pupilId);
    if (!pupil) return;

    const row = document.createElement("tr");

    [record.date, pupil.name, record.status].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    table.appendChild(row);
  });
}

// DOWNLOAD CSV REPORT
function exportReport() {
  const rows = [["Date", "Pupil Name", "Grade", "Section", "Status"]];

  records.forEach(record => {
    const pupil = pupils.find(p => p.id === record.pupilId);
    if (pupil) {
      rows.push([
        record.date,
        pupil.name,
        pupil.grade,
        pupil.section,
        record.status
      ]);
    }
  });

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Asin_Attendance_Report.csv";
  link.click();

  URL.revokeObjectURL(url);
}

// INITIALIZE DASHBOARD
if (isDashboard) {
  renderAttendance();
}
