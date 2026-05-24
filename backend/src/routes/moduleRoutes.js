const router = require('express').Router();

const moduleController = require('../controllers/moduleController');
const summaryController = require('../controllers/summaryController');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.get('/', moduleController.listModules);
router.get('/:id', moduleController.getModuleById);

router.post('/', requireAuth, requireRole('guru', 'admin'), moduleController.createModule);
router.patch('/:id', requireAuth, requireRole('guru', 'admin'), moduleController.updateModule);
router.delete('/:id', requireAuth, requireRole('guru', 'admin'), moduleController.deleteModule);

router.get('/:moduleId/ringkasan', summaryController.getSummary);
router.put('/:moduleId/ringkasan', requireAuth, requireRole('guru', 'admin'), summaryController.upsertSummary);
router.post('/:moduleId/ringkasan/generate', requireAuth, requireRole('guru', 'admin'), summaryController.generateSummary);

module.exports = router;
