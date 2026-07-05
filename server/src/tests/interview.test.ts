import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { generateAccessToken } from '../utils/token';

describe('Interview Endpoints', () => {
  let token: string;
  let userId: string;

  beforeAll(async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview-prep-test';
    await mongoose.connect(mongoURI);

    const user = await User.create({
      name: 'Interview Candidate',
      email: 'candidate@example.com',
      password: 'password123'
    });
    userId = user._id.toString();
    token = generateAccessToken({ id: userId, email: user.email, role: 'user' });
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Interview.deleteMany({});
    await mongoose.connection.close();
  });

  it('should generate an interview with 5 questions', async () => {
    const res = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({
        role: 'Frontend',
        difficulty: 'Junior',
        techStack: ['React', 'TypeScript']
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.questions.length).toEqual(5);
  });
});
