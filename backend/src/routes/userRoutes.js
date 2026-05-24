const router = require('express').Router();

const userController = require('../controllers/userController');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.use(requireAuth, requireRole('admin'));

router.get('/', userController.listUsers);
router.get('/:id', userController.getUserById);
router.patch('/:id/role', userController.updateRole);
router.delete('/:id', userController.deleteUser);

module.exports = router;
