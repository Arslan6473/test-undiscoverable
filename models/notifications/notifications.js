const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema({
	title: {
		type: String,
		required: true,
	},
	description: {
		type: String,
		required: true,
	},
	createdAt: {
		type: Date,
		default: Date.now,
	},
	type: {
		type: String,
		enum: ['chat','user'],
		default: 'chat',
	},
	read: {
		type: Boolean,
		default: false,
	},
});

const Notification = mongoose.model(
	'Notification',
	notificationSchema
);
module.exports = Notification;
