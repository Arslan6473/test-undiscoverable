const mongoose = require('mongoose');

const chatSchema = mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			required: false,
			ref: 'auth',
		},
		guestSession: {
			type: String,
			required: false,
		},
		guestName: {
			type: String,
			required: false,
		},
		guestEmail: {
			type: String,
			required: false,
		},
		guestCountry: {
			type: String,
			required: false,
		},
		guestPhone: {
			type: String,
			required: false,
		},
		messages: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'Message',
			},
		],
		userUnreadCount: {
			type: Number,
			default: 0,
		},
		adminUnreadCount: {
			type: Number,
			default: 0,
		},
		adminReadStatus: [
			{
				adminId: {
					type: mongoose.Schema.Types.ObjectId,
					ref: 'admin',
				},
				hasRead: { type: Boolean, default: false },
			},
		],
		closed: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	}
);

const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;
