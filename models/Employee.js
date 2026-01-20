const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  age: Number,
  role: String,
  salary: Number,

  // Link employee to department
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true
  }
});

module.exports = mongoose.model("Employee", employeeSchema);
