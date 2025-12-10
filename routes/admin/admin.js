const router = require('express').Router();
const {
	dashboard,
	createRole,
	getAllRoles,
	getRoleById,
	updateRole,
	deleteRole,
	createAdmin,
	getAllAdmins,
	getAdminById,
	updateAdmin,
	deleteAdmin,
} = require('../../controllers/admin/admin');

router.get('/dashboard', dashboard);

//Role related routes
router.post('/roles/create', createRole);

// Get all roles
router.get('/roles/getAll', getAllRoles);

// Get a single role by ID
router.get('/roles/:id', getRoleById);

// Update a role by ID
router.put('/roles/:id', updateRole);

// Delete a role by ID
router.delete('/roles/:id', deleteRole);

router.post('/admins', createAdmin);
router.get('/admins', getAllAdmins);
router.get('/admins/:id', getAdminById);
router.put('/admins/:id', updateAdmin);
router.delete('/admins/:id', deleteAdmin);

module.exports = router;
