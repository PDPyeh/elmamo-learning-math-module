const router = require('express').Router();

const progressController = require('../controllers/progressController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

router.get('/', progressController.listProgress);
router.post('/', progressController.recordProgress);
router.patch('/:id/read', progressController.markAsRead);

module.exports = router;
