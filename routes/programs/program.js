const express = require("express");
const router = express.Router();
const {
  createProgram,
  getPrograms,
  getProgram,
  updateProgram,
  deleteProgram,
  getActivePrograms,
  searchProgramsByLocation,
  getProgramByName,
  adminUpdateProgram,
  adminDeleteProgram,
  adminCreateProgram,
} = require("../../controllers/programs/program");

const {
  authenticate: authenticateUser,
} = require("../../middleware/authentication");

// Protected routes (require authentication)
router.post("/create-program", authenticateUser, createProgram);
router.get("/my-programs", authenticateUser, getPrograms);
router.get("/get-program/:id", authenticateUser, getProgram);
router.put("/update-program/:id", authenticateUser, updateProgram);
router.delete("/delete-program/:id", authenticateUser, deleteProgram);

//admin routes
router.put("/admin/update-program/:id", adminUpdateProgram);
router.delete("/admin/delete-program/:id", adminDeleteProgram);
router.post("/admin/create-program", adminCreateProgram);

// Public routes
router.get("/active-programs", getActivePrograms);
router.get("/get-program-by-name/:name", getProgramByName);
router.get("/search-programs", searchProgramsByLocation);

module.exports = router;
