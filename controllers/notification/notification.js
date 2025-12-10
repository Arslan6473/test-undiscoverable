const Notification = require('../../models/notifications/notifications');

module.exports.getNotification = async (req, res) => {
	try {
		const notifications = await Notification.find({}).sort({
			createdAt: -1,
		});

		return res.status(200).json({
			notifications,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

module.exports.markNotificationRead = async (req, res) => {
	try {
		const { id } = req.params;
		await Notification.updateOne(
			{ _id: id },
			{ $set: { read: true } }
		);
		return res
			.status(200)
			.json({ message: 'Notification marked as read' });
	} catch (e) {
		console.log(e.message);
		return res
			.status(500)
			.json({ error: 'Server error, please try again' });
	}
};
