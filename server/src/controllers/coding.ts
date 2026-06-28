import { Request, Response, NextFunction } from 'express';
import { Coding } from '../models/Coding';
import { AppError } from '../middleware/error';

export const getCodingProgress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    let progress = await Coding.findOne({ userId: req.user.id });
    if (!progress) {
      progress = await Coding.create({
        userId: req.user.id,
        solvedCount: { easy: 45, medium: 78, hard: 22 },
        solvedHistory: [
          { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), count: 2 },
          { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), count: 5 },
          { date: new Date(), count: 3 }
        ]
      });
    }
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

export const updateHandles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { leetcodeHandle, codeforcesHandle, gfgHandle } = req.body;

    // Simulate fetching platform analytics. In production, connect scrape runners
    const progress = await Coding.findOneAndUpdate(
      { userId: req.user.id },
      { 
        leetcodeHandle, 
        codeforcesHandle, 
        gfgHandle,
        solvedCount: { easy: 65, medium: 95, hard: 32 } // simulate refreshed count
      },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};
