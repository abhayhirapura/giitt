import { Request, Response, NextFunction } from 'express';
import { Resume } from '../models/Resume';
import { AppError } from '../middleware/error';
import { uploadToCloudinary } from '../services/cloudinary';
import { analyzeResumeContent } from '../services/resumeAi';

export const getResumes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const resume = await Resume.findOne({ userId: req.user.id });
    res.status(200).json({ success: true, data: resume });
  } catch (error) {
    next(error);
  }
};

export const uploadResume = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    if (!req.file) return next(new AppError('Please provide a PDF file', 400));

    // Upload to Cloudinary
    let fileUrl = '';
    const cloud = await uploadToCloudinary(req.file.buffer, 'resumes');
    if (cloud) {
      fileUrl = cloud.secure_url;
    } else {
      fileUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    // Run AI Auditing
    const audit = await analyzeResumeContent(req.file.originalname, req.file.size);

    let resume = await Resume.findOne({ userId: req.user.id });
    if (!resume) {
      resume = new Resume({
        userId: req.user.id,
        currentVersion: 1,
        versions: []
      });
    } else {
      resume.currentVersion += 1;
    }

    resume.versions.push({
      version: resume.currentVersion,
      fileName: req.file.originalname,
      fileUrl,
      atsScore: audit.atsScore,
      suggestions: audit.suggestions,
      createdAt: new Date()
    });

    await resume.save();

    res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully.',
      data: resume
    });
  } catch (error) {
    next(error);
  }
};
