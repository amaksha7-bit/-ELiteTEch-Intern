const express = require('express');
const router = express.Router();
const {
  createLoan,
  getLoans,
  getLoanById,
  updateLoan,
  returnLoan,
  deleteLoan,
} = require('../controllers/loanController');

router.route('/').post(createLoan).get(getLoans);
router.route('/:id').get(getLoanById).put(updateLoan).delete(deleteLoan);
router.route('/:id/return').put(returnLoan);

module.exports = router;
