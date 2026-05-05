import express     from 'express';
import mongoose    from 'mongoose';
import cors        from 'cors';
import dotenv      from 'dotenv';
import movieRoutes from './routes/movies.js';
import authRoutes  from './routes/auth.js';   // ← add this


dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth',   authRoutes);            
app.use('/api/movies', movieRoutes);


app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cinetamil')
.then(() => {
  console.log('MongoDB connected → cinetamil database');
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});