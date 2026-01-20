const express = require("express");
const app = express();
const PORT = 3000;
const mongoose = require("mongoose");
const Department = require("./models/Department");
const Employee = require("./models/Employee");


app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://localhost:27017/praveen")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));


// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (email === "admin@gmail.com" && password === "admin123") {
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
});

// Get departments
app.get("/departments", async (req, res) => {
  try {
    const departments = await Department.find();

    const result = await Promise.all(
      departments.map(async dept => {
        const count = await Employee.countDocuments({
          departmentId: dept._id
        });

        return {
          _id: dept._id,
          name: dept.name,
          employeeCount: count
        };
      })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch departments" });
  }
});

app.get("/employees/:deptId", async (req, res) => {
  try {
    const employees = await Employee.find({
      departmentId: req.params.deptId
    });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});
app.get("/employee/:id", async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  res.json(emp);
});




// Add employee
app.post("/add-employee", async (req, res) => {
  try {
    const { name, age, role, salary, departmentId } = req.body;

    const employee = new Employee({
      name,
      age,
      role,
      salary,
      departmentId
    });

    await employee.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.get("/seed-employees", async (req, res) => {
  try {
    await Employee.deleteMany();

    const departments = await Department.find();

    const employeesData = [];

    departments.forEach(dept => {
      for (let i = 1; i <= 4; i++) {
        employeesData.push({
          name: `${dept.name} Employee ${i}`,
          age: 22 + i,
          role: dept.name === "HR"
            ? "HR Executive"
            : dept.name === "Developers"
            ? "Software Engineer"
            : dept.name === "Testers"
            ? "QA Engineer"
            : "Sales Executive",
          salary: 30000 + i * 5000,
          departmentId: dept._id
        });
      }
    });

    await Employee.insertMany(employeesData);

    res.send("Employees created successfully");
  } catch (err) {
    res.status(500).send("Error seeding employees");
  }
});
app.get("/seed-departments", async (req, res) => {
  try {
    await Department.deleteMany(); // clear old data

    await Department.insertMany([
      { name: "HR" },
      { name: "Developers" },
      { name: "Testers" },
      { name: "Sales" }
    ]);

    res.send("Departments created");
  } catch (err) {
    res.status(500).send("Error creating departments");
  }
});


app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
