const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');
const auth = require('../middleware/authMiddleware');

router.use(auth);

// Categories
router.get('/categories', apiController.listCategories);
router.post('/categories', apiController.addCategory);
router.delete('/categories/:id', apiController.deleteCategory);

// Transactions
router.post('/transactions', apiController.addTransaction);
router.get('/transactions', apiController.getTransactions); // ?date=
router.get('/dashboard', apiController.getDashboardStats); // Current month
router.get('/report', apiController.getMonthlyReport); // ?month=&year=&format=pdf

module.exports = router;
