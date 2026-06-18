LeaveMS

1.Landing Page
Overview
The Landing Page serves as the primary entry point of the LeaveMS portal. It introduces users to the platform and provides clean, quick-access path triggers to the Login and Registration screens. It features a modern, user-friendly card layout that maps out core leave statuses inside the system.

Key Features
Navigation
•	Quick links to access the Member Login Page.
•	Quick links to access the Employee Registration Page.
•	Clear LeaveMS platform branding.
•	Highlights the main purpose of the automated application workflow.
•	Direct dual-button system for streamlined routing.
•	Responsive, high-appeal asset display illustration.
•	Approved Card: Tracks and displays approved leave request items instantly following manager reviews.
•	Cancelled Card: Details rejected applications stored permanently within the user history logs.
•	Pending Card: Manages ongoing review processes where users retain full edit/deletion control.
•	Supports persistent Light Mode and Dark Mode layouts.
•	Fully optimized across mobile devices, tablets, and wide desktop monitors.

Technologies Used
•	HTML5
•	CSS3
•	Bootstrap 5
•	JavaScript (ES6 - Pure Vanilla JS)
•	Bootstrap Icons
•	Local Storage

Workflow
1.User arrives at the LeaveMS root URL index layout.
2.User examines core feature matrix modules.
3-User toggles global theme switch inputs according to viewing preferences.
4.User selects "Register" to configure a new profile, or "Login" to access an established workspace.

2.Login Page
Overview
The Login Page handles authentication for the LeaveMS platform. It allows registered staff to securely access their accounts by cross-referencing Employee IDs and passwords against data profiles stored in the backend database.

Key Features
User Authentication
•	Authorizes entry via unique Employee ID string matches and custom password tokens.
•	Implements direct role verification rules to execute clean destination pathing.

Form Validation
•	Monitors real-time parameter validation for the Employee ID field.
•	Validates password presence strings before firing remote database queries.
•	Dynamically wipes active error validation labels upon user value modifications.

Role-Based Redirection
•	Automatically routes administrative accounts with Manager clearances to the customized top-navbar Manager Dashboard.
•	Automatically routes accounts with standard Employee credentials directly to the multi-counter Employee Dashboard workspace.

Session Management
•	Stores the active authentication state profile payload inside the client's sessionStorage and localStorage nodes.

User Notifications
•	Displays a entry feedback alert toast layout on success.
•	Deploys SweetAlert error boxes for credential mismatches or connection dropouts.

Technologies Used
•	HTML5
•	CSS3
•	Bootstrap 5
•	JavaScript (ES6 - Pure Vanilla JS, 100% jQuery-Free)
•	Bootstrap Icons
•	SweetAlert2
•	Session Storage & Local Storage

Workflow
1.User enters an Employee ID and associated Password account keys.
2.Form control objects scan for empty input exceptions before launching network calls.
3.Asynchronous fetch processes query the mock database array file.
4.Redirection timers route matching entities according to their account profile parameters (role: "Employee" vs. role: "Manager").

3.Registration Page

Overview
The Registration Page handles account creation, allowing new team members to sign up for the platform. It collects demographic, departmental, and password information, running strict front-end validation checks before saving new employee records.
Key Features
Employee Information Acquisition
Captures necessary organization profile elements including:
•	Unique Employee ID
•	Employee Full Name
•	Corporate Department Selection (IT, HR, Finance)
•	Explicit Date of Joining
•	Professional Staff Designation Text
•	Valid Corporate Email Address
•	Secure Password Token Matrices
Rigorous Client-Side Validation
•	Employee ID / Name Presence Check: Disallows empty or whitespace submissions.
•	Email Validation: Enforces strict compliance testing against regular expression 
•	Password Constraints: Requires a string length of at least 6 characters.
•	Identity Check: Enforces dual-input matching across password and confirm password text fields before enabling form submissions.

Advanced Data Protection & Restrictions
•	Future Date Block: Restricts input selectors programmatically to prevent users from accidentally picking future placeholder entry values for their joining dates.
•	Backend Duplication Screening: Runs pre-submission lookups that block duplicate Employee IDs or registered email addresses.
•	Default Role Assignment: Automatically locks new signups into a safe base authorization state (role: "Employee").

Technologies Used
•	HTML5
•	CSS3
•	Bootstrap 5
•	JavaScript (ES6 - Pure Vanilla JS)
•	Bootstrap Icons
•	SweetAlert2
•	JSON Server Backend API

Workflow
1.New employee populates the structural inputs within the registration profile layout.
2.Internal event listeners run field checks, throwing clear error strings beneath invalid fields.
3.System runs an optimization lookup to check for duplicate data inside the remote server file.
4.Upon successful validation, a POST network call updates the remote record index, and users are redirected to the Login page.

4.Manager Dashboard
Overview
The Manager Dashboard provides administrative control and department isolation within the LeaveMS architecture. It features a sidebar-free horizontal top layout that allows department managers to review active employee leaves, execute real-time approvals, and audit historical logs.

Key Features
Clean Top-Nav Workspace Realignment
•	Restructured navigation workflow replacing old vertical sidebar column grids with a full-width top layout.
•	repositions user welcome greetings to the left of the navbar and utility modules (theme toggler, logout triggers) to the right.

•	Strict profile partition rules ensure logged-in managers exclusively pull, audit, and modify records matching their exact corporate department tracker (IT, HR, or Finance).
Attention-Grabber Alert System
•	Active event checks dynamically flag the presence of unreviewed rows.
•	Injects a blinking CSS animation warning card onto the "Pending Review" count card to alert the manager to any pending applications.
SweetAlert2  
•	Replaces standard alert dialog prompts with sleek SweetAlert2 action cards for decision processing.

Leave History Engine with Pagination
•	A dedicated tracking module displaying processed historical requests only, completely omitting pending items.
•	Incorporates dropdown selection tracking to toggle views between overall, approved, or rejected items.
•	Features a client-side pagination algorithm that splits datasets into clean blocks limited to 5 records per page.

Technologies Used
•	HTML5
•	CSS3
•	Bootstrap 5
•	JavaScript (ES6 - Pure Vanilla JS)
•	Bootstrap Icons
•	SweetAlert2
•	REST API Server Integration
Workflow
1.Manager logs into the platform and views the dashboard.
2.System verifies department codes and loads corresponding pending leave requests.
3.Manager uses the SweetAlert2 popup window interface to approve or reject a request.
4.The system calculates stat balances, triggers green confirmation toasts, and syncs history logs.

5.Employee Dashboard
Overview
The Employee Dashboard provides team members with a centralized workspace to submit new leave requests, monitor active applications, and track past leave historical data records.

Key Features
Counter Tracking Matrix
Monitors individual metrics through 4 dedicated real-time card counters:
•	Total Leave Applications Submitted
•	Active Pending Requests
•	Approved Leaves
•	Rejected Leaves

Form Calculators & Reset Lifecycles
•	The Apply Leave modal automatically calculates request durations as the user modifies the calendar inputs.
•	Built-in reset hooks clear form fields, error tracking text, and ID metadata whenever the user exits or cancels the modal view.
Structural Board Separation
•	Current Leaves Table: Displays Pending requests only. Features functional action components enabling employees to Edit or Delete an application before a manager reviews it.
•	Integrated calendar date filters ("From Date" and "To Date") allow employees to scan requests within specific execution windows.
Account Overview Configuration
•	Features profile panel displaying core user details (Employee ID, designation, department, and registration email) pulled straight from active session parameters.

Technologies Used
•	HTML5
•	CSS3
•	Bootstrap 5
•	JavaScript (ES6)
•	Bootstrap Icons
•	SweetAlert2
•	Local & Session Storage Models

Workflow
1.Employee launches their workspace dashboard view.
2.Core counters and pending data rows are rendered using secure session values.
3.User opens the modal element to compile and submit a new leave request payload.
4.The application automatically tracks status modifications, updates table rows, and renders paginated lists smoothly.
