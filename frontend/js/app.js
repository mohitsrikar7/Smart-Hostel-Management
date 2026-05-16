const appState = {
    theme: localStorage.getItem("shms-theme") || "dark",
    activeView: "overview",
    students: [
        { name: "Aarav Mehta", enrollment: "SHM-2026-041", room: "A-204", block: "North Block", feeStatus: "Pending", status: "active" },
        { name: "Diya Sharma", enrollment: "SHM-2026-052", room: "B-118", block: "South Block", feeStatus: "Paid", status: "active" },
        { name: "Kabir Singh", enrollment: "SHM-2026-063", room: "C-302", block: "East Block", feeStatus: "Partial", status: "pending" },
        { name: "Anaya Kapoor", enrollment: "SHM-2026-077", room: "D-210", block: "West Block", feeStatus: "Paid", status: "graduated" },
        { name: "Rohan Das", enrollment: "SHM-2026-088", room: "A-109", block: "North Block", feeStatus: "Pending", status: "active" }
    ],
    rooms: [
        { roomNumber: "A-204", block: "North Block", capacity: 3, occupied: 2, type: "Triple Sharing" },
        { roomNumber: "A-109", block: "North Block", capacity: 2, occupied: 2, type: "Double Sharing" },
        { roomNumber: "B-118", block: "South Block", capacity: 2, occupied: 1, type: "Double Sharing" },
        { roomNumber: "C-302", block: "East Block", capacity: 4, occupied: 3, type: "Quad Sharing" },
        { roomNumber: "D-210", block: "West Block", capacity: 2, occupied: 1, type: "Double Sharing" },
        { roomNumber: "D-304", block: "West Block", capacity: 3, occupied: 0, type: "Triple Sharing" }
    ],
    complaints: [
        { id: "CMP-1001", student: "Aarav Mehta", category: "Water Purifier", priority: "High", status: "In Progress", note: "Technician visit scheduled for 4 PM" },
        { id: "CMP-1002", student: "Diya Sharma", category: "Wi-Fi", priority: "Medium", status: "Resolved", note: "Router reconfigured successfully" },
        { id: "CMP-1003", student: "Kabir Singh", category: "Mess Quality", priority: "Low", status: "Open", note: "Escalated to food committee" },
        { id: "CMP-1004", student: "Rohan Das", category: "Electrical", priority: "High", status: "Open", note: "Tube light flickering in room A-109" }
    ],
    payments: [
        { student: "Aarav Mehta", month: "May 2026", amount: 5000, status: "Pending", receipt: "Awaiting" },
        { student: "Diya Sharma", month: "May 2026", amount: 6500, status: "Paid", receipt: "RCPT-2026-0511" },
        { student: "Kabir Singh", month: "May 2026", amount: 3200, status: "Partial", receipt: "RCPT-2026-0507" },
        { student: "Anaya Kapoor", month: "April 2026", amount: 6500, status: "Paid", receipt: "RCPT-2026-0414" }
    ],
    messCards: [
        { meal: "Breakfast", attendance: 742, trend: "94% turnout" },
        { meal: "Lunch", attendance: 695, trend: "88% turnout" },
        { meal: "Dinner", attendance: 721, trend: "91% turnout" }
    ],
    wardens: [
        { name: "Anita Sharma", block: "North Block", shift: "Morning", contact: "+91 99887 77881" },
        { name: "Rahul Verma", block: "South Block", shift: "Evening", contact: "+91 99887 77882" },
        { name: "Mina Joseph", block: "East Block", shift: "Morning", contact: "+91 99887 77883" },
        { name: "Karan Sethi", block: "West Block", shift: "Night", contact: "+91 99887 77884" }
    ],
    overviewBars: [
        { label: "Mon", value: 76, amount: "76%" },
        { label: "Tue", value: 82, amount: "82%" },
        { label: "Wed", value: 79, amount: "79%" },
        { label: "Thu", value: 87, amount: "87%" },
        { label: "Fri", value: 92, amount: "92%" },
        { label: "Sat", value: 84, amount: "84%" }
    ],
    messBars: [
        { label: "Mon", value: 88, amount: "88%" },
        { label: "Tue", value: 90, amount: "90%" },
        { label: "Wed", value: 87, amount: "87%" },
        { label: "Thu", value: 92, amount: "92%" },
        { label: "Fri", value: 89, amount: "89%" },
        { label: "Sat", value: 86, amount: "86%" }
    ],
    reportBars: [
        { label: "North", value: 92, amount: "92%" },
        { label: "South", value: 81, amount: "81%" },
        { label: "East", value: 86, amount: "86%" },
        { label: "West", value: 74, amount: "74%" }
    ],
    activity: [
        { title: "Room A-204 allocation updated", description: "Aarav Mehta moved from waiting list to active occupancy." },
        { title: "Complaint CMP-1002 resolved", description: "Network issue cleared after router reset in South Block." },
        { title: "Mess attendance synced", description: "Daily attendance records pushed to analytics summary." },
        { title: "Receipt generated", description: "Payment receipt RCPT-2026-0511 created for Diya Sharma." }
    ],
    studentComplaints: [
        { id: "CMP-1001", category: "Water Purifier", status: "In Progress", priority: "High" },
        { id: "CMP-0988", category: "Internet", status: "Resolved", priority: "Medium" }
    ],
    studentMeals: [
        { date: "15 May 2026", meal: "Breakfast", status: "Present" },
        { date: "15 May 2026", meal: "Lunch", status: "Present" },
        { date: "14 May 2026", meal: "Dinner", status: "Present" },
        { date: "14 May 2026", meal: "Lunch", status: "Absent" }
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    setTheme(appState.theme);
    revealPage();
    initThemeToggle();
    initTabs();
    initGlobalNavigation();
    initForms();
    initCounters();
    initNotificationPanel();

    const page = document.body.dataset.page;

    if (page === "dashboard") {
        renderDashboard();
        initDashboardSearch();
        initSidebarToggle();
        initModalSystem();
    }

    if (page === "student") {
        renderStudentPortal();
    }

    if (page === "landing") {
        initLandingForms();
    }
});

function revealPage() {
    const loader = document.getElementById("loaderScreen");
    window.setTimeout(() => {
        document.body.classList.add("page-ready");
        if (loader) {
            loader.classList.add("is-hidden");
        }
    }, 850);
}

function initThemeToggle() {
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
        button.addEventListener("click", () => {
            const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            setTheme(nextTheme);
            showToast(`Switched to ${nextTheme} theme`, "info");
        });
    });
}

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("shms-theme", theme);
    appState.theme = theme;
}

function initTabs() {
    const tabButtons = document.querySelectorAll("[data-tab-target]");
    if (!tabButtons.length) {
        return;
    }

    tabButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const target = button.dataset.tabTarget;

            tabButtons.forEach((item) => item.classList.remove("is-active"));
            document.querySelectorAll(".auth-form").forEach((form) => form.classList.remove("is-active"));

            button.classList.add("is-active");
            document.getElementById(target)?.classList.add("is-active");
        });
    });
}

function initGlobalNavigation() {
    const links = document.querySelectorAll(".nav-link[data-view-target]");
    if (!links.length) {
        return;
    }

    links.forEach((link) => {
        link.addEventListener("click", () => {
            const target = link.dataset.viewTarget;

            document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("is-active"));
            link.classList.add("is-active");

            document.querySelectorAll(".view").forEach((view) => view.classList.remove("is-visible"));
            document.getElementById(target)?.classList.add("is-visible");

            if (window.innerWidth <= 760) {
                document.getElementById("sidebar")?.classList.remove("is-open");
            }
        });
    });
}

function initCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    counters.forEach((counter) => animateCounter(counter, Number(counter.dataset.counter || 0)));
}

function animateCounter(element, target) {
    let current = 0;
    const step = Math.max(1, Math.round(target / 60));

    const timer = window.setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            window.clearInterval(timer);
        }

        element.textContent = current.toLocaleString("en-IN");
    }, 24);
}

function renderDashboard() {
    renderStudentsTable();
    renderRoomAvailability();
    renderRoomGrid();
    renderComplaints();
    renderFeesTable();
    renderMessCards();
    renderWardens();
    renderBars("overviewBars", appState.overviewBars);
    renderBars("messBars", appState.messBars);
    renderBars("reportBars", appState.reportBars);
    renderActivityTimeline();
}

function renderStudentPortal() {
    renderStudentFeeTimeline();
    renderStudentComplaintHistory();
    renderStudentMealHistory();
}

function initForms() {
    document.querySelectorAll("[data-auth-form]").forEach((form) => {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const mode = form.dataset.authForm;
            showToast(`${mode === "admin" ? "Admin" : "Student"} login validated successfully`, "success");

            window.setTimeout(() => {
                window.location.href = mode === "admin" ? "./dashboard.html" : "./student-portal.html";
            }, 600);
        });
    });

    const studentForm = document.getElementById("studentForm");
    if (studentForm) {
        studentForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(studentForm);
            const block = formData.get("block");
            const room = findSuggestedRoom(block);

            appState.students.unshift({
                name: String(formData.get("name")),
                enrollment: String(formData.get("enrollment")),
                room: room ? room.roomNumber : "Pending",
                block: String(block),
                feeStatus: String(formData.get("feeStatus")),
                status: "pending"
            });

            renderStudentsTable();
            showToast("New student added to the registry", "success");
            studentForm.reset();
            closeAllModals();
        });
    }

    const roomForm = document.getElementById("roomForm");
    if (roomForm) {
        roomForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(roomForm);
            const roomNumber = String(formData.get("roomNumber")).trim();
            const room = appState.rooms.find((item) => item.roomNumber.toLowerCase() === roomNumber.toLowerCase());

            if (room && room.occupied < room.capacity) {
                room.occupied += 1;
                renderRoomAvailability();
                renderRoomGrid();
                showToast(`Room ${room.roomNumber} allocated successfully`, "success");
            } else {
                showToast("Selected room is full or unavailable", "warning");
            }

            roomForm.reset();
            closeAllModals();
        });
    }

    const complaintForm = document.getElementById("complaintForm");
    if (complaintForm) {
        complaintForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(complaintForm);
            const complaint = appState.complaints.find((item) => item.id === String(formData.get("complaintId")).trim());

            if (!complaint) {
                showToast("Complaint ID not found", "warning");
                return;
            }

            complaint.status = String(formData.get("status"));
            renderComplaints();
            showToast(`Complaint ${complaint.id} updated`, "success");
            complaintForm.reset();
            closeAllModals();
        });
    }

    const paymentForm = document.getElementById("paymentForm");
    if (paymentForm) {
        paymentForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(paymentForm);
            const newReceipt = `RCPT-2026-${String(Date.now()).slice(-4)}`;

            appState.payments.unshift({
                student: String(formData.get("student")),
                month: String(formData.get("month")),
                amount: Number(formData.get("amount")),
                status: "Paid",
                receipt: newReceipt
            });

            renderFeesTable();
            showToast(`Payment recorded with ${newReceipt}`, "success");
            paymentForm.reset();
            closeAllModals();
        });
    }

    const studentComplaintForm = document.getElementById("studentComplaintForm");
    if (studentComplaintForm) {
        studentComplaintForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(studentComplaintForm);
            const newComplaint = {
                id: `CMP-${Math.floor(Math.random() * 9000) + 1000}`,
                category: String(formData.get("category")),
                status: "Open",
                priority: String(formData.get("priority"))
            };

            appState.studentComplaints.unshift(newComplaint);
            renderStudentComplaintHistory();
            showToast("Complaint submitted to hostel administration", "success");
            studentComplaintForm.reset();
        });
    }

    const mealAttendanceForm = document.getElementById("mealAttendanceForm");
    if (mealAttendanceForm) {
        mealAttendanceForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const formData = new FormData(mealAttendanceForm);
            appState.studentMeals.unshift({
                date: "15 May 2026",
                meal: String(formData.get("mealType")),
                status: String(formData.get("attendanceStatus"))
            });
            renderStudentMealHistory();
            showToast("Meal attendance saved", "success");
            mealAttendanceForm.reset();
        });
    }
}

function initLandingForms() {
    const registerForm = document.getElementById("studentRegister");
    if (!registerForm) {
        return;
    }

    registerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        showToast("Registration request submitted for review", "info");
        registerForm.reset();
    });
}

function renderStudentsTable(searchTerm = "", statusFilter = "all") {
    const tbody = document.getElementById("studentsTable");
    if (!tbody) {
        return;
    }

    const normalizedTerm = searchTerm.trim().toLowerCase();

    const rows = appState.students
        .filter((student) => {
            const matchesSearch = normalizedTerm === ""
                || student.name.toLowerCase().includes(normalizedTerm)
                || student.enrollment.toLowerCase().includes(normalizedTerm);
            const matchesStatus = statusFilter === "all" || student.status === statusFilter;
            return matchesSearch && matchesStatus;
        })
        .map((student) => {
            const feeClass = student.feeStatus === "Paid" ? "badge-success" : student.feeStatus === "Partial" ? "badge-warning" : "badge-danger";
            const statusClass = student.status === "active" ? "badge-success" : student.status === "pending" ? "badge-warning" : "badge-info";

            return `
                <tr>
                    <td>
                        <div class="student-name">
                            <strong>${student.name}</strong>
                            <span>${student.block}</span>
                        </div>
                    </td>
                    <td>${student.enrollment}</td>
                    <td>${student.room}</td>
                    <td>${student.block}</td>
                    <td><span class="badge ${feeClass}">${student.feeStatus}</span></td>
                    <td><span class="badge ${statusClass}">${capitalize(student.status)}</span></td>
                </tr>
            `;
        })
        .join("");

    tbody.innerHTML = rows || `<tr><td colspan="6">No students match the current search.</td></tr>`;
}

function renderRoomAvailability() {
    const container = document.getElementById("roomAvailability");
    if (!container) {
        return;
    }

    const groupedBlocks = groupRoomSummary();
    container.innerHTML = groupedBlocks.map((block) => {
        const percentage = Math.round((block.occupied / block.capacity) * 100) || 0;
        return `
            <article class="availability-card">
                <h3>${block.name}</h3>
                <div class="availability-meta">
                    <span>${block.occupied}/${block.capacity} occupied</span>
                    <span>${block.capacity - block.occupied} beds free</span>
                </div>
                <div class="meter"><span style="width: ${percentage}%"></span></div>
            </article>
        `;
    }).join("");
}

function renderRoomGrid(blockFilter = "all") {
    const container = document.getElementById("roomGrid");
    if (!container) {
        return;
    }

    container.innerHTML = appState.rooms
        .filter((room) => blockFilter === "all" || room.block === blockFilter)
        .map((room) => {
            const remaining = room.capacity - room.occupied;
            const status = remaining > 0 ? "Available" : "Full";
            const badgeClass = remaining > 0 ? "badge-success" : "badge-danger";
            const percentage = Math.round((room.occupied / room.capacity) * 100);

            return `
                <article class="room-card glass-panel">
                    <div class="room-card-header">
                        <div class="row-title">
                            <strong>${room.roomNumber}</strong>
                            <span>${room.type}</span>
                        </div>
                        <span class="badge ${badgeClass} room-status">${status}</span>
                    </div>
                    <div class="room-meta">
                        <span>${room.block}</span>
                        <span>${room.occupied}/${room.capacity} occupied</span>
                        <span>${remaining} free beds</span>
                    </div>
                    <div class="meter"><span style="width: ${percentage}%"></span></div>
                </article>
            `;
        }).join("");
}

function renderComplaints(statusFilter = "all") {
    const container = document.getElementById("complaintsList");
    if (!container) {
        return;
    }

    container.innerHTML = appState.complaints
        .filter((complaint) => statusFilter === "all" || complaint.status === statusFilter)
        .map((complaint) => {
            const priorityClass = complaint.priority === "High" ? "badge-danger" : complaint.priority === "Medium" ? "badge-warning" : "badge-info";
            const statusClass = complaint.status === "Resolved" ? "badge-success" : complaint.status === "In Progress" ? "badge-info" : "badge-warning";

            return `
                <article class="complaint-card glass-panel">
                    <div class="complaint-card-header">
                        <div class="row-title">
                            <strong>${complaint.id} · ${complaint.category}</strong>
                            <span>${complaint.student}</span>
                        </div>
                        <span class="badge ${priorityClass}">${complaint.priority}</span>
                    </div>
                    <p>${complaint.note}</p>
                    <div class="complaint-meta">
                        <span class="badge ${statusClass}">${complaint.status}</span>
                    </div>
                </article>
            `;
        }).join("");
}

function renderFeesTable() {
    const tbody = document.getElementById("feesTable");
    if (!tbody) {
        return;
    }

    tbody.innerHTML = appState.payments.map((payment) => {
        const statusClass = payment.status === "Paid" ? "badge-success" : payment.status === "Partial" ? "badge-warning" : "badge-danger";
        return `
            <tr>
                <td>
                    <div class="student-name">
                        <strong>${payment.student}</strong>
                        <span>Hostel fee cycle</span>
                    </div>
                </td>
                <td>${payment.month}</td>
                <td>Rs. ${payment.amount.toLocaleString("en-IN")}</td>
                <td><span class="badge ${statusClass}">${payment.status}</span></td>
                <td>${payment.receipt}</td>
            </tr>
        `;
    }).join("");
}

function renderMessCards() {
    const container = document.getElementById("messCards");
    if (!container) {
        return;
    }

    container.innerHTML = appState.messCards.map((item) => `
        <article class="mess-card">
            <h3>${item.meal}</h3>
            <p>${item.trend}</p>
            <strong>${item.attendance} students</strong>
        </article>
    `).join("");
}

function renderWardens() {
    const container = document.getElementById("wardensGrid");
    if (!container) {
        return;
    }

    container.innerHTML = appState.wardens.map((warden) => `
        <article class="warden-card glass-panel">
            <div class="warden-card-header">
                <div class="row-title">
                    <strong>${warden.name}</strong>
                    <span>${warden.block}</span>
                </div>
                <span class="badge badge-info">${warden.shift}</span>
            </div>
            <p>Responsible for resident discipline, emergency escalations, and operational coordination.</p>
            <div class="warden-meta">
                <span>${warden.contact}</span>
            </div>
        </article>
    `).join("");
}

function renderBars(containerId, dataset) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }

    container.innerHTML = dataset.map((item) => `
        <div class="bar">
            <div class="bar-track">
                <div class="bar-fill" style="height: ${item.value}%"></div>
            </div>
            <strong>${item.amount}</strong>
            <span>${item.label}</span>
        </div>
    `).join("");
}

function renderActivityTimeline() {
    const container = document.getElementById("activityTimeline");
    if (!container) {
        return;
    }

    container.innerHTML = appState.activity.map((item) => `
        <article class="timeline-item">
            <strong>${item.title}</strong>
            <p>${item.description}</p>
        </article>
    `).join("");
}

function renderStudentFeeTimeline() {
    const tbody = document.getElementById("studentFeeTimeline");
    if (!tbody) {
        return;
    }

    tbody.innerHTML = appState.payments
        .filter((item) => item.student === "Aarav Mehta")
        .map((payment) => {
            const statusClass = payment.status === "Paid" ? "badge-success" : payment.status === "Partial" ? "badge-warning" : "badge-danger";
            return `
                <tr>
                    <td>${payment.month}</td>
                    <td>Rs. ${payment.amount.toLocaleString("en-IN")}</td>
                    <td><span class="badge ${statusClass}">${payment.status}</span></td>
                    <td>${payment.receipt}</td>
                </tr>
            `;
        }).join("");
}

function renderStudentComplaintHistory() {
    const tbody = document.getElementById("studentComplaintHistory");
    if (!tbody) {
        return;
    }

    tbody.innerHTML = appState.studentComplaints.map((complaint) => {
        const statusClass = complaint.status === "Resolved" ? "badge-success" : complaint.status === "In Progress" ? "badge-info" : "badge-warning";
        return `
            <tr>
                <td>${complaint.id}</td>
                <td>${complaint.category}</td>
                <td><span class="badge ${statusClass}">${complaint.status}</span></td>
                <td>${complaint.priority}</td>
            </tr>
        `;
    }).join("");
}

function renderStudentMealHistory() {
    const tbody = document.getElementById("studentMealHistory");
    if (!tbody) {
        return;
    }

    tbody.innerHTML = appState.studentMeals.map((entry) => {
        const statusClass = entry.status === "Present" ? "badge-success" : "badge-danger";
        return `
            <tr>
                <td>${entry.date}</td>
                <td>${entry.meal}</td>
                <td><span class="badge ${statusClass}">${entry.status}</span></td>
            </tr>
        `;
    }).join("");
}

function initDashboardSearch() {
    const searchInput = document.getElementById("studentSearch");
    const statusFilter = document.getElementById("studentStatusFilter");
    const complaintFilter = document.getElementById("complaintStatusFilter");
    const blockFilter = document.getElementById("roomBlockFilter");

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            renderStudentsTable(searchInput.value, statusFilter?.value || "all");
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", () => {
            renderStudentsTable(searchInput?.value || "", statusFilter.value);
        });
    }

    if (complaintFilter) {
        complaintFilter.addEventListener("change", () => {
            renderComplaints(complaintFilter.value);
        });
    }

    if (blockFilter) {
        blockFilter.addEventListener("change", () => {
            renderRoomGrid(blockFilter.value);
        });
    }

    const globalSearch = document.getElementById("globalSearch");
    if (globalSearch) {
        globalSearch.addEventListener("input", () => {
            const term = globalSearch.value.toLowerCase();

            if (term.includes("complaint")) {
                triggerView("complaints");
                return;
            }

            if (term.includes("fee") || term.includes("payment")) {
                triggerView("fees");
                return;
            }

            if (term.includes("room")) {
                triggerView("rooms");
                return;
            }

            triggerView("students");
            renderStudentsTable(term, statusFilter?.value || "all");
        });
    }
}

function triggerView(target) {
    const button = document.querySelector(`.nav-link[data-view-target="${target}"]`);
    button?.click();
}

function initNotificationPanel() {
    const button = document.getElementById("notificationButton");
    const panel = document.getElementById("notificationPanel");

    if (!button || !panel) {
        return;
    }

    button.addEventListener("click", () => {
        panel.classList.toggle("is-open");
    });

    document.addEventListener("click", (event) => {
        if (!panel.contains(event.target) && !button.contains(event.target)) {
            panel.classList.remove("is-open");
        }
    });
}

function initSidebarToggle() {
    const sidebar = document.getElementById("sidebar");
    const toggle = document.getElementById("sidebarToggle");

    if (!sidebar || !toggle) {
        return;
    }

    toggle.addEventListener("click", () => {
        sidebar.classList.toggle("is-open");
    });
}

function initModalSystem() {
    const backdrop = document.getElementById("modalBackdrop");
    if (!backdrop) {
        return;
    }

    document.querySelectorAll("[data-open-modal]").forEach((button) => {
        button.addEventListener("click", () => openModal(button.dataset.openModal));
    });

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
        button.addEventListener("click", closeAllModals);
    });

    backdrop.addEventListener("click", closeAllModals);
}

function openModal(modalId) {
    const backdrop = document.getElementById("modalBackdrop");
    const modal = document.getElementById(modalId);
    if (!backdrop || !modal) {
        return;
    }

    backdrop.classList.add("is-visible");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
}

function closeAllModals() {
    document.getElementById("modalBackdrop")?.classList.remove("is-visible");
    document.querySelectorAll(".modal").forEach((modal) => {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
    });
}

function findSuggestedRoom(block) {
    return appState.rooms.find((room) => room.block === block && room.occupied < room.capacity);
}

function groupRoomSummary() {
    const blockMap = new Map();

    appState.rooms.forEach((room) => {
        const current = blockMap.get(room.block) || { name: room.block, occupied: 0, capacity: 0 };
        current.occupied += room.occupied;
        current.capacity += room.capacity;
        blockMap.set(room.block, current);
    });

    return Array.from(blockMap.values());
}

function showToast(message, tone = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) {
        return;
    }

    const toast = document.createElement("div");
    toast.className = `toast ${tone}`;
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(() => {
        toast.remove();
    }, 3200);
}

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}
