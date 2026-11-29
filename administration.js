const REQUESTS_KEY = "central-system-enrollment-requests";
const STUDENTS_KEY = "central-system-students";
const SCHEDULES_KEY = "central-system-class-schedules";
const FACULTY_REQUESTS_KEY = "central-system-faculty-requests";
const FACULTY_KEY = "central-system-faculty";

const requestRows = document.getElementById("enrollment-requests");
const studentRows = document.getElementById("approved-students");
const adminStatus = document.getElementById("admin-status");
const facultyRequestRows = document.getElementById("faculty-requests");
const facultyRows = document.getElementById("approved-faculty");
const facultyRequestStatus = document.getElementById("faculty-request-status");
const facultyListStatus = document.getElementById("faculty-list-status");
const facultyDetails = document.getElementById("faculty-details");
const scheduleForm = document.getElementById("schedule-form");
const scheduleStudent = document.getElementById("schedule-student");
const scheduleRows = document.getElementById("class-schedules");
const scheduleStatus = document.getElementById("schedule-status");
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function readRecords(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
}

function addEmptyRow(body, message, columnCount) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = columnCount;
    cell.textContent = message;
    row.appendChild(cell);
    body.appendChild(row);
}

function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString();
}

function populateStudentOptions(students) {
    scheduleStudent.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select an approved student";
    scheduleStudent.appendChild(placeholder);

    students.forEach(function (student) {
        const option = document.createElement("option");
        option.value = student.username;
        option.textContent = `${student.firstName} ${student.lastName} (${student.username})`;
        scheduleStudent.appendChild(option);
    });
}

function renderSchedules() {
    const schedules = readRecords(SCHEDULES_KEY);
    const students = readRecords(STUDENTS_KEY);
    scheduleRows.replaceChildren();

    if (schedules.length === 0) {
        addEmptyRow(scheduleRows, "No class schedules have been posted.", 7);
        return;
    }

    schedules.forEach(function (schedule) {
        const student = students.find(function (record) {
            return record.username.toLowerCase() === schedule.studentUsername.toLowerCase();
        });
        const row = document.createElement("tr");
        addCell(row, student ? `${student.firstName} ${student.lastName}` : schedule.studentUsername);
        addCell(row, schedule.className);
        addCell(row, schedule.day);
        addCell(row, `${schedule.startTime} - ${schedule.endTime}`);
        addCell(row, schedule.room);
        addCell(row, schedule.instructor);

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.dataset.scheduleId = schedule.id;
        removeButton.textContent = "Remove";
        actionCell.appendChild(removeButton);
        row.appendChild(actionCell);
        scheduleRows.appendChild(row);
    });
}

function showAdminView(sectionId) {
    let activeView = document.getElementById(sectionId);
    if (!activeView || !activeView.classList.contains("admin-view")) {
        activeView = document.getElementById("overview");
    }

    document.querySelectorAll(".admin-view").forEach(function (section) {
        section.hidden = section !== activeView;
    });
    document.querySelectorAll('aside nav a[href^="#"]').forEach(function (link) {
        if (link.getAttribute("href") === `#${activeView.id}`) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function renderDashboard() {
    const requests = readRecords(REQUESTS_KEY);
    const students = readRecords(STUDENTS_KEY);
    const facultyRequests = readRecords(FACULTY_REQUESTS_KEY);
    const faculty = readRecords(FACULTY_KEY);
    populateStudentOptions(students);
    document.getElementById("pending-count").textContent = requests.length;
    document.getElementById("student-count").textContent = students.length;
    document.getElementById("faculty-count").textContent = faculty.length;
    document.getElementById("pending-faculty-count").textContent = facultyRequests.length;
    document.getElementById("enrollment-pending-dot").hidden = requests.length === 0;
    document.getElementById("faculty-pending-dot").hidden = facultyRequests.length === 0;
    requestRows.replaceChildren();
    studentRows.replaceChildren();
    facultyRequestRows.replaceChildren();
    facultyRows.replaceChildren();

    if (requests.length === 0) {
        addEmptyRow(requestRows, "No enrollment requests are waiting for review.", 5);
    }

    requests.forEach(function (request) {
        const row = document.createElement("tr");
        addCell(row, `${request.firstName} ${request.lastName}`);
        addCell(row, request.email);
        addCell(row, request.gradeLevel || request.program || "Not provided");
        addCell(row, new Date(request.submittedAt).toLocaleDateString());

        const actionCell = document.createElement("td");
        ["approve", "reject"].forEach(function (action) {
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.action = action;
            button.dataset.requestId = request.id;
            button.textContent = action === "approve" ? "Accept" : "Reject";
            actionCell.appendChild(button);
        });
        row.appendChild(actionCell);
        requestRows.appendChild(row);
    });

    if (students.length === 0) {
        addEmptyRow(studentRows, "No students have been approved yet.", 5);
    }

    students.forEach(function (student) {
        const row = document.createElement("tr");
        addCell(row, student.studentId);
        addCell(row, `${student.firstName} ${student.lastName}`);
        addCell(row, student.email);
        addCell(row, student.gradeLevel || student.program || "Not provided");
        addCell(row, student.username);
        studentRows.appendChild(row);
    });

    if (facultyRequests.length === 0) {
        addEmptyRow(facultyRequestRows, "No faculty requests are waiting for review.", 6);
    }

    facultyRequests.forEach(function (request) {
        const row = document.createElement("tr");
        addCell(row, `${request.firstName} ${request.lastName}`);
        addCell(row, request.email);
        addCell(row, request.department);
        addCell(row, request.username);
        addCell(row, new Date(request.submittedAt).toLocaleDateString());

        const actionCell = document.createElement("td");
        ["approve", "reject"].forEach(function (action) {
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.facultyAction = action;
            button.dataset.requestId = request.id;
            button.textContent = action === "approve" ? "Accept" : "Reject";
            actionCell.appendChild(button);
        });
        row.appendChild(actionCell);
        facultyRequestRows.appendChild(row);
    });

    if (faculty.length === 0) {
        addEmptyRow(facultyRows, "No faculty members have been approved yet.", 5);
    }

    faculty.forEach(function (member) {
        const row = document.createElement("tr");
        addCell(row, member.facultyId);
        const nameCell = document.createElement("td");
        const nameButton = document.createElement("button");
        nameButton.type = "button";
        nameButton.className = "faculty-detail-button";
        nameButton.dataset.facultyUsername = member.username;
        nameButton.setAttribute("aria-controls", "faculty-details");
        nameButton.textContent = `${member.firstName} ${member.lastName}`;
        nameCell.appendChild(nameButton);
        row.appendChild(nameCell);
        addCell(row, member.email);
        addCell(row, member.department);
        addCell(row, member.username);
        facultyRows.appendChild(row);
    });

    renderSchedules();
}

requestRows.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const requests = readRecords(REQUESTS_KEY);
    const request = requests.find(function (record) {
        return record.id === button.dataset.requestId;
    });
    if (!request) {
        adminStatus.textContent = "That request is no longer available. The list has been refreshed.";
        renderDashboard();
        return;
    }

    const remainingRequests = requests.filter(function (record) {
        return record.id !== request.id;
    });

    if (button.dataset.action === "approve") {
        const students = readRecords(STUDENTS_KEY);
        const accountInUse = students.some(function (student) {
            return student.username.toLowerCase() === request.username.toLowerCase()
                || student.email.toLowerCase() === request.email.toLowerCase();
        });
        if (accountInUse) {
            adminStatus.textContent = "This username or email is already assigned to an approved student. The request was not approved.";
            return;
        }

        students.push({
            ...request,
            studentId: `STU-${Date.now()}`,
            approvedAt: new Date().toISOString()
        });
        localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
        localStorage.setItem(REQUESTS_KEY, JSON.stringify(remainingRequests));
        adminStatus.textContent = `${request.firstName} ${request.lastName} was approved and added to Students.`;
    } else {
        localStorage.setItem(REQUESTS_KEY, JSON.stringify(remainingRequests));
        adminStatus.textContent = `${request.firstName} ${request.lastName}'s request was rejected.`;
    }

    renderDashboard();
});

facultyRequestRows.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-faculty-action]");
    if (!button) {
        return;
    }

    const requests = readRecords(FACULTY_REQUESTS_KEY);
    const request = requests.find(function (record) {
        return record.id === button.dataset.requestId;
    });
    if (!request) {
        facultyRequestStatus.textContent = "That faculty request is no longer available. The list has been refreshed.";
        renderDashboard();
        return;
    }

    const remainingRequests = requests.filter(function (record) {
        return record.id !== request.id;
    });

    if (button.dataset.facultyAction === "approve") {
        const faculty = readRecords(FACULTY_KEY);
        const accountAlreadyExists = faculty.some(function (member) {
            return member.username.toLowerCase() === request.username.toLowerCase()
                || member.email.toLowerCase() === request.email.toLowerCase();
        });
        if (accountAlreadyExists) {
            facultyRequestStatus.textContent = "That username or email is already assigned to an approved faculty member. The request was not approved.";
            return;
        }

        faculty.push({
            ...request,
            facultyId: `FAC-${Date.now()}`,
            approvedAt: new Date().toISOString()
        });
        localStorage.setItem(FACULTY_KEY, JSON.stringify(faculty));
        localStorage.setItem(FACULTY_REQUESTS_KEY, JSON.stringify(remainingRequests));
        facultyRequestStatus.textContent = `${request.firstName} ${request.lastName} was approved and added to Faculty.`;
    } else {
        localStorage.setItem(FACULTY_REQUESTS_KEY, JSON.stringify(remainingRequests));
        facultyRequestStatus.textContent = `${request.firstName} ${request.lastName}'s faculty request was rejected.`;
    }

    renderDashboard();
});

facultyRows.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-faculty-username]");
    if (!button) {
        return;
    }

    const faculty = readRecords(FACULTY_KEY);
    const member = faculty.find(function (record) {
        return record.username === button.dataset.facultyUsername;
    });
    if (!member) {
        facultyListStatus.textContent = "That faculty record is no longer available. The list has been refreshed.";
        renderDashboard();
        return;
    }

    document.getElementById("faculty-detail-name").textContent = `${member.firstName} ${member.lastName}`;
    document.getElementById("faculty-detail-id").textContent = member.facultyId || "Not available";
    document.getElementById("faculty-detail-email").textContent = member.email;
    document.getElementById("faculty-detail-phone").textContent = member.phone || "Not provided";
    document.getElementById("faculty-detail-department").textContent = member.department;
    document.getElementById("faculty-detail-username").textContent = member.username;
    document.getElementById("faculty-detail-registered").textContent = formatDate(member.submittedAt);
    document.getElementById("faculty-detail-approved").textContent = formatDate(member.approvedAt);
    facultyListStatus.textContent = "";
    facultyDetails.hidden = false;
    facultyDetails.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.getElementById("close-faculty-details").addEventListener("click", function () {
    facultyDetails.hidden = true;
});

scheduleForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(scheduleForm);
    const startTime = formData.get("startTime");
    const endTime = formData.get("endTime");
    if (startTime >= endTime) {
        scheduleStatus.textContent = "End time must be later than start time.";
        return;
    }

    const student = readRecords(STUDENTS_KEY).find(function (record) {
        return record.username.toLowerCase() === formData.get("studentUsername").toLowerCase();
    });
    if (!student) {
        scheduleStatus.textContent = "Select an approved student before posting a schedule.";
        return;
    }

    const schedules = readRecords(SCHEDULES_KEY);
    const day = formData.get("day");
    schedules.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        studentUsername: student.username,
        className: formData.get("className").trim(),
        day,
        dayIndex: weekdays.indexOf(day),
        startTime,
        endTime,
        room: formData.get("room").trim(),
        instructor: formData.get("instructor").trim()
    });
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
    scheduleForm.reset();
    scheduleStatus.textContent = `Schedule posted for ${student.firstName} ${student.lastName}.`;
    renderSchedules();
});

scheduleRows.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-schedule-id]");
    if (!button) {
        return;
    }

    const schedules = readRecords(SCHEDULES_KEY);
    const updatedSchedules = schedules.filter(function (schedule) {
        return schedule.id !== button.dataset.scheduleId;
    });
    if (updatedSchedules.length === schedules.length) {
        scheduleStatus.textContent = "That schedule is no longer available. The list has been refreshed.";
        renderSchedules();
        return;
    }

    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(updatedSchedules));
    scheduleStatus.textContent = "Schedule removed.";
    renderSchedules();
});

document.querySelectorAll('aside nav a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showAdminView(link.getAttribute("href").slice(1));
    });
});

window.addEventListener("storage", function (event) {
    if (event.key === REQUESTS_KEY || event.key === FACULTY_REQUESTS_KEY) {
        renderDashboard();
    }
});

showAdminView(window.location.hash.slice(1) || "overview");
renderDashboard();
