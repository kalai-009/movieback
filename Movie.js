import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    id:          { type: Number,   required: [true, 'Movie ID is required'], unique: true },
    title:       { type: String,   required: [true, 'Title is required'], trim: true },
    year:        { type: Number,   required: [true, 'Year is required'] },
    rating:      { type: Number,   required: [true, 'Rating is required'], min: 0, max: 10 },
    votes:       { type: String,   default: '' },
    genre:       { type: [String], required: [true, 'At least one genre is required'] },
    language:    { type: String,   enum: ['Tamil','Telugu','Hindi','Malayalam','Kannada'], default: 'Tamil' },
    duration:    { type: String,   default: '' },
    director:    { type: String,   required: [true, 'Director is required'], trim: true },
    cast:        { type: [String], default: [] },
    description: { type: String,   required: [true, 'Description is required'], trim: true },
    poster:      { type: String,   required: [true, 'Poster is required'] },
    backdrop:    { type: String,   default: '' },
    category:    { type: [String], required: [true, 'At least one category is required'] },
    badge:       { type: String,   default: '' },
    badgeColor:  { type: String,   default: '#f5c518' },
  },
  { timestamps: true }
);

export default mongoose.model('Movie', movieSchema);