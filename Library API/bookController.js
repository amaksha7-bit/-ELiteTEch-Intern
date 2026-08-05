const Book = require('../models/Book');

// @desc    Create a new book
// @route   POST /api/books
const createBook = async (req, res) => {
  try {
    const { totalCopies } = req.body;
    const book = await Book.create({
      ...req.body,
      availableCopies: totalCopies ?? 1,
    });
    res.status(201).json({ success: true, data: book });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all books (supports ?genre=&author=&search=&page=&limit=)
// @route   GET /api/books
const getBooks = async (req, res) => {
  try {
    const { genre, author, search, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (genre) filter.genre = new RegExp(genre, 'i');
    if (author) filter.author = new RegExp(author, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { author: new RegExp(search, 'i') },
        { isbn: new RegExp(search, 'i') },
      ];
    }

    const books = await Book.find(filter)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await Book.countDocuments(filter);

    res.json({
      success: true,
      count: books.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: books,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single book by ID
// @route   GET /api/books/:id
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.json({ success: true, data: book });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid book ID' });
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.json({ success: true, data: book });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid book ID' });
  }
};

module.exports = { createBook, getBooks, getBookById, updateBook, deleteBook };
