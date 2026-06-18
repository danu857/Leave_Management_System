$(document).ready(function () {

$("#themeToggle").click(function () 
{
        $("body").toggleClass("light-mode dark-mode");
        if ($("body").hasClass("dark-mode")) 
        {
            $("#themeIcon").removeClass("bi-moon-stars-fill").addClass("bi-sun-fill");
        }
        else
        {
            $("#themeIcon")
                .removeClass("bi-sun-fill")
                .addClass("bi-moon-stars-fill");
        }
    });

    $(".togglePassword").click(function () {
        let input = $(this).siblings("input");
        let icon = $(this).find("i");
        if(input.attr("type") === "password") 
        {
            input.attr("type", "text");
            icon.removeClass("bi-eye").addClass("bi-eye-slash");
        } 
        else
        {
            input.attr("type", "password");
            icon.removeClass("bi-eye-slash").addClass("bi-eye");
        }
    });

    $(".form-control").on("input", function () {

        if($(this).parent().hasClass("input-group"))
        {
            $(this).parent().next(".error").text("");
        } 
        else 
        {
            $(this).next(".error").text("");
        }
    });

    $(".form-select").on("change", function () {
        $(this).next(".error").text("");
    });

    // Prevent Future Date
    let today = new Date().toISOString().split("T")[0];
    $("#dateOfJoin").attr("max", today);

    // Registration
    $("#registerForm").submit(async function (e) {
        e.preventDefault();
        $(".error").text("");
        let valid = true;

        let employeeId = $("#employeeId").val().trim();
        let employeeName = $("#employeeName").val().trim();
        let department = $("#department").val();
        let dateOfJoin = $("#dateOfJoin").val();
        let designation = $("#designation").val().trim();
        let email = $("#email").val().trim();
        let password = $("#password").val();
        let confirmPassword = $("#confirmPassword").val();

        // Employee ID

        if (employeeId == "") 
        {
            $("#employeeId").next(".error").text("Employee ID is required");
            valid = false;
        }

        // Employee Name
        if (employeeName == "") 
        {
            $("#employeeName").next(".error").text("Employee Name is required");
            valid = false;
        }

        // Department
        if (department == "") 
        {
            $("#department").next(".error").text("Select Department");
            valid = false;
        }

        // Date
        if (dateOfJoin == "") 
        {
            $("#dateOfJoin").next(".error").text("Select Date of Join");
            valid = false;
        }

        // Designation
        if (designation == "") 
        {
            $("#designation").next(".error").text("Designation is required");
            valid = false;
        }

        // Email
        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email == "") 
        {
            $("#email").next(".error").text("Email is required");
            valid = false;
        }

        else if (!emailRegex.test(email)) 
        {
            $("#email").next(".error").text("Invalid Email");
            valid = false;
        }

        // Password
        if (password.length < 6) 
        {
            $("#password").parent().next(".error")
            .text("Password must contain at least 6 characters");
            valid = false;
        }

        // Confirm Password
        if (confirmPassword == "") 
        {
            $("#confirmPassword").parent().next(".error")
                .text("Confirm your password");
            valid = false;
        }

        else if(password != confirmPassword) 
        {
            $("#confirmPassword").parent().next(".error")
            .text("Passwords do not match");
            valid = false;
        }

        if (!valid)
            return;

        // Check Existing Employees
        try {
            let response = await fetch("http://localhost:3000/employees");
            let employees = await response.json();
            let idExists = employees.find(emp =>
                emp.employeeId.toLowerCase() == employeeId.toLowerCase());
            if (idExists) 
            {
                Swal.fire({
                    icon: "error",
                    title: "Employee ID Already Exists"
                });
                return;
            }

            let emailExists = employees.find(emp =>
                emp.email.toLowerCase() == email.toLowerCase());
            if (emailExists) 
            {
                Swal.fire({
                    icon: "error",
                    title: "Email Already Registered"
                });
                return;
            }

            // Save
            let employee = {
                employeeId,
                employeeName,
                department,
                dateOfJoin,
                designation,
                email,
                password,
                role:"Employee"
            };

            let save = await fetch("http://localhost:3000/employees", {
                method: "POST",
                headers: 
                {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            });

            if (save.ok) 
            {
                // Toast
                let toast = new bootstrap.Toast(document.getElementById("liveToast"));
                toast.show();

                // SweetAlert
                Swal.fire({
                    icon: "success",
                    title: "Registration Successful!",
                    text: "You can login now.",
                    timer: 4000,
                    showConfirmButton: true
                });

                $("#registerForm")[0].reset();

                setTimeout(() => {
                    window.location.href = "/pages/login.html";
                }, 2000);
            }
        }

        catch (error) 
        {
            Swal.fire({
                icon: "error",
                title: "Server Error",
                text: "JSON Server is not running."
            });
            console.error(error);
        }
    });
});