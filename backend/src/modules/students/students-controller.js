const asyncHandler = require("express-async-handler");
const {
  getAllStudents,
  addNewStudent,
  getStudentDetail,
  setStudentStatus,
  updateStudent,
  deleteStudent,
} = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
  const { name, className, section, roll } = req.query;
  const students = await getAllStudents({ name, className, section, roll });
  res.json({ students });
});

const handleAddStudent = asyncHandler(async (req, res) => {
  const result = await addNewStudent(req.body);
  res.json(result);
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  const result = await updateStudent({ ...req.body, id });
  res.json(result);
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const student = await getStudentDetail(id);
  res.json(student);
});

const handleStudentStatus = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { id: reviewerId } = req.user;
  const { status } = req.body;
  const result = await setStudentStatus({ userId, reviewerId, status });
  res.json(result);
});

const handleDeleteStudent = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await deleteStudent(id);
  res.json(result);
});

module.exports = {
  handleGetAllStudents,
  handleGetStudentDetail,
  handleAddStudent,
  handleStudentStatus,
  handleUpdateStudent,
  handleDeleteStudent,
};
