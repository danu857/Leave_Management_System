document.addEventListener("DOMContentLoaded", () => {

    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

    if (!currentUser || currentUser.role !== "Manager") {
        Swal.fire({
            icon: "error",
            title: "Access Denied",
            text: "Please log in as a Manager first."
        }).then(() => {
            window.location.href = "login.html";
        });
        return;
    }

    document.getElementById("welcomeUser").textContent = "Welcome, " + currentUser.employeeName;
    document.getElementById("deptTitle").textContent = currentUser.department + " Department";

    // Setup global dashboard values and data array stores
    let departmentLeaves = [];
    let historyFilteredData = [];
    let historyCurrentPage = 1;
    const rowsPerPage = 5;

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.remove("light-mode");
        document.body.classList.add("dark-mode");
    }

    document.getElementById("themeToggle").addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        document.body.classList.toggle("dark-mode");
        const themeSet = document.body.classList.contains("dark-mode") ? "dark" : "light";
        localStorage.setItem("theme", themeSet);
    });

    const navDashboard = document.getElementById("navDashboard");
    const navHistory = document.getElementById("navHistory");
    const dashboardWorkspace = document.getElementById("dashboardWorkspace");
    const historyWorkspace = document.getElementById("historyWorkspace");

    navDashboard.addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelectorAll(".navbar-nav .nav-link").forEach(link => link.classList.remove("active"));
        navDashboard.classList.add("active");
        historyWorkspace.style.display = "none";
        dashboardWorkspace.style.display = "block";
    });

    navHistory.addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelectorAll(".navbar-nav .nav-link").forEach(link => link.classList.remove("active"));
        navHistory.classList.add("active");
        dashboardWorkspace.style.display = "none";
        historyWorkspace.style.display = "block";
    });

    async function loadLeaves() {
        try {
            const response = await fetch("http://localhost:3000/leaveRequests");
            const allLeaves = await response.json();

            // Filter for the manager's department
            departmentLeaves = allLeaves.filter(
                leave => leave.department === currentUser.department && leave.leaveType
            );

            updateCounters();
            renderPendingTable();
            filterAndRenderHistory(); 
        } 
        catch (error) {
            console.error("Error loading leave entries:", error);
        }
    }

    function updateCounters() {
        const total = departmentLeaves.length;
        const pending = departmentLeaves.filter(l => l.status === "Pending").length;
        const approved = departmentLeaves.filter(l => l.status === "Approved").length;
        const rejected = departmentLeaves.filter(l => l.status === "Rejected").length;

        document.getElementById("totalCount").textContent = total;
        document.getElementById("pendingCount").textContent = pending;
        document.getElementById("approvedCount").textContent = approved;
        document.getElementById("rejectedCount").textContent = rejected;

        // Apply blinking warning class dynamically if item count > 0
        const pendingCard = document.getElementById("pendingCard");
        if (pending > 0) {
            pendingCard.classList.add("blinking-pending");
        } else {
            pendingCard.classList.remove("blinking-pending");
        }
    }

    function renderPendingTable() {
        const tableBody = document.getElementById("currentPendingTable");
        tableBody.innerHTML = "";

        const pendingRequests = departmentLeaves.filter(l => l.status === "Pending");

        if (pendingRequests.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-muted py-3">No pending leaves to review.</td></tr>`;
            return;
        }

        pendingRequests.forEach(leave => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td><strong>${leave.employeeName}</strong><br><small class="text-muted">${leave.employeeId}</small></td>
                <td>${leave.leaveType}</td>
                <td>${leave.fromDate} to ${leave.toDate}</td>
                <td><span class="badge bg-secondary">${leave.days} Days</span></td>
                <td>${leave.reason || "N/A"}</td>
                <td>
                    <button class="btn btn-sm btn-success action-decision-btn me-1" data-id="${leave.id}" data-status="Approved">
                        <i class="bi bi-check"></i> Approve
                    </button>
                    <button class="btn btn-sm btn-danger action-decision-btn" data-id="${leave.id}" data-status="Rejected">
                        <i class="bi bi-x"></i> Cancel
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    function filterAndRenderHistory() {
        const filterValue = document.getElementById("historyFilter").value;

        let historyBase = departmentLeaves.filter(l => l.status === "Approved" || l.status === "Rejected");

        if (filterValue !== "All") {
            historyBase = historyBase.filter(l => l.status === filterValue);
        }

        // Keep order with the newest requests displayed first
        historyFilteredData = historyBase.reverse();

        // Render target elements
        renderHistoryTable();
        renderHistoryPagination();
    }

    function renderHistoryTable() {
        const tableBody = document.getElementById("historyLeaveTable");
        tableBody.innerHTML = "";

        // Establish boundaries for 5 elements maximum per slice page
        const start = (historyCurrentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const pageData = historyFilteredData.slice(start, end);

        if (pageData.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-muted py-3">No matching history records found.</td></tr>`;
            return;
        }

        pageData.forEach(leave => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td><strong>${leave.employeeName}</strong><br><small class="text-muted">${leave.employeeId}</small></td>
                <td>${leave.leaveType}</td>
                <td>${leave.fromDate} to ${leave.toDate}</td>
                <td><span class="badge bg-secondary">${leave.days} Days</span></td>
                <td>${leave.reason || "N/A"}</td>
                <td>
                    <span class="badge bg-${leave.status === 'Approved' ? 'success' : 'danger'}">
                        ${leave.status}
                    </span>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    function renderHistoryPagination() {
        const paginationContainer = document.getElementById("historyPagination");
        paginationContainer.innerHTML = "";

        const totalPages = Math.ceil(historyFilteredData.length / rowsPerPage);
        if (totalPages <= 1) return;

        for (let i = 1; i <= totalPages; i++) {
            const li = document.createElement("li");
            li.className = `page-item ${historyCurrentPage === i ? 'active' : ''}`;
            li.innerHTML = `<a href="#" class="page-link explicit-page-trigger">${i}</a>`;
            paginationContainer.appendChild(li);
        }
    }

    document.getElementById("historyFilter").addEventListener("change", () => {
        historyCurrentPage = 1; // Reset to page 1 
        filterAndRenderHistory();
    });

    // Pagination 
    document.getElementById("historyPagination").addEventListener("click", (e) => {
        if (e.target.classList.contains("explicit-page-trigger")) {
            e.preventDefault();
            historyCurrentPage = Number(e.target.textContent);
            renderHistoryTable();
            renderHistoryPagination();
        }
    });

    document.addEventListener("click", async (e) => {
        if (e.target.classList.contains("action-decision-btn") || e.target.closest(".action-decision-btn")) {
            const button = e.target.classList.contains("action-decision-btn") ? e.target : e.target.closest(".action-decision-btn");
            
            const id = button.getAttribute("data-id");
            const newStatus = button.getAttribute("data-status");

            const originalRecord = departmentLeaves.find(l => l.id == id);
            if (!originalRecord) return;

            const isApprove = newStatus === "Approved";
            const alertTitle = isApprove ? "Approve Leave Request?" : "Reject Leave Request?";
            const alertText = isApprove ? `Are you sure you want to approve leave for ${originalRecord.employeeName}?` : `Are you sure you want to reject leave for ${originalRecord.employeeName}?`;
            const confirmColor = isApprove ? "#198754" : "#dc3545";

            // Trigger Confirmation Popup
            Swal.fire({
                title: alertTitle,
                text: alertText,
                icon: isApprove ? "question" : "warning",
                showCancelButton: true,
                confirmButtonColor: confirmColor,
                cancelButtonColor: "#6c757d",
                confirmButtonText: isApprove ? "Yes, Approve" : "Yes, Reject"
            }).then(async (result) => {
                if (result.isConfirmed) {
                    const todayStr = new Date().toISOString().split('T')[0];
                    const updatedRecord = { ...originalRecord, status: newStatus, actionDate: todayStr };

                    try {
                        const response = await fetch(`http://localhost:3000/leaveRequests/${id}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(updatedRecord)
                        });

                        if (response.ok) {
                            document.getElementById("toastMessage").textContent = `Leave request ${newStatus.toLowerCase()} successfully.`;
                            const toast = new bootstrap.Toast(document.getElementById("liveToast"));
                            toast.show();

                            Swal.fire({
                                icon: "success",
                                title: isApprove ? "Approved!" : "Rejected!",
                                text: `The request status has been updated to ${newStatus}.`,
                                timer: 1500,
                                showConfirmButton: false
                            });

                            await loadLeaves();
                        }
                    } 
                    catch (error) {
                        console.error("Action error:", error);
                    }
                }
            });
        }
    });

    document.getElementById("logoutBtn").addEventListener("click", (e) => {
        e.preventDefault();
        
        Swal.fire({
            title: "Logout?",
            text: "Are you sure you want to log out of the manager panel?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc3545",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Log Out"
        }).then((result) => {
            if (result.isConfirmed) {
                sessionStorage.removeItem("currentUser");
                localStorage.removeItem("currentUser");
                
                Swal.fire({
                    icon: "success",
                    title: "Logged Out",
                    text: "Redirecting to login portal...",
                    timer: 1500,
                    showConfirmButton: false
                });

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);
            }
        });
    });

    loadLeaves();
});