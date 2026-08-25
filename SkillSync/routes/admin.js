const router = require('express').Router();
const adminAuth = require('../middleware/adminAuth');
const controller = require('../controllers/adminController');

router.get('/dashboard', adminAuth, controller.dashboard);
router.get('/users', adminAuth, controller.getUsers);

router.get('/skills', adminAuth, controller.getSkills);
router.post('/skills', adminAuth, controller.createSkill);
router.delete('/skills/:id', adminAuth, controller.deleteSkill);

router.get('/feedback', adminAuth, controller.getFeedback);
router.delete('/feedback/:id', adminAuth, controller.deleteFeedback);
router.patch('/feedback/:id/review', adminAuth, controller.reviewFeedback);

router.get('/notifications', adminAuth, controller.getNotifications);
router.post('/notifications', adminAuth, controller.createNotification);

router.post('/settings/password', adminAuth, controller.changePassword);

router.get('/reports', adminAuth, controller.getReports);

module.exports = router;
