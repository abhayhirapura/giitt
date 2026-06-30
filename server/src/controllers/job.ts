import { Request, Response, NextFunction } from 'express';
import { Job } from '../models/Job';
import { AppError } from '../middleware/error';

export const getJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const jobs = await Job.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    next(error);
  }
};

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { company, title, status, dateApplied, salaryRange, notes } = req.body;

    const job = await Job.create({
      userId: req.user.id,
      company,
      title,
      status,
      dateApplied,
      salaryRange,
      notes
    });

    res.status(201).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

export const updateJobStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;
    const { status, notes } = req.body;

    const job = await Job.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { status, notes },
      { new: true }
    );

    if (!job) return next(new AppError('Job not found', 404));

    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const job = await Job.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!job) return next(new AppError('Job not found', 404));

    res.status(200).json({ success: true, message: 'Job tracking cancelled' });
  } catch (error) {
    next(error);
  }
};
