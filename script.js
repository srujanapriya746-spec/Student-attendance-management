
// Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const attendanceDate = document.getElementById("attendanceDate");

// Store students and attendance
let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

// Set today's date
attendanceDate.value = new Date().toLocaleDateString("en-CA");

// Save data in browser
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

// Prevent HTML characters in student details
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("rollNumber").value.trim();

    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
        alert("This roll number already exists!");
        return;
    }

    const student = {
        id: Date.now(),
        name: name,
        roll: roll
    };

    students.push(student);

    saveData();
    studentForm.reset();
    displayStudents();
});

// Display students
function displayStudents() {
    studentTable.innerHTML = "";

    const selectedDate = attendanceDate.value;
    const todayRecords = attendance[selectedDate] || {};

    students.forEach(function(student) {

        const status = todayRecords[student.id] || "Not Marked";

        let total = 0;
        let present = 0;

        // Calculate attendance percentage
        Object.values(attendance).forEach(function(day) {
            if (day[student.id]) {
                total++;

                if (day[student.id] === "Present") {
                    present++;
                }
            }
        });

        const percentage = total > 0
            ? ((present / total) * 100).toFixed(1)
            : "0.0";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(student.roll)}</td>
            <td>${safeText(student.name)}</td>

            <td>
                <span class="status">${status}</span><br>

                <button class="present"
                    data-id="${student.id}"
                    data-status="Present">
                    Present
                </button>

                <button class="absent"
                    data-id="${student.id}"
                    data-status="Absent">
                    Absent
                </button>
            </td>

            <td>${percentage}%</td>

            <td>
                <button class="delete"
                    data-delete="${student.id}">
                    Delete
                </button>
            </td>
        `;

        studentTable.appendChild(row);
    });

    updateDashboard();
}

// Mark attendance or delete student
studentTable.addEventListener("click", function(event) {

    const button = event.target;

    // Mark attendance
    if (button.dataset.status) {

        const id = button.dataset.id;
        const status = button.dataset.status;
        const date = attendanceDate.value;

        if (!date) {
            alert("Please select a date");
            return;
        }

        if (!attendance[date]) {
            attendance[date] = {};
        }

        attendance[date][id] = status;

        saveData();
        displayStudents();
    }

    // Delete student
    if (button.dataset.delete) {

        const id = Number(button.dataset.delete);

        if (confirm("Are you sure you want to delete this student?")) {

            students = students.filter(s => s.id !== id);

            // Remove student's old attendance records
            Object.keys(attendance).forEach(function(date) {
                delete attendance[date][id];

                if (Object.keys(attendance[date]).length === 0) {
                    delete attendance[date];
                }
            });

            saveData();
            displayStudents();
        }
    }
});

// Update dashboard
function updateDashboard() {

    const date = attendanceDate.value;
    const records = attendance[date] || {};

    let present = 0;
    let absent = 0;

    students.forEach(function(student) {

        if (records[student.id] === "Present") {
            present++;
        }

        if (records[student.id] === "Absent") {
            absent++;
        }
    });

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("presentCount").textContent =
        present;

    document.getElementById("absentCount").textContent =
        absent;

    document.getElementById("unmarkedCount").textContent =
        students.length - present - absent;
}

// Change attendance date
attendanceDate.addEventListener("change", displayStudents);

// Display saved data when website opens
displayStudents();
