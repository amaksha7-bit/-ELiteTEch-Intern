const Loan = require('../models/Loan');
const Book = require('../models/Book');
const Member = require('../models/Member');

const DEFAULT_LOAN_DAYS = 14;

// @desc    Create a new loan (borrow a book)
// @route   POST /api/loans
const createLoan = async (req, res) => {
  try {
    const { book: bookId, member: memberId, dueDate } = req.body;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    if (book.availableCopies < 1) {
      return res.status(400).json({ success: false, message: 'No available copies of this book' });
    }

    const calculatedDueDate =
      dueDate || new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    const loan = await Loan.create({
      book: bookId,
      member: memberId,
      dueDate: calculatedDueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    const populatedLoan = await loan.populate(['book', 'member']);
    res.status(201).json({ success: true, data: populatedLoan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all loans (supports ?status=&member=&book=&page=&limit=)
// @route   GET /api/loans
const getLoans = async (req, res) => {
  try {
    const { status, member, book, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (member) filter.member = member;
    if (book) filter.book = book;

    const loans = await Loan.find(filter)
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await Loan.countDocuments(filter);

    res.json({
      success: true,
      count: loans.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: loans,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single loan by ID
// @route   GET /api/loans/:id
const getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('book', 'title author isbn')
      .populate('member', 'name email');
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    res.json({ success: true, data: loan });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid loan ID' });
  }
};

// @desc    Update a loan (e.g., change due date or status)
// @route   PUT /api/loans/:id
const updateLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    res.json({ success: true, data: loan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Return a book (mark loan returned, restock the copy)
// @route   PUT /api/loans/:id/return
const returnLoan = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    if (loan.status === 'returned') {
      return res.status(400).json({ success: false, message: 'This loan is already returned' });
    }

    loan.status = 'returned';
    loan.returnDate = new Date();
    await loan.save();

    const book = await Book.findById(loan.book);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json({ success: true, data: loan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a loan record
// @route   DELETE /api/loans/:id
const deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    res.json({ success: true, message: 'Loan record deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid loan ID' });
  }
};

module.exports = {
  createLoan,
  getLoans,
  getLoanById,
  updateLoan,
  returnLoan,
  deleteLoan,
};
