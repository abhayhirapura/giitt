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

export const submitAnswer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;
    const { questionIndex, answer } = req.body;

    if (questionIndex === undefined || answer === undefined) {
      return next(new AppError('Question index and answer text are required.', 400));
    }

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
      return next(new AppError('Invalid question index.', 400));
    }

    const q = interview.questions[questionIndex];
    const evaluation = await evaluateAnswer(q.question, answer, interview.role, interview.difficulty);

    q.userAnswer = answer;
    q.score = evaluation.score;
    q.feedback = evaluation.feedback;

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Answer submitted and evaluated.',
      data: {
        score: evaluation.score,
        feedback: evaluation.feedback
      }
    });
  } catch (error) {
    next(error);
  }
};

export const completeInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    const scores: number[] = [];
    for (const q of interview.questions) {
      if (q.score === undefined) {
        q.score = 0;
        q.feedback = 'No answer provided. Failed to demonstrate competency.';
        q.userAnswer = '';
      }
      scores.push(q.score);
    }

    const overall = evaluateOverallInterview(scores);
    interview.overallScore = overall.overallScore;
    interview.overallFeedback = overall.overallFeedback;
    interview.status = 'completed';

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Interview session completed successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterviewHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    const history = await Interview.find({ userId: req.user.id })
      .select('role difficulty techStack overallScore status createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};
