const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/modules', require('./moduleRoutes'));
router.use('/progress', require('./progressRoutes'));

module.exports = router;
