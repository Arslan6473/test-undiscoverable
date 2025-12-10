const mongoose = require("mongoose");

const eventSchema = mongoose.Schema(
  {
    eventName: { type: String, required: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    time: { type: String, required: true },
    eventCoordinatorName: { type: String, required: true },
    eventCoordinatorEmail: { type: String, required: true },
    eventCoordinatorPhone:{ type: String, required: true },
    cost: { type: String, required: true },
    image: { type: String },
    imagePublicId: { type: String },
    ages: { type: String, required: true },
    website: { type: String, required: true },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);
module.exports = Event;
