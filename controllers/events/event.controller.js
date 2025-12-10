const Event = require("../../models/events/event");

const createEvent = async (req, res) => {
  try {
    // const { location } = req.body;
    console.log(req.body)

    // const geoRes = await axios.get(
    //   "https://maps.googleapis.com/maps/api/geocode/json",
    //   {
    //     params: {
    //       address: location,
    //       key: process.env.GOOGLE_MAPS_API_KEY,
    //     },
    //   }
    // );

    // const geoData = geoRes.data;
    // if (!geoData.results || geoData.results.length === 0) {
    //   return res.status(400).json({ error: "Invalid location/address." });
    // }

    // const { lat, lng } = geoData.results[0].geometry.location;

    // Create event with coordinates
    const event = new Event({
      ...req.body,
      // coordinates: { lat, lng },
    });

    await event.save();
    res.status(201).json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create event" });
  }
};

const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete event by ID
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createEvent,
  deleteEvent,
  updateEvent,
  getEventById,
  getAllEvents,
};
