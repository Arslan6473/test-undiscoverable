const router = require('express').Router();
const { authenticate } = require('../../middleware/authentication');
const {
  createSession,
  webhooks,
  createSubscription,
  cancelSubscription,
  all_subscription_user,
  findSubscription,
  extendSubscription
} = require('../../controllers/subscriptions/subscriptions');

router.post('/create-session', authenticate, createSession);
router.post('/webhooks', webhooks);
router.post('/create-subscription', authenticate, createSubscription);
router.post('/cancel-subscription', authenticate, cancelSubscription);
router.post('/extend-subscription', extendSubscription);
router.get('/subscription-users', all_subscription_user)
router.get('/find-subscription', findSubscription)

module.exports = router;
