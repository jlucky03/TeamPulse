import express from 'express';
import { register, login } from '../controllers/authController.js';

const router = express.Router();

// Routes handle the endpoint path and method
router.post('/register', register);
router.post('/login', login);

export default router;