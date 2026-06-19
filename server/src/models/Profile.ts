import { Schema, model, Document } from 'mongoose';

export interface IProfile extends Document {
  userId: Schema.Types.ObjectId;
  avatarUrl?: string;
  headline?: string;
  bio?: string;
  skills: string[];
  experience: {
    title: string;
    company: string;
    startDate: Date;
    endDate?: Date;
    current: boolean;
    description?: string;
  }[];
  education: {
    school: string;
    degree: string;
    fieldOfStudy: string;
    startDate: Date;
    endDate?: Date;
    current: boolean;
  }[];
  socials: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
}

const ProfileSchema = new Schema<IProfile>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  avatarUrl: String,
  headline: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true
  },
  skills: {
    type: [String],
    default: []
  },
  experience: [
    {
      title: { type: String, required: true },
      company: { type: String, required: true },
      startDate: { type: Date, required: true },
      endDate: Date,
      current: { type: Boolean, default: false },
      description: String
    }
  ],
  education: [
    {
      school: { type: String, required: true },
      degree: { type: String, required: true },
      fieldOfStudy: { type: String, required: true },
      startDate: { type: Date, required: true },
      endDate: Date,
      current: { type: Boolean, default: false }
    }
  ],
  socials: {
    github: String,
    linkedin: String,
    portfolio: String
  }
}, {
  timestamps: true
});

export const Profile = model<IProfile>('Profile', ProfileSchema);
