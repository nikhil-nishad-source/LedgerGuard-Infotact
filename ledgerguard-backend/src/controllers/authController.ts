import { Request, Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

const getPrivateKey = (): string => {
  return fs.readFileSync(path.join(__dirname, '../../private.pem'), 'utf8');
};

const generateToken = (id: string, tenantId: string): string => {
  return jwt.sign({ id, tenantId }, getPrivateKey(), { algorithm: 'RS256', expiresIn: '30d' });
};

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, tenantId } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const user = await User.create({ name, email, password, tenantId });
    
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        tenantId: user.tenantId,
        token: generateToken(user._id.toString(), user.tenantId),
      });
    }
  } catch (error) {
    console.error('Registration Error:', error); 
    res.status(500).json({ message: 'Server error' });
  }
};

export const authUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        tenantId: user.tenantId,
        token: generateToken(user._id.toString(), user.tenantId),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};