/* ================= LOGIN ================= */

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter both email and password");
    return;
  }

  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // Store login session
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("adminEmail", email);
      window.location.href = "dashboard.html";
    } else {
      alert("Invalid admin credentials");
    }
  })
  .catch(error => {
    console.error("Login error:", error);
    alert("Login failed. Please try again.");
  });
}

/* ================= LOGOUT ================= */

function logout() {
  // Clear all stored data
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("adminEmail");
  localStorage.removeItem("deptId");
  localStorage.removeItem("deptName");
  localStorage.removeItem("empId");
  
  // Redirect to login page
  window.location.href = "index.html";
}

/* ================= SESSION CHECK ================= */

function checkSession() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  
  if (!isLoggedIn || isLoggedIn !== "true") {
    window.location.href = "index.html";
  }
}

/* ================= DASHBOARD ================= */

function loadDepartments() {
  fetch("/departments")
    .then(res => res.json())
    .then(depts => {
      const container = document.getElementById("departments");
      container.innerHTML = "";

      document.getElementById("totalDepartments").innerText = depts.length;

      let totalEmp = 0;

      depts.forEach(d => {
        totalEmp += d.employeeCount;

        const row = document.createElement("div");
        row.className = "table-row";
        row.innerHTML = `
          <span>${d.name}</span>
          <span>${d.employeeCount}</span>
          <span class="view-link">View Details</span>
        `;

        row.onclick = () => {
          localStorage.setItem("deptId", d._id);
          localStorage.setItem("deptName", d.name);
          window.location.href = "department.html";
        };

        container.appendChild(row);
      });

      document.getElementById("totalEmployees").innerText = totalEmp;
    })
    .catch(error => {
      console.error("Error loading departments:", error);
      alert("Failed to load departments");
    });
}

/* ================= DEPARTMENT ================= */

function loadEmployees() {
  const deptId = localStorage.getItem("deptId");

  if (!deptId) {
    alert("No department selected");
    window.location.href = "dashboard.html";
    return;
  }

  fetch(`/employees/${deptId}`)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("employees");
      container.innerHTML = "";

      if (data.length === 0) {
        container.innerHTML = `
          <div style="padding: 40px; text-align: center; color: #666;">
            No employees found. Click "Add Employee" to add one.
          </div>
        `;
        return;
      }

      data.forEach(e => {
        const row = document.createElement("div");
        row.className = "employee-row";
        row.innerHTML = `
          <span>${e.name}</span>
          <span>${e.role}</span>
          <span>₹${e.salary.toLocaleString()}</span>
        `;
        row.onclick = () => {
          localStorage.setItem("empId", e._id);
          window.location.href = "employee.html";
        };
        container.appendChild(row);
      });
    })
    .catch(error => {
      console.error("Error loading employees:", error);
      alert("Failed to load employees");
    });
}

/* ================= EMPLOYEE DETAIL ================= */

function loadEmployeeDetail() {
  const empId = localStorage.getItem("empId");

  if (!empId) {
    alert("No employee selected");
    window.location.href = "department.html";
    return;
  }

  fetch(`/employee/${empId}`)
    .then(res => res.json())
    .then(emp => {
      document.getElementById("detail").innerHTML = `
        <h2>${emp.name}</h2>

        <div class="emp-row">
          <span>Age</span>
          <span>${emp.age}</span>
        </div>

        <div class="emp-row">
          <span>Role</span>
          <span>${emp.role}</span>
        </div>

        <div class="emp-row">
          <span>Salary</span>
          <span>₹${emp.salary.toLocaleString()}</span>
        </div>

        <div class="emp-row">
          <span>Department</span>
          <span>${localStorage.getItem("deptName")}</span>
        </div>
      `;
    })
    .catch(error => {
      console.error("Error loading employee:", error);
      document.getElementById("detail").innerHTML =
        "<p style='text-align: center; color: #666;'>Failed to load employee details</p>";
    });
}

/* ================= ADD EMPLOYEE ================= */

function addEmployee() {
  const name = document.getElementById("name").value;
  const age = document.getElementById("age").value;
  const role = document.getElementById("role").value;
  const salary = document.getElementById("salary").value;
  const departmentId = localStorage.getItem("deptId");

  if (!name || !age || !role || !salary) {
    alert("Please fill all fields");
    return;
  }

  if (age < 18 || age > 100) {
    alert("Please enter a valid age (18-100)");
    return;
  }

  if (salary < 0) {
    alert("Please enter a valid salary");
    return;
  }

  fetch("/add-employee", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      age: parseInt(age),
      role,
      salary: parseFloat(salary),
      departmentId
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert("Employee added successfully");
      window.location.href = "department.html";
    } else {
      alert("Failed to add employee");
    }
  })
  .catch(error => {
    console.error("Error adding employee:", error);
    alert("Failed to add employee");
  });
}

/* ================= NAVIGATION ================= */

function goBack() {
  window.history.back();
}