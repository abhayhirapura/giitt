import { Schema, model, Document } from 'mongoose';

export interface IResumeVersion {
  version: number;
  fileName: string;
  fileUrl: string;
  atsScore?: number;
  suggestions: string[];
  createdAt: Date;
}

export interface IResume extends Document {
  userId: Schema.Types.ObjectId;
  currentVersion: number;
  versions: IResumeVersion[];
  createdAt: Date;
  updatedAt: Date;
}

const ResumeVersionSchema = new Schema<IResumeVersion>({
  version: { type: Number, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  atsScore: Number,
  suggestions: [String],
  createdAt: { type: Date, default: Date.now }
});

const ResumeSchema = new Schema<IResume>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  currentVersion: { type: Number, default: 1 },
  versions: [ResumeVersionSchema]
}, {
  timestamps: true
});

export const Resume = model<IResume>('Resume', ResumeSchema);
