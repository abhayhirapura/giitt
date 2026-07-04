import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import { User } from '../models/User';

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    // Wait for DB setup or mock connection
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview-prep-test';
    await mongoose.connect(mongoURI);
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  it('should create a new user account successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Tester',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.email).toEqual('test@example.com');
  });

  it('should reject register requests with duplicate emails', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Tester Dupe',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toEqual(false);
  });
});
