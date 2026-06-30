import { Schema, model, Document } from 'mongoose';

export interface IJob extends Document {
  userId: Schema.Types.ObjectId;
  company: string;
  title: string;
  status: 'Applied' | 'OA' | 'Interview' | 'Rejected' | 'Offer';
  dateApplied?: Date;
  salaryRange?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Applied', 'OA', 'Interview', 'Rejected', 'Offer'],
    default: 'Applied',
    required: true
  },
  dateApplied: {
    type: Date,
    default: Date.now
  },
  salaryRange: String,
  notes: String
}, {
  timestamps: true
});

export const Job = model<IJob>('Job', JobSchema);
