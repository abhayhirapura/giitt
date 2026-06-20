import { Request, Response, NextFunction } from 'express';
import { Profile } from '../models/Profile';
import { AppError } from '../middleware/error';
import { uploadToCloudinary } from '../services/cloudinary';
import { logger } from '../config/logger';

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    let profile = await Profile.findOne({ userId: req.user.id }).populate('userId', 'name email');
    
    // Auto-create empty profile on first load
    if (!profile) {
      profile = await Profile.create({
        userId: req.user.id,
        skills: [],
        experience: [],
        education: [],
        socials: {}
      });
      profile = await profile.populate('userId', 'name email');
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    const { headline, bio, skills, experience, education, socials } = req.body;

    let profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new Profile({ userId: req.user.id });
    }

    profile.headline = headline ?? profile.headline;
    profile.bio = bio ?? profile.bio;
    profile.skills = skills ?? profile.skills;
    profile.experience = experience ?? profile.experience;
    profile.education = education ?? profile.education;
    profile.socials = socials ?? profile.socials;

    await profile.save();
    profile = await profile.populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    if (!req.file) return next(new AppError('Please provide an image file', 400));

    logger.info(`Uploading avatar for user ${req.user.email}`);

    // Upload to Cloudinary
    let avatarUrl = '';
    const cloudinaryRes = await uploadToCloudinary(req.file.buffer, 'avatars');
    
    if (cloudinaryRes) {
      avatarUrl = cloudinaryRes.secure_url;
    } else {
      // Mock / local save url
      avatarUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { avatarUrl },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};
