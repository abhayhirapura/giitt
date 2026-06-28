import { Schema, model, Document } from 'mongoose';

export interface ICoding extends Document {
  userId: Schema.Types.ObjectId;
  leetcodeHandle?: string;
  codeforcesHandle?: string;
  gfgHandle?: string;
  solvedCount: {
    easy: number;
    medium: number;
    hard: number;
  };
  solvedHistory: {
    date: Date;
    count: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const CodingSchema = new Schema<ICoding>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  leetcodeHandle: String,
  codeforcesHandle: String,
  gfgHandle: String,
  solvedCount: {
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 }
  },
  solvedHistory: [
    {
      date: { type: Date, default: Date.now },
      count: { type: Number, default: 0 }
    }
  ]
}, {
  timestamps: true
});

export const Coding = model<ICoding>('Coding', CodingSchema);
