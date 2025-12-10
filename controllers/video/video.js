const videoModel = require('../../models/video/video');
const fs = require('fs');
const path = require('path');
const { cloudinaryUpload } = require('../../utils/cloudinary');
const Program = require('../../models/program/Program');

module.exports.createVideo = async (req, res) => {
	let { title, description, featuredPlayer, isfeatured, isTrending, selectedUniversities, featuredPrograms } =
		req.body;
	let video = req.file;

	try {
		if (description.length == 0) {
			return res.status(400).json({
				error: 'Please write description',
			});
		} else if (title.length == 0) {
			return res.status(400).json({
				error: 'Please write title',
			});
		}
		// const videoDir = path.join(__dirname, '..', '..', 'videos');

		const videoDir = '/tmp/public/files/images';
		if (!fs.existsSync(videoDir)) {
			fs.mkdirSync(videoDir, { recursive: true });
		}

		let filename = `${Date.now()}-${video.originalname}`;
		let finalname = path.join(videoDir, filename);

		fs.writeFileSync(finalname, video.buffer);

		let videoUrl = await cloudinaryUpload(finalname);
		console.log('videoUrl', videoUrl);

		fs.unlinkSync(finalname);

		let videoget = await videoModel.create({
			title,
			description,
			featuredPlayer,
			selectedUniversities,
			isfeatured: isfeatured,
			isTrending: isTrending,
			video: videoUrl.url,
			featuredPrograms,
		});

		return res.status(200).json({
			videoget,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

module.exports.createVideoLink = async (req, res) => {
	let {
		title,
		description,
		featuredPlayer,
		isfeatured,
		selectedUniversities,
		link,
		type,
		isTrending,
		featuredPrograms,
	} = req.body;

	console.log('req,body', req.body);

	try {
		if (description.length == 0) {
			return res.status(400).json({
				error: 'Please write description',
			});
		} else if (title.length == 0) {
			return res.status(400).json({
				error: 'Please write title',
			});
		}

		let videoget = await videoModel.create({
			title,
			description,
			video: link,
			isfeatured: isfeatured,
			isTrending: isTrending,
			type: type,
			selectedUniversities,
			featuredPrograms,
		});

		return res.status(200).json({
			videoget,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};
module.exports.updateViews = async (req, res) => {
	let { id } = req.params;
	let { userid } = req.params;
	console.log(userid);
	console.log(id);
	try {
		let alreadyviewed = await videoModel.findOne({
			_id: id,
			viewedBy: userid,
		});
		if (alreadyviewed) {
			return res.json({
				message: 'Already viewed',
			});
		}

		let oldview = await videoModel.findOne({ _id: id });
		let newviews = parseInt(oldview.views) + 1;
		await videoModel.updateOne(
			{ _id: id },
			{ $set: { views: newviews }, $push: { viewedBy: userid } }
		);
		return res.status(200).json({
			message: 'views updated sucessfully',
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

module.exports.flagVideo = async (req, res) => {
	let { id } = req.params;
	try {
		let alreadyFlagged = await videoModel.findOne({
			_id: id,
			flaggedBy: { $all: [req.user._id] },
		});
		if (alreadyFlagged) {
			await videoModel.findByIdAndUpdate(id, {
				$pull: { flaggedBy: req.user._id },
			});
			return res.status(200).json({
				message: 'Unflagged sucessfully',
			});
		} else {
			await videoModel.findByIdAndUpdate(id, {
				$push: { flaggedBy: req.user._id },
			});
			return res.status(200).json({
				message: 'flagged sucessfully',
			});
		}
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

module.exports.getVideos = async (req, res) => {
	try {
		let videos = await videoModel.find({}).sort({ createdAt: -1 });
		return res.status(200).json({
			videos,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

module.exports.deleteVideo = async (req, res) => {
	let { id } = req.params;
	console.log(id);
	try {
		await videoModel.deleteOne({ _id: id });
		return res.status(200).json({
			message: 'Successfully deleted',
		});
	} catch (e) {
		console.log(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};
module.exports.editVideo = async (req, res) => {
	let { title, description, link, type, id, isfeatured, isTrending, selectedUniversities, featuredPrograms } =
		req.body;
	let videodata = {};
	let video = req.file;

	try {
		if (title && title.length > 0) videodata.title = title;
		if (description && description.length > 0)
			videodata.description = description;
		if (isfeatured && isfeatured.length > 0)
			videodata.isfeatured = isfeatured;
		if (isTrending && isTrending.length > 0)
			videodata.isTrending = isTrending;
		if (type) videodata.type = type;
		if (link) videodata.video = link;
		if (selectedUniversities) videodata.selectedUniversities = selectedUniversities;
		if (featuredPrograms) videodata.featuredPrograms = featuredPrograms;
		if (video) {
			const videoDir = '/tmp/public/files/images';
			if (!fs.existsSync(videoDir)) {
				fs.mkdirSync(videoDir, { recursive: true });
			}

			let filename = `${Date.now()}-${video.originalname}`;
			let finalname = path.join(videoDir, filename);

			fs.writeFileSync(finalname, video.buffer);

			let videoUrl = await cloudinaryUpload(finalname);

			fs.unlinkSync(finalname);

			if (videoUrl && videoUrl.url) {
				videodata.video = videoUrl.url;
			}
		}

		let videoget = await videoModel.updateOne(
			{ _id: id },
			{ $set: videodata }
		);

		return res.status(200).json({
			videodata,
		});
	} catch (e) {
		console.error(e.message);
		return res.status(500).json({
			error: 'Server error, please try again',
		});
	}
};

// pin video
module.exports.pinVideo = async (req, res, next) => {
	try {
		const video_id = req.body.video_id;
		const isfeatured = req.body.isfeatured;
		if (!video_id) {
			return res.send({
				status: 0,
				message: 'Video id is required.',
			});
		}
		const findVideo = await videoModel.findOne({ _id: video_id });

		if (!findVideo) {
			return res.send({ status: 0, message: 'Video not found.' });
		} else {
			findVideo.isfeatured = isfeatured;
			await findVideo.save();
			const action = isfeatured ? 'pinned' : 'unpinned';
			return res.send({
				status: 1,
				message: `Video ${action} successfully`,
			});
		}
	} catch (error) {
		console.log('error', error);
		return res
			.status(500)
			.json({ error: 'Server error, please try again' });
	}
};

module.exports.getPrograms = async (req, res) => {
	try {
    let programs = await Program.find({});
    return res.status(200).json({
      programs,
    });
  } catch (e) {
    console.log("e", e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};
