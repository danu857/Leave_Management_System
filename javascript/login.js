$(document).ready(function () {

    $("#themeToggle").click(function () {
        $("body").toggleClass("light-mode dark-mode");
        if ($("body").hasClass("dark-mode")) {
            $("#themeIcon")
                .removeClass("bi-moon-stars-fill")
                .addClass("bi-sun-fill");
        }
        else {
            $("#themeIcon")
                .removeClass("bi-sun-fill")
                .addClass("bi-moon-stars-fill");
        }
    });

    $(".togglePassword").click(function () {
        let input = $("#password");
        let icon = $(this).find("i");
        if (input.attr("type") === "password") {
            input.attr("type", "text");
            icon.removeClass("bi-eye")
                .addClass("bi-eye-slash");
        } 
        else {
            input.attr("type", "password");
            icon.removeClass("bi-eye-slash").addClass("bi-eye");
        }
    });


    $(".form-control").on("input", function () {
        if ($(this).parent().hasClass("input-group")) {
            $(this).parent().next(".error").text("");
        } 
        else {
            $(this).next(".error").text("");
        }
    });

    $(".form-select").on("change", function () {
        $(this).next(".error").text("");
    });

    // Login
    $("#loginForm").submit(async function (e) {
        e.preventDefault();
        $(".error").text("");
        let valid = true;
        let employeeId = $("#employeeId").val().trim();
        let password = $("#password").val().trim();
        
        // Employee ID
        if (employeeId == "") {
            $("#employeeId").next(".error").text("Employee ID is required");
            valid = false;
        }

        // Password
        if (password == "") {
            $("#password").parent().next(".error").text("Password is required");
            valid = false;
        }

        if (!valid) return;

        let url = "http://localhost:3000/employees";
        try {
            const response = await fetch(url);
            const users = await response.json();
            const user = users.find(data =>
                data.employeeId === employeeId &&
                data.password === password
            );

            if (user) {
                // Local Storage
                localStorage.setItem("currentUser", JSON.stringify(user));
                // Session Storage
                sessionStorage.setItem("currentUser", JSON.stringify(user));
                
                // Toast
                const toast = new bootstrap.Toast(document.getElementById("liveToast"));

                toast.show();
                // Sweet Alert
                Swal.fire({
                    icon: "success",
                    title: "Login Successful",
                    text: "Welcome " + user.employeeName,
                    timer: 1800,
                    showConfirmButton: false
                });

                // Redirect

                setTimeout(function () {
                    if (user.role === "Manager") {
                        window.location.href = "/pages/manager_dashboard.html";
                    }
                    else {
                        window.location.href = "/pages/employee_dashboard.html";
                    }
                }, 2000);
            }
            else {
                Swal.fire({
                    icon: "error",
                    title: "Login Failed",
                    text: "Invalid Employee ID or Password"
                });
            }
        }

        catch (error) {
            Swal.fire({
                icon: "error",
                title: "Server Error",
                text: "JSON Server is not running."
            });
            console.log(error);
        }
    });
});