import { Request, Response, NextFunction } from 'express';
import { Interview } from '../models/Interview';
import { generateQuestions, evaluateAnswer, evaluateOverallInterview } from '../services/gemini';
import { AppError } from '../middleware/error';

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { role, difficulty, techStack } = req.body;

    if (!role || !difficulty || !techStack || !Array.isArray(techStack)) {
      return next(new AppError('Invalid interview parameters provided.', 400));
    }

    const questionList = await generateQuestions(role, difficulty, techStack);
    
    const questions = questionList.map(q => ({ question: q }));

    const interview = await Interview.create({
      userId: req.user.id,
      role,
      difficulty,
      techStack,
      questions,
      status: 'created'
    });

    res.status(201).json({
      success: true,
      message: 'Interview session generated successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: interview
    });
  } catch (error) {
    next(error);
  }
};
