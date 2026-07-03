import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { Resume } from '../models/Resume';
import { AppError } from '../middleware/error';

export const getSystemMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userCount = await User.countDocuments();
    const interviewCount = await Interview.countDocuments();
    const resumeCount = await Resume.countDocuments();

    // Calculate average interview score
    const avgScoreResult = await Interview.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avg: { $avg: '$overallScore' } } }
    ]);
    const averageScore = avgScoreResult[0]?.avg || 0;

    res.status(200).json({
      success: true,
      data: {
        userCount,
        interviewCount,
        resumeCount,
        averageScore: Math.round(averageScore)
      }
    });
  } catch (error) {
    next(error);
  }
};
