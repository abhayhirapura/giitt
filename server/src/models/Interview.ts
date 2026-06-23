import { Schema, model, Document } from 'mongoose';

export interface IQuestion {
  question: string;
  userAnswer?: string;
  score?: number;
  feedback?: string;
}

export interface IInterview extends Document {
  userId: Schema.Types.ObjectId;
  role: string;
  difficulty: 'Junior' | 'Mid' | 'Senior';
  techStack: string[];
  questions: IQuestion[];
  overallScore?: number;
  overallFeedback?: string;
  status: 'created' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  question: { type: String, required: true },
  userAnswer: String,
  score: Number,
  feedback: String
});

const InterviewSchema = new Schema<IInterview>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['Junior', 'Mid', 'Senior'],
    required: true
  },
  techStack: {
    type: [String],
    default: []
  },
  questions: {
    type: [QuestionSchema],
    required: true
  },
  overallScore: Number,
  overallFeedback: String,
  status: {
    type: String,
    enum: ['created', 'completed'],
    default: 'created'
  }
}, {
  timestamps: true
});

export const Interview = model<IInterview>('Interview', InterviewSchema);
