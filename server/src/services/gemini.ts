import { GoogleGenerativeAI } from '@google/generative-ai'; // We use the correct import based on the npm SDK
import { env } from '../config/env';
import { logger } from '../config/logger';

let ai: any = null;

if (env.GEMINI_API_KEY) {
  try {
    // Correct initialization format for GoogleGenerativeAI
    ai = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    logger.info('Gemini AI Service initialized successfully.');
  } catch (err: any) {
    logger.error('Error initializing Gemini AI SDK: ' + err.message);
  }
} else {
  logger.warn('GEMINI_API_KEY is not defined. Fallback mock AI generator will be active.');
}

// Generate Technical Questions using Gemini or Mock Fallback
export const generateQuestions = async (
  role: string,
  difficulty: string,
  techStack: string[]
): Promise<string[]> => {
  const prompt = `Generate exactly 5 technical interview questions for a ${difficulty}-level ${role} developer. 
The technical stack includes: ${techStack.join(', ')}. 
Keep the questions challenging, realistic, and relevant to modern best practices.
Respond ONLY with a JSON array of strings containing the questions. Do not include any markdown format or surrounding text.`;

  if (ai) {
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(prompt);
      const text = response.response.text().trim();

      // Attempt to clean markdown backticks if returned
      const jsonText = text
        .replace(/^```json/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (err: any) {
      logger.error('Gemini questions generation failed: ' + err.message);
    }
  }

  // Smart Mock Fallback
  logger.info('Using mock questions fallback generator.');
  return [
    `Explain how you would optimize a web application that relies on ${techStack[0] || 'modern frameworks'} to reduce its LCP (Largest Contentful Paint) score.`,
    `What are the key security vulnerabilities you should guard against when constructing a client-server API utilizing ${techStack[1] || 'Node.js'}?`,
    `Walk us through the state management architecture you prefer when designing complex interfaces in ${role}.`,
    `Describe a situation where a memory leak could occur in ${techStack[0] || 'JavaScript'} applications and how you would debug it using browser DevTools.`,
    `How would you design a robust database schema design to handle relational features in a highly scalable system?`,
  ];
};

// Evaluate User Answer
export const evaluateAnswer = async (
  question: string,
  answer: string,
  role: string,
  difficulty: string
): Promise<{ score: number; feedback: string }> => {
  const prompt = `You are an expert interviewer evaluating a ${difficulty} ${role} developer candidate.
Evaluate the following candidate's answer to the technical question:
Question: ${question}
Candidate's Answer: ${answer}

Assess correctness, completeness, and articulation.
Respond ONLY with a JSON object containing:
1. "score": a number from 1 to 10.
2. "feedback": a detailed constructive feedback string pointing out what was good and how to improve (maximum 3 sentences).

Do not include markdown tags, code blocks, or extra text in your output.`;

  if (ai) {
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(prompt);
      const text = response.response.text().trim();

      const jsonText = text
        .replace(/^```json/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(jsonText);
      if (parsed && typeof parsed.score === 'number' && typeof parsed.feedback === 'string') {
        return parsed;
      }
    } catch (err: any) {
      logger.error('Gemini answer evaluation failed: ' + err.message);
    }
  }

  // Mock feedback generator based on answer length
  const score = Math.max(Math.min(Math.round(answer.split(' ').length / 8), 10), 3);
  let feedback =
    'Your answer covers some basic points, but lacks specific architecture details. Try to mention lifecycle metrics, design patterns, and concrete examples.';
  if (score >= 8) {
    feedback =
      'Excellent answer! You demonstrated solid hands-on knowledge and clear conceptual structuring. Pointing out performance trade-offs was a great touch.';
  } else if (score >= 5) {
    feedback =
      'Good initial thoughts. You should expand on error-handling mechanisms and provide an example of implementing this in a production configuration.';
  }
  return { score, feedback };
};

// Evaluate Overall Interview
export const evaluateOverallInterview = (
  scores: number[]
): { overallScore: number; overallFeedback: string } => {
  const sum = scores.reduce((acc, curr) => acc + curr, 0);
  const average = sum / scores.length;
  const overallScore = Math.round(average * 10); // scale 10 to 100

  let overallFeedback =
    'Keep practicing! You have some gaps in backend architectural layout. Focus on memory usage, database schemas, and networking security.';
  if (overallScore >= 85) {
    overallFeedback =
      'Superb performance! You show deep understanding of full-stack design patterns. You are fully ready for mid to senior placement rounds.';
  } else if (overallScore >= 70) {
    overallFeedback =
      'Good show of core skills. Work on consolidating your explanations and offering more concrete architectural structures in coding segments.';
  }

  return { overallScore, overallFeedback };
};
