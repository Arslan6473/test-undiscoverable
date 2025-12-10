const mongoose = require('mongoose');

const newsFeedSchema = new mongoose.Schema(
	{
		image_of_author: {
			type: String,
			required: false, // Optional, adjust if needed
			trim: true,
		},
		name_of_author: {
			type: String,
			required: false,
			trim: true,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'admin',
			required: true,
		},
		title_of_author: {
			type: String,
			required: false,
			trim: true,
		},
		twitter_username: {
			type: String,
			required: false,
			trim: true,
		},
		metaTitle: {
			type: String,
			required: false,
			trim: true,
		},
		metaDescription: {
			type: String,
			required: false,
			trim: true,
		},
		slug: {
			type: String,
			required: false,
			trim: true,
			unique: true,
		},
		date: {
			type: Date,
			default: Date.now,
		},
		title: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		featuredPlayers: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'auth', 
			},
		],
		selectedUniversities: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'university',
			},
		],
		featuredPrograms: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'program',
			},
		],
		banner: {
			type: String,
			required: true,
			trim: true,
		},
		type: {
			type: String,
			enum: ['Top news', 'Highlights', 'Interviews'],
			default: 'Top news',
		},
	},
	{ timestamps: true }
);

newsFeedSchema.index({ type: 1, createdAt: -1 });

const NewsFeed = mongoose.model('NewsFeed', newsFeedSchema);

module.exports = NewsFeed;
