const PlayerModel = require('../../models/player/player');
const authmodel = require('../../models/auth/auth');
let newsFeedModel = require('../../models/news feed/newsFeed');
const University = require('../../models/university/university');
const videoModel = require('../../models/video/video');
const Program = require('../../models/program/Program');
const { cloudinaryUpload } = require('../../utils/cloudinary');
const cloudinary2 = require('../../utils/Cloudinary2');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

module.exports.createNewsFeed = async (req, res) => {
	try {
		let {
			title,
			slug,
			description,
			featuredPlayers,
			selectedUniversities,
			featuredPrograms,
			type,
			twitter_username,
			name_of_author,
			title_of_author,
			metaTitle,
			metaDescription,
			createdBy,
		} = req.body;

		console.log('Received slug:', slug);

		const existingSlug = await newsFeedModel.findOne({ slug });
		if (existingSlug) {
			return res.status(400).json({
				error: 'Slug already exists',
			});
		}

		// Access the uploaded files
		const allFiles = req.files;
		const banner = allFiles.find(
			(file) => file.fieldname === 'banner'
		);
		const image_of_author = allFiles.find(
			(file) => file.fieldname === 'image_of_author'
		);

		featuredPlayers = featuredPlayers
			? featuredPlayers.split(',').map((id) => id.trim())
			: [];

		selectedUniversities = selectedUniversities
			? selectedUniversities.split(',').map((id) => id.trim())
			: [];

		// Create directory if not exists
		const bannerDir = '/tmp/public/files/images';
		if (!fs.existsSync(bannerDir)) {
			fs.mkdirSync(bannerDir, { recursive: true });
		}

		// Function to save image to Cloudinary
		const saveImage = async (file) => {
			let filename = `${Date.now()}-${file.originalname}`;
			let finalname = path.join(bannerDir, filename);

			fs.writeFileSync(finalname, file.buffer);
			let imageUrl = await cloudinaryUpload(finalname);
			fs.unlinkSync(finalname);

			return imageUrl.url;
		};

		// Upload banner and author image
		let bannerUrl = banner ? await saveImage(banner) : null;
		let authorImageUrl = image_of_author
			? await saveImage(image_of_author)
			: null;

		// console.log(description, "Received description");

		const requestBody = JSON.parse(description); // Parse description array
		let finalHTML = requestBody[0]?.content || '';

		// console.log(finalHTML, "fdsdfsfsd");
		// Create the news feed entry
		console.log('creating newsFeed with slugaaaa', slug);
		await newsFeedModel.create({
			title,
			slug,
			description: finalHTML,
			featuredPlayers,
			selectedUniversities,
			featuredPrograms,
			banner: bannerUrl,
			image_of_author: authorImageUrl,
			name_of_author,
			twitter_username,
			type,
			title_of_author,
			metaTitle,
			metaDescription,
			createdBy,
		});

		console.log('newsFeed created with slug', slug);

		return res.status(200).json({
			data: slug,
			message: 'News feed successfully created',
		});
	} catch (e) {
		console.error(e);
		return res.status(400).json({
			error: 'Server error, please retry',
		});
	}
};

module.exports.checkSlugAvailability = async (req, res) => {
	try {
		const { slug } = req.params;
		console.log(`Checking slug availability for: ${slug}`);
		const existingSlug = await newsFeedModel.findOne({ slug });
		console.log(`Existing slug found: ${!!existingSlug}`);

		return res.status(200).json({
			available: !existingSlug,
		});
	} catch (e) {
		console.error('Error in checkSlugAvailability:', e);
		return res.status(400).json({
			error: 'Server error, please retry',
		});
	}
};

module.exports.uploadSingleImageToCloudinary = async (req, res) => {
	const image = req.files['image'] || [];
	// console.log(image[0], "allalalalala");

	try {
		if (!image) {
			return res.status(400).json({ error: 'No image provided' });
		}

		const imagesPath = '/tmp/public/files/images';

		// Ensure the directory exists
		if (!fs.existsSync(imagesPath)) {
			fs.mkdirSync(imagesPath, { recursive: true });
		}

		// Save the image temporarily
		const filePath = path.join(imagesPath, image[0].originalname);
		fs.writeFileSync(filePath, image[0].buffer);

		// Upload to Cloudinary
		const uploadResult = await cloudinaryUpload(filePath);
		// const imageUrl = uploadResult.url;

		// Clean up the temporary file
		fs.unlinkSync(filePath);
		// console.log(uploadResult, "resultttttttss");

		// Return Cloudinary URL
		res.json({
			url: uploadResult.url,
			public_id: uploadResult.public_id,
		});
	} catch (error) {
		console.error('Error uploading image:', error);
		res.status(500).json({ error: 'Failed to upload image' });
	}
};

module.exports.deletesingleImagefromCloudinary = async (req, res) => {
	try {
		const { public_id } = req.body;

		if (!public_id)
			return res.status(400).json({ error: 'Missing public_id' });

		await cloudinary2.uploader.destroy(public_id);
		res.json({ success: true, message: 'Image deleted' });
	} catch (err) {
		console.error('Error deleting image:', err);
		res.status(500).json({ error: 'Failed to delete image' });
	}
};

module.exports.getNewsFeed = async (req, res) => {
	try {
		const [topNews, highlights, interviews] = await Promise.all([
			newsFeedModel
				.find({ type: 'Top news' })
				.sort({ createdAt: -1 }),
			newsFeedModel
				.find({ type: 'Highlights' })
				.sort({ createdAt: -1 }),
			newsFeedModel
				.find({ type: 'Interviews' })
				.sort({ createdAt: -1 }),
		]);
		return res.status(200).json({ topNews, highlights, interviews });
	} catch (e) {
		console.log(e.message);
		return res
			.status(400)
			.json({ error: 'Server error, please retry' });
	}
};

module.exports.getAllNewsFeed = async (req, res) => {
	try {
		const type = req.query.type;
		let news = await newsFeedModel
			.find({
				...(type && { type }),
			})
			.sort({ createdAt: -1 });
		return res.status(200).json({
			data: news,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(400).json({
			error: 'Server error please retry',
		});
	}
};

module.exports.getSingleNewsFeedBySlug = async (req, res) => {
	try {
		let { slug } = req.params;
		console.log('Looking for news with slug:', slug);

		let newsFeed = await newsFeedModel
			.findOne({ slug })
			.populate('featuredPlayers');

		console.log('Found news feed:', newsFeed ? 'Yes' : 'No');

		if (!newsFeed) {
			console.log('News feed not found for slug:', slug);
			return res.status(404).json({ error: 'News feed not found' });
		}

		const playerModel = require('../../models/player/player');
		let players = [];

		for (let i = 0; i < newsFeed.featuredPlayers.length; i++) {
			const id = newsFeed.featuredPlayers[i]._id;
			let player = await playerModel.findOne({
				auth: id,
			});
			players.push(player);
		}
		let universities = [];
		for (let i = 0; i < newsFeed.selectedUniversities.length; i++) {
			const id = newsFeed.selectedUniversities[i]._id;
			let university = await University.findOne({
				_id: id,	
			});
			universities.push(university);
		}
		let programs = [];
		for (let i = 0; i < newsFeed.featuredPrograms.length; i++) {
			const id = newsFeed.featuredPrograms[i]._id;
			let program = await Program.findOne({
				_id: id,
			});
		}
		const newsFeedObj = newsFeed.toObject();
		newsFeedObj.players = players;
		newsFeedObj.universities = universities;

		let featuredVideosData = await videoModel
			.find({ isfeatured: true })
			.sort({ createdAt: -1 });

		return res.status(200).json({
			newsFeed: newsFeedObj,
			featuredVideosData,
		});
	} catch (e) {
		console.error('Error in getSingleNewsFeedBySlug:', e);
		return res.status(400).json({
			error: 'Server error please retry',
		});
	}
};

module.exports.getSingleNewsFeed = async (req, res) => {
	try {
		let { id } = req.params;

		const playerModel = require('../../models/player/player');
		const University = require('../../models/university/university');

		let newsFeed = await newsFeedModel
			.findOne({ _id: id })
			.populate('featuredPlayers');
		let players = [];
		for (let i = 0; i < newsFeed.featuredPlayers.length; i++) {
			const id = newsFeed.featuredPlayers[i]?._id;
			let player = await playerModel.findOne({
				auth: id,
			});
			players.push(player);
		}
		let universities = [];
		for (let i = 0; i < newsFeed.selectedUniversities.length; i++) {
			const id = newsFeed.selectedUniversities[i]._id;
			let university = await University.findOne({
				_id: id,	
			});
			universities.push(university);
		}
		let programs = [];
		for (let i = 0; i < newsFeed.featuredPrograms.length; i++) {
			const id = newsFeed.featuredPrograms[i]._id;
			let program = await Program.findOne({
				_id: id,
			});
		}

		// console.log("before making object", newsFeed);
		newsFeed = newsFeed.toObject();
		newsFeed = {
			...newsFeed,
			players,
			universities,
			programs,
		};
		// console.log("after making object", newsFeed);
		// console.log(newsFeed, "NEWSS>>>");

		let featuredVideosData = await videoModel
			.find({ isfeatured: true })
			.sort({ createdAt: -1 });

		return res.status(200).json({
			newsFeed,
			featuredVideosData,
		});
	} catch (e) {
		console.log(e.message);
		return res.status(400).json({
			error: 'Server error please retry',
		});
	}
};

module.exports.deleteNewsFeed = async (req, res) => {
	let { id } = req.params;
	try {
		await newsFeedModel.deleteOne({ _id: id });
		return res.status(200).json({
			message: 'News feed deleted',
		});
	} catch (e) {
		console.log(e.message);
		return res.status(400).json({
			error: 'Server error please retry',
		});
	}
};

// module.exports.editNewsFeed = async (req, res) => {
//   let { id, title, description, featuredPlayers, type, instaUrl, twitterUrl, twitter_username, name_of_author, title_of_author } = req.body;

//   // Access the uploaded files
//   // Access the uploaded files
//   const allFiles = req.files;
//   const banner = allFiles.find(file => file.fieldname === 'banner');
//   const image_of_author = allFiles.find(file => file.fieldname === 'image_of_author');

//   try {
//     // Prepare data to update
//     let updateData = {};
//     if (title) updateData.title = title;
//     if (name_of_author) updateData.name_of_author = name_of_author;
//     if (twitter_username) updateData.twitter_username = twitter_username;
//     if (title_of_author) updateData.title_of_author = title_of_author;
//     if (instaUrl) updateData.instaUrl = instaUrl;
//     if (twitterUrl) updateData.twitterUrl = twitterUrl;
//     if (type) updateData.type = type;

//     if (featuredPlayers && featuredPlayers.length > 0) {
//       featuredPlayers = featuredPlayers.split(',').map((id) => id.trim());
//       updateData.featuredPlayers = featuredPlayers;
//     }

//     const saveImage = async (file) => {
//       const bannerDir = '/tmp/public/files/images';
//       if (!fs.existsSync(bannerDir)) {
//         fs.mkdirSync(bannerDir, { recursive: true });
//       }

//       let filename = `${Date.now()}-${file.originalname}`;
//       let finalname = path.join(bannerDir, filename);

//       fs.writeFileSync(finalname, file.buffer);

//       let imageUrl = await cloudinaryUpload(finalname);

//       fs.unlinkSync(finalname);

//       return imageUrl.url;
//     };

//     if (banner) {
//       let bannerUrl = await saveImage(banner[0]);
//       if (bannerUrl) updateData.banner = bannerUrl;
//     }

//     if (image_of_author) {
//       let authorImageUrl = await saveImage(image_of_author[0]);
//       if (authorImageUrl) updateData.image_of_author = authorImageUrl;
//     }

//     console.log(description, 'Received description');

//     const requestBody = JSON.parse(description); // Parse description array
//     let finalHTML = "";

//     const descriptionImages = allFiles.filter(file => file.fieldname.startsWith('description_images'));

//     // Process each paragraph
//     for (let i = 0; i < requestBody.length; i++) {
//       let item = requestBody[i];
//       let uploadedImageHTML = "";

//       if (item.images && item.images.length > 0) {
//         for (let j = 0; j < item.images.length; j++) {
//           let imageIndex = `description_images_${i}_${j}`; // Match image using index pattern
//           let imageFile = descriptionImages.find(file => file.fieldname === imageIndex);

//           if (typeof item.images[j] === "string") {
//             // If item.images[j] is a string (URL), keep it as is
//             uploadedImageHTML += `<br><img src="${item.images[j]}" alt="Image">`;
//           } else if (imageFile) {
//             // If it's an uploaded file, process it
//             let imageUrl = await saveImage(imageFile);
//             uploadedImageHTML += `<br><img src="${imageUrl}" alt="Image">`;
//           }
//         }
//       }

//       // Wrap text & image in a paragraph
//       finalHTML += `<p>${item.text}${uploadedImageHTML}</p>\n`;
//     }

//     console.log(finalHTML, 'final HTML combined')

//     if (description) updateData.description = finalHTML;

//     // Update the news feed entry
//     let updatedNewsFeed = await newsFeedModel.findByIdAndUpdate(id, updateData, {
//       new: true,
//     });

//     if (!updatedNewsFeed) {
//       return res.status(404).json({ error: 'News feed not found' });
//     }

//     return res.status(200).json({
//       message: 'News feed successfully updated',
//       newsFeed: updatedNewsFeed,
//     });
//   } catch (e) {
//     console.log("error", e);
//     return res.status(500).json({
//       error: 'Server error, please try again',
//     });
//   }
// };

module.exports.editNewsFeed = async (req, res) => {
	let {
		id,
		title,
		slug,
		description,
		featuredPlayers,
		selectedUniversities,
		featuredPrograms,
		type,
		instaUrl,
		twitterUrl,
		twitter_username,
		name_of_author,
		title_of_author,
		metaTitle,
		metaDescription,
	} = req.body;

	// Access uploaded files
	const allFiles = req.files;
	const banner = allFiles.find((file) => file.fieldname === 'banner');
	const image_of_author = allFiles.find(
		(file) => file.fieldname === 'image_of_author'
	);

	try {
		// Prepare update data
		let updateData = {};
		if (title) updateData.title = title;
		if (slug) updateData.slug = slug;
		if (name_of_author) updateData.name_of_author = name_of_author;
		if (twitter_username)
			updateData.twitter_username = twitter_username;
		if (title_of_author) updateData.title_of_author = title_of_author;
		if (instaUrl) updateData.instaUrl = instaUrl;
		if (twitterUrl) updateData.twitterUrl = twitterUrl;
		if (type) updateData.type = type;
		if (metaTitle) updateData.metaTitle = metaTitle;
		if (metaDescription) updateData.metaDescription = metaDescription;

		if (featuredPlayers && featuredPlayers.length > 0) {
			featuredPlayers = featuredPlayers
				.split(',')
				.map((id) => id.trim());
			updateData.featuredPlayers = featuredPlayers;
		}
		if (selectedUniversities && selectedUniversities.length > 0) {
			selectedUniversities = selectedUniversities
				.split(',')
				.map((id) => id.trim());
			updateData.selectedUniversities = selectedUniversities;
		}
		if (featuredPrograms && featuredPrograms.length > 0) {
			featuredPrograms = featuredPrograms
				.split(',')
				.map((id) => id.trim());
			updateData.featuredPrograms = featuredPrograms;
		}
		// Function to upload images to Cloudinary
		const saveImage = async (file) => {
			const bannerDir = '/tmp/public/files/images';
			if (!fs.existsSync(bannerDir)) {
				fs.mkdirSync(bannerDir, { recursive: true });
			}

			let filename = `${Date.now()}-${file.originalname}`;
			let finalname = path.join(bannerDir, filename);

			fs.writeFileSync(finalname, file.buffer);
			let imageUrl = await cloudinaryUpload(finalname);
			fs.unlinkSync(finalname);

			return imageUrl.url;
		};

		// Upload banner if provided
		if (banner) {
			let bannerUrl = await saveImage(banner);
			if (bannerUrl) updateData.banner = bannerUrl;
		}

		// Upload author image if provided
		if (image_of_author) {
			let authorImageUrl = await saveImage(image_of_author);
			if (authorImageUrl) updateData.image_of_author = authorImageUrl;
		}
		console.log(typeof description, 'type description');
		console.log(description, 'Received description');

		// Process the new description format
		// const requestBody = JSON.parse(description);
		// console.log("check1", requestBody);
		// let finalHTML = "";
		// console.log("check2", finalHTML);
		// for (let i = 0; i < requestBody.length; i++) {
		//   let item = requestBody[i];
		//   let uploadedImageHTML = "";

		//   // Append images using their URLs
		//   if (item.images && item.images.length > 0) {
		//     for (let j = 0; j < item.images.length; j++) {
		//       let imageUrl = item.images[j].url; // Directly use Cloudinary URL
		//       uploadedImageHTML += `<br><img src="${imageUrl}" alt="Image">`;
		//     }
		//   }

		//   // Preserve text and format it with images
		//   finalHTML += `<p>${item.text}${uploadedImageHTML}</p>\n`;
		// }

		if (description) {
			try {
				const requestBody = JSON.parse(description);
				console.log('parsed description', requestBody);

				if (Array.isArray(requestBody) && requestBody.length > 0) {
					if (requestBody[0].content) {
						updateData.description = requestBody[0].content;
						console.log(
							'updated description',
							updateData.description
						);
					} else {
						let finalHTML = '';
						for (let i = 0; i < requestBody.length; i++) {
							let item = requestBody[i];
							let uploadedImageHTML = '';
							if (item.images && item.images.length > 0) {
								for (let j = 0; j < item.images.length; j++) {
									if (item.images[j] && item.images[j].url) {
										let imageUrl = item.images[j].url;
										uploadedImageHTML += `<br><img src="${imageUrl}" alt="Image">`;
									}
								}
							}
							const itemText = item.text || item.content || '';
							finalHTML += `<p>${itemText}${uploadedImageHTML}</p>\n`;
						}
						updateData.description = finalHTML;
						console.log('processed HTML: ', updateData.description);
					}
				} else {
					updateData.description = description;
					console.log('Using orignal description');
				}
			} catch (parseError) {
				console.log('Error parsing description', parseError);
				updateData.description = description;
				console.log(
					'Using orignal description due to parse error',
					updateData.description
				);
			}
		}

		// Update the news feed entry in the database
		let updatedNewsFeed = await newsFeedModel.findByIdAndUpdate(
			id,
			updateData,
			{
				new: true,
			}
		);

		if (!updatedNewsFeed) {
			return res.status(404).json({ error: 'News feed not found' });
		}

		return res.status(200).json({
			message: 'News feed successfully updated',
			newsFeed: updatedNewsFeed,
		});
	} catch (e) {
		console.error('Error in editNewsFeed:', e);
		console.error('Error stack:', e.stack);
		console.error('Request body:', req.body);
		return res.status(500).json({
			error: 'Server error, please try again',
			details: e.message,
		});
	}
};

module.exports.getPlayers = async (req, res) => {
	try {
		const playerModel = require('../../models/player/player');
		const profileModel = require('../../models/profile/profile');
		// Fetch all players and populate the auth and institute fields
		let players = await playerModel
			.find({})
			.sort({ createdAt: -1 })
			.populate('auth')
			.populate('institute');
		// Fetch all profiles and map them by player ID
		let profiles = await profileModel.find({}).populate('coach');
		let profilesMap = profiles.reduce((map, profile) => {
			map[profile.player.toString()] = profile;
			return map;
		}, {});

		// Add the profile information to each player
		let playersWithProfiles = players.map((player) => {
			let playerObj = player.toObject(); // Convert Mongoose document to plain JavaScript object
			playerObj.profile = profilesMap[player._id.toString()] || null;
			return playerObj;
		});

		// Extract only the auth field from each player object
		let authData = playersWithProfiles.map((player) => player.auth);

		return res.status(200).json({
			players: authData, // Only return auth data
		});

		// return res.status(200).json({
		//   players: playersWithProfiles,
		// });
	} catch (e) {
		console.log('e', e);
		return res.status(500).json({
			error: 'Server error. Please retry.',
		});
	}
};

module.exports.getPrograms = async (req, res) => {
	try {
		let programs = await Program.find({});
		return res.status(200).json({
			programs,
		});
	} catch (e) {
		console.log('e', e);
		return res.status(500).json({
			error: 'Server error. Please retry.',
		});
	}
};

