const router = require('express').Router();
const {
  getNotification,
  markNotificationRead,
} = require('../../controllers/notification/notification');

router.get('/get-notifications', getNotification);

router.put('/notification/mark-as-read/:id', markNotificationRead)

module.exports = router;
