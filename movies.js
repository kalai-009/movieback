import express from 'express';
import Movie   from '../models/Movie.js';

const router = express.Router();

const formatValidationError = (err) =>
  Object.values(err.errors).map(e => e.message).join(', ');

router.get('/', async (req, res) => {
  try {
    const { category, language, genre, search, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (category) filter.category = { $in: [category] };
    if (language) filter.language = language;
    if (genre)    filter.genre    = { $in: [genre] };
    if (search)   filter.title    = { $regex: search, $options: 'i' };
    const skip   = (Number(page) - 1) * Number(limit);
    const total  = await Movie.countDocuments(filter);
    const movies = await Movie.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, total, page: Number(page), movies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findOne({ id: Number(req.params.id) });
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    res.json({ success: true, movie });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const existing = await Movie.findOne({ id: Number(req.body.id) });
    if (existing)
      return res.status(409).json({ success: false, message: `Movie with ID ${req.body.id} already exists` });
    const movie = new Movie({
      ...req.body,
      id:     Number(req.body.id),
      year:   Number(req.body.year),
      rating: parseFloat(req.body.rating),
    });
    await movie.save();
    res.status(201).json({ success: true, message: 'Movie added successfully', movie });
  } catch (err) {
    if (err.name === 'ValidationError')
      return res.status(400).json({ success: false, message: formatValidationError(err) });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const movie = await Movie.findOneAndUpdate(
      { id: Number(req.params.id) },
      { ...req.body, id: Number(req.params.id) },
      { new: true, runValidators: true }
    );
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    res.json({ success: true, message: 'Movie updated', movie });
  } catch (err) {
    if (err.name === 'ValidationError')
      return res.status(400).json({ success: false, message: formatValidationError(err) });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const movie = await Movie.findOneAndDelete({ id: Number(req.params.id) });
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    res.json({ success: true, message: `"${movie.title}" deleted` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;