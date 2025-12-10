const { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent } = require("../../controllers/events/event.controller");


const router = require("express").Router();

router.post("/add-event", createEvent);
router.get("/events", getAllEvents);
router.get("/get-event/:id", getEventById);
router.put("/update-event/:id",updateEvent)
router.delete("/events/delete/:id",deleteEvent)


module.exports = router;
