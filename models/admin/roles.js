const mongoose = require('mongoose');

const roleSchema = mongoose.Schema({
	roleName: { type: String, required: true, unique: true },
	tabsAssigned: [{ type: String }],
	access: {
		view: { type: Boolean, default: false },
		edit: { type: Boolean, default: false },
		delete: { type: Boolean, default: false },
	},
	allSystemAccess: { type: Boolean, default: false },
});

const Role = mongoose.model('Role', roleSchema);
module.exports = Role;
