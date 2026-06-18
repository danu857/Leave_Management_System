document.addEventListener("DOMContentLoaded", () => {

    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const applyLeaveModalEl = document.getElementById("applyLeaveModal");
    const profileModalEl = document.getElementById("profileModal");
    const toastEl = document.getElementById("liveToast");

    const applyLeaveModal = applyLeaveModalEl ? new bootstrap.Modal(applyLeaveModalEl) : null;
    const profileModal = profileModalEl ? new bootstrap.Modal(profileModalEl) : null;
    const toastElement = toastEl ? new bootstrap.Toast(toastEl) : null;

    const welcomeUserEl = document.getElementById("welcomeUser");
    if (welcomeUserEl) welcomeUserEl.textContent = "Welcome, " + currentUser.employeeName;

    // Theme Management
    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.remove("light-mode");
        document.body.classList.add("dark-mode");
        const themeIcon = document.getElementById("themeIcon");
        if (themeIcon) {
            themeIcon.classList.remove("bi-moon-stars-fill");
            themeIcon.classList.add("bi-sun-fill");
        }
    }

    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            document.body.classList.toggle("light-mode");
            document.body.classList.toggle("dark-mode");
            const isDark = document.body.classList.contains("dark-mode");
            const themeIcon = document.getElementById("themeIcon");
            if (themeIcon) {
                if (isDark) {
                    themeIcon.classList.remove("bi-moon-stars-fill");
                    themeIcon.classList.add("bi-sun-fill");
                    localStorage.setItem("theme", "dark");
                } else {
                    themeIcon.classList.remove("bi-sun-fill");
                    themeIcon.classList.add("bi-moon-stars-fill");
                    localStorage.setItem("theme", "light");
                }
            }
        });
    }

    // Navigation Switcher
    const navDashboard = document.getElementById("navDashboard");
    const navHistory = document.getElementById("navHistory");
    const dashboardWorkspace = document.getElementById("dashboardWorkspace");
    const historyWorkspace = document.getElementById("historyWorkspace");

    if (navDashboard) {
        navDashboard.addEventListener("click", (e) => {
            e.preventDefault();
            document.querySelectorAll(".sidebar .nav-link").forEach(link => link.classList.remove("active"));
            navDashboard.classList.add("active");
            if (historyWorkspace) historyWorkspace.style.display = "none";
            if (dashboardWorkspace) dashboardWorkspace.style.display = "block";
        });
    }

    if (navHistory) {
        navHistory.addEventListener("click", (e) => {
            e.preventDefault();
            document.querySelectorAll(".sidebar .nav-link").forEach(link => link.classList.remove("active"));
            navHistory.classList.add("active");
            if (dashboardWorkspace) dashboardWorkspace.style.display = "none";
            if (historyWorkspace) historyWorkspace.style.display = "block";
        });
    }

    const navApplyLeave = document.getElementById("navApplyLeave");
    if (navApplyLeave) {
        navApplyLeave.addEventListener("click", (e) => { e.preventDefault(); if (applyLeaveModal) applyLeaveModal.show(); });
    }
    const btnApplyLeaveMain = document.getElementById("btnApplyLeaveMain");
    if (btnApplyLeaveMain) {
        btnApplyLeaveMain.addEventListener("click", (e) => { e.preventDefault(); if (applyLeaveModal) applyLeaveModal.show(); });
    }

    const navProfile = document.getElementById("navProfile");
    if (navProfile) {
        navProfile.addEventListener("click", (e) => {
            e.preventDefault();
            document.getElementById("profName").textContent = currentUser.employeeName;
            document.getElementById("profRole").textContent = currentUser.role || "Employee";
            document.getElementById("profId").textContent = currentUser.employeeId;
            document.getElementById("profDept").textContent = currentUser.department;
            document.getElementById("profEmail").textContent = currentUser.email || "N/A";
            if (profileModal) profileModal.show();
        });
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            Swal.fire({
                title: "Logout?", text: "Do you want to logout?", icon: "question", showCancelButton: true, confirmButtonText: "Logout"
            }).then((result) => {
                if (result.isConfirmed) {
                    sessionStorage.removeItem("currentUser");
                    window.location.href = "login.html";
                }
            });
        });
    }

    // Days calculation
    const fromDateInput = document.getElementById("fromDate");
    const toDateInput = document.getElementById("toDate");
    const daysInput = document.getElementById("days");

    const todayString = new Date().toISOString().split("T")[0];
    if (fromDateInput) {
        fromDateInput.setAttribute("min", todayString);
    }
    if (toDateInput) {
        toDateInput.setAttribute("min", todayString);
    }

    // Update the min limit of 'To Date' dynamically when 'From Date' changes
    if (fromDateInput) {
        fromDateInput.addEventListener("change", () => {
            if (toDateInput) {
                if (fromDateInput.value) {
                    toDateInput.setAttribute("min", fromDateInput.value);
                } else {
                    toDateInput.setAttribute("min", todayString);
                }
            }
            calculateDays();
        });
    }

    if (toDateInput) {
        toDateInput.addEventListener("change", calculateDays);
    }

    function calculateDays() {
        if (fromDateInput && toDateInput && daysInput && fromDateInput.value !== "" && toDateInput.value !== "") {
            let from = new Date(fromDateInput.value);
            let to = new Date(toDateInput.value);
            let difference = to - from;
            let days = (difference / (1000 * 60 * 60 * 24)) + 1;
            daysInput.value = days > 0 ? days : "";
        }
    }
    if (fromDateInput) fromDateInput.addEventListener("change", calculateDays);
    if (toDateInput) toDateInput.addEventListener("change", calculateDays);

    let leaveData = [];
    let filteredData = [];
    let currentPage = 1;
    const rowsPerPage = 5;

    if (applyLeaveModalEl) {
        applyLeaveModalEl.addEventListener("hidden.bs.modal", () => {
            const leaveForm = document.getElementById("leaveForm");
            if (leaveForm) leaveForm.reset();
            if (leaveForm) leaveForm.removeAttribute("data-edit-id");
            if (daysInput) daysInput.value = "";
            document.getElementById("formModalTitle").textContent = "Apply Leave";
            document.querySelectorAll(".error").forEach(err => err.textContent = "");
        });
    }

    // Submit Request (POST / PUT)
    const leaveForm = document.getElementById("leaveForm");
    if (leaveForm) {
        leaveForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            document.querySelectorAll(".error").forEach(err => err.textContent = "");
            let valid = true;

            const leaveType = document.getElementById("leaveType")?.value || "";
            const fromDate = fromDateInput ? fromDateInput.value : "";
            const toDate = toDateInput ? toDateInput.value : "";
            const days = daysInput ? daysInput.value : "";
            const reason = document.getElementById("reason")?.value.trim() || "";

            if (!leaveType) { document.getElementById("leaveType").closest(".mb-3").querySelector(".error").textContent = "Select leave type"; valid = false; }
            if (!fromDate) { document.getElementById("fromDate").closest(".mb-3").querySelector(".error").textContent = "Select From Date"; valid = false; }
            if (!toDate) { document.getElementById("toDate").closest(".mb-3").querySelector(".error").textContent = "Select To Date"; valid = false; }
            if (fromDate && toDate && new Date(toDate) < new Date(fromDate)) {
                document.getElementById("toDate").closest(".mb-3").querySelector(".error").textContent = "Invalid date range"; valid = false;
            }

            if (!valid) return;

            const editId = leaveForm.getAttribute("data-edit-id");
            const leaveRequest = {
                employeeId: currentUser.employeeId, employeeName: currentUser.employeeName, department: currentUser.department,
                leaveType, fromDate, toDate, days: Number(days), reason, status: "Pending", actionDate: ""
            };

            try {
                let url = "http://localhost:3000/leaveRequests";
                let method = "POST";
                if (editId) { url = `http://localhost:3000/leaveRequests/${editId}`; method = "PUT"; }

                const response = await fetch(url, {
                    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(leaveRequest)
                });

                if (!response.ok) throw new Error("Save error");
                if (applyLeaveModal) applyLeaveModal.hide();
                await loadLeaves();
                Swal.fire({ icon: "success", title: "Submitted", text: "Successfully completed", timer: 1500, showConfirmButton: false });
            } catch (error) { console.error(error); }
        });
    }

    async function loadLeaves() {
        try {
            const response = await fetch("http://localhost:3000/leaveRequests");
            const data = await response.json();
            leaveData = data.filter(leave => leave.employeeId === currentUser.employeeId && leave.leaveType);
            
            updateCounters();
            renderCurrentTable(); // Updates pending list on main dashboard
            filterHistoryData();  // Updates history table tracking array
        } catch (error) { console.error(error); }
    }

    function updateCounters() {
        document.getElementById("totalCount").textContent = leaveData.length;
        document.getElementById("pendingCount").textContent = leaveData.filter(l => l.status === "Pending").length;
        document.getElementById("approvedCount").textContent = leaveData.filter(l => l.status === "Approved").length;
        document.getElementById("rejectedCount").textContent = leaveData.filter(l => l.status === "Rejected").length;
    }

    function renderCurrentTable() {
        const currentLeaveTable = document.getElementById("currentLeaveTable");
        if (!currentLeaveTable) return;
        currentLeaveTable.innerHTML = "";

        // Collect matching dashboard view filters
        const fromVal = document.getElementById("dashFromDate")?.value || "";
        const toVal = document.getElementById("dashToDate")?.value || "";

        // Rule: Only Pending items belong on the main dashboard workspace
        let displayData = leaveData.filter(l => l.status === "Pending");

        if (fromVal) displayData = displayData.filter(l => l.fromDate >= fromVal);
        if (toVal) displayData = displayData.filter(l => l.toDate <= toVal);

        if (displayData.length === 0) {
            currentLeaveTable.innerHTML = `<tr><td colspan="8" class="text-muted py-3">No active pending leaves found</td></tr>`;
            return;
        }

        displayData.reverse().forEach(leave => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${leave.id}</td>
                <td>${leave.leaveType}</td>
                <td>${leave.fromDate}</td>
                <td>${leave.toDate}</td>
                <td>${leave.days}</td>
                <td><span class="badge bg-warning text-dark">${leave.status}</span></td>
                <td><button class="btn btn-success btn-sm edit-btn-action" data-id="${leave.id}">Edit</button></td>
                <td><button class="btn btn-danger btn-sm delete-btn-action" data-id="${leave.id}">Delete</button></td>
            `;
            currentLeaveTable.appendChild(tr);
        });
    }

    function renderHistoryTable() {
        const leaveTable = document.getElementById("leaveTable");
        if (!leaveTable) return;
        leaveTable.innerHTML = "";

        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const pageData = filteredData.slice(start, end);

        if (pageData.length === 0) {
            leaveTable.innerHTML = `<tr><td colspan="7" class="text-muted py-3">No processed history found</td></tr>`;
            return;
        }

        pageData.forEach(leave => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${leave.id}</td>
                <td>${leave.leaveType}</td>
                <td>${leave.fromDate}</td>
                <td>${leave.toDate}</td>
                <td>${leave.days}</td>
                <td><span class="badge bg-${leave.status === 'Approved' ? 'success' : 'danger'}">${leave.status}</span></td>
                <td><small class="fw-semibold">${leave.actionDate || "—"}</small></td>
            `;
            leaveTable.appendChild(tr);
        });
    }

    // Filter History Input Handling logic (Excludes Pending entirely)
    function filterHistoryData() {
        const searchVal = document.getElementById("searchInput")?.value.toLowerCase() || "";
        const statusVal = document.getElementById("statusFilter")?.value || "All";
        const fromVal = document.getElementById("histFromDate")?.value || "";
        const toVal = document.getElementById("histToDate")?.value || "";

        // Rule: Exclude Pending requests from history records completely
        let baseHistory = leaveData.filter(l => l.status === "Approved" || l.status === "Rejected");

        filteredData = baseHistory.filter(l => {
            const matchesStatus = (statusVal === "All" || l.status === statusVal);
            const matchesSearch = l.leaveType.toLowerCase().includes(searchVal);
            const matchesFrom = !fromVal || l.fromDate >= fromVal;
            const matchesTo = !toVal || l.toDate <= toVal;
            return matchesStatus && matchesSearch && matchesFrom && matchesTo;
        });

        currentPage = 1;
        renderHistoryTable();
        renderPagination();
    }

    // Setup event listeners
    document.getElementById("searchInput")?.addEventListener("keyup", filterHistoryData);
    document.getElementById("statusFilter")?.addEventListener("change", filterHistoryData);
    document.getElementById("histFromDate")?.addEventListener("change", filterHistoryData);
    document.getElementById("histToDate")?.addEventListener("change", filterHistoryData);
    document.getElementById("dashFromDate")?.addEventListener("change", renderCurrentTable);
    document.getElementById("dashToDate")?.addEventListener("change", renderCurrentTable);
    document.getElementById("clearDashDates")?.addEventListener("click", () => {
        if (document.getElementById("dashFromDate")) document.getElementById("dashFromDate").value = "";
        if (document.getElementById("dashToDate")) document.getElementById("dashToDate").value = "";
        renderCurrentTable();
    });

    function renderPagination() {
        const pagination = document.getElementById("pagination");
        if (!pagination) return; pagination.innerHTML = "";
        const totalPages = Math.ceil(filteredData.length / rowsPerPage);
        if (totalPages <= 1) return;

        for (let i = 1; i <= totalPages; i++) {
            const li = document.createElement("li");
            li.className = `page-item ${currentPage === i ? 'active' : ''}`;
            li.innerHTML = `<a href="#" class="page-link explicit-page-trigger">${i}</a>`;
            pagination.appendChild(li);
        }
    }

    document.getElementById("pagination")?.addEventListener("click", (e) => {
        if (e.target.classList.contains("explicit-page-trigger")) {
            e.preventDefault(); currentPage = Number(e.target.textContent);
            renderHistoryTable(); renderPagination();
        }
    });

    // Row click listeners (Edit/Delete assigned on main view)
    document.addEventListener("click", (e) => {
        if (e.target.classList.contains("delete-btn-action")) {
            const id = e.target.getAttribute("data-id");
            Swal.fire({
                title: "Delete Leave?", text: "This action cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonText: "Delete"
            }).then(async (result) => {
                if (result.isConfirmed) {
                    await fetch(`http://localhost:3000/leaveRequests/${id}`, { method: "DELETE" });
                    await loadLeaves();
                    Swal.fire("Deleted!", "Leave request removed.", "success");
                }
            });
        }

        if (e.target.classList.contains("edit-btn-action")) {
            const id = e.target.getAttribute("data-id");
            const leave = leaveData.find(l => l.id == id);
            if (leave) {
                document.getElementById("leaveType").value = leave.leaveType;
                fromDateInput.value = leave.fromDate;
                toDateInput.value = leave.toDate;
                daysInput.value = leave.days;
                document.getElementById("reason").value = leave.reason;
                document.getElementById("formModalTitle").textContent = "Edit Leave Request";
                if (applyLeaveModal) applyLeaveModal.show();
                if (leaveForm) leaveForm.setAttribute("data-edit-id", id);
            }
        }
    });

    loadLeaves();
});