CREATE DATABASE leave_management_system

USE leave_management_system

CREATE TABLE employees (
    employee_id VARCHAR(50) PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    date_of_join DATE NOT NULL,
    designation VARCHAR(100) DEFAULT 'Trainee',
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'Employee' CHECK (role IN ('Employee', 'Manager'))
);

CREATE TABLE leaveRequests (
    id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    leave_type VARCHAR(50) NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    days INT NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    action_date DATE DEFAULT NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
);

INSERT INTO employees(employee_id,employee_name,department,date_of_join,designation,email,password,role) VALUES
('MIT001','Priya R','IT','2010-05-27','Manager','priya@gmail.com','@Priya123','Manager'),
('MHR002','Indra K','HR','2013-06-23','Manager','indra@gmail.com','@Indra123','Manager'),
('IT001','Danusree K S','IT','2026-03-16','Trainee','danu@gmail.com','@Danu2605','Employee'),
('HR001','Sindhuja S','HR','2026-03-16','Trainee','sindhu@gmail.com','@Sindhu123','Employee'),
('IT003','Hari','IT','2026-03-16','Trainee','hari@gmail.com','@Hari123','Employee');



INSERT INTO leaveRequests(employee_id,leave_type,from_date,to_date,days,reason,status,action_date) VALUES
('IT001','Casual Leave','2026-06-17','2026-06-20', 4,'Personal work','Rejected','2026-06-17'),
('HR001','Casual Leave','2026-06-20','2026-06-22',3,'Family function','Approved','2026-06-19'),
('IT002','Sick Leave','2026-06-18','2026-06-20',3,'Due to sickness','Pending', NULL),
('IT003','Casual Leave','2026-06-20','2026-06-22',3,'Personal Work','Approved','2026-06-19');


--VIEWS

CREATE VIEW view_employee_pending_leaves AS
SELECT id, employee_id, leave_type, from_date, to_date, days, reason, status
FROM leaveRequests
WHERE status = 'Pending';

SELECT * FROM view_employee_pending_leaves WHERE employee_id = 'IT001';


ALTER VIEW view_processed_leave_history AS
SELECT lr.id, lr.employee_id, e.employee_name, e.department, lr.leave_type, lr.from_date, lr.to_date, lr.days, lr.status, lr.action_date
FROM leaveRequests lr
JOIN employees e ON lr.employee_id = e.employee_id
WHERE lr.status IN ('Approved', 'Rejected');


SELECT * FROM view_processed_leave_history 
WHERE department = 'IT' AND status = 'Approved'
ORDER BY action_date DESC;

--INDEXES

CREATE INDEX index_employees_email ON employees(email);

CREATE INDEX index_employees_department ON employees(department);

CREATE INDEX index_leaves_status ON leaveRequests(status);

CREATE INDEX index_leaves_date_range ON leaveRequests(from_date, to_date);
