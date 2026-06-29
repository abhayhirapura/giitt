import { Request, Response, NextFunction } from 'express';
import { Note } from '../models/Note';
import { AppError } from '../middleware/error';

export const getNotes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    const notes = await Note.find({ userId: req.user.id }).sort({ isPinned: -1, updatedAt: -1 });
    res.status(200).json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
};

export const createNote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { title, content, tags, isPinned } = req.body;

    const note = await Note.create({
      userId: req.user.id,
      title,
      content,
      tags,
      isPinned
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;
    const { title, content, tags, isPinned } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { title, content, tags, isPinned },
      { new: true }
    );

    if (!note) return next(new AppError('Note not found', 404));

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!note) return next(new AppError('Note not found', 404));

    res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
};
