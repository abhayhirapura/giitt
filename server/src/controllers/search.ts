import { Request, Response, NextFunction } from 'express';
import { Job } from '../models/Job';
import { Note } from '../models/Note';
import { Interview } from '../models/Interview';
import { AppError } from '../middleware/error';

export const globalSearch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(200).json({
        success: true,
        data: { jobs: [], notes: [], interviews: [] }
      });
      return;
    }

    const regex = new RegExp(q, 'i');

    const jobs = await Job.find({ userId: req.user.id, $or: [{ company: regex }, { title: regex }] });
    const notes = await Note.find({ userId: req.user.id, $or: [{ title: regex }, { content: regex }] });
    const interviews = await Interview.find({ userId: req.user.id, role: regex });

    res.status(200).json({
      success: true,
      data: { jobs, notes, interviews }
    });
  } catch (error) {
    next(error);
  }
};
