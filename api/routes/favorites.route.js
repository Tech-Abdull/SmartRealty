import express from 'express';
import { verifyToken } from '../utils/verifyUser.js';
import { 
  addToFavorites, 
  removeFromFavorites, 
  getFavorites, 
  isFavorite 
} from '../controllers/favorites.controller.js';

const router = express.Router();

router.post('/add/:listingId', verifyToken, addToFavorites);
router.delete('/remove/:listingId', verifyToken, removeFromFavorites);
router.get('/', verifyToken, getFavorites);
router.get('/check/:listingId', verifyToken, isFavorite);

export default router;