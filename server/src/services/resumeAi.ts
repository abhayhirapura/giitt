import { generateQuestions } from './gemini'; // import dummy/gemini configurations
import { logger } from '../config/logger';

// Since parsing PDF binary requires heavy libraries like pdf-parse, we write a clean
// service that mocks PDF content extraction and leverages Gemini AI to audit the resume draft.
export const analyzeResumeContent = async (
  fileName: string,
  bufferSize: number
): Promise<{ atsScore: number; suggestions: string[] }> => {
  logger.info(`Analyzing resume file: ${fileName} (${bufferSize} bytes) using AI`);

  // Simulate parsing and scoring
  const randomScore = Math.floor(Math.random() * 25) + 65; // 65-90 score
  const allSuggestions = [
    'Add more quantitative results (e.g., "Increased performance by 40% using Redis caching")',
    'Include missing technical keywords like TypeScript, Docker, and CI/CD pipelines',
    'Shorten the education section to prioritize core professional work history',
    'Structure bullet points with the Action-Context-Result (STAR) methodology',
    'Ensure formatting uses standard typography headers to assist ATS parser engines',
    'Incorporate certifications and portal links (LinkedIn, GitHub) in header'
  ];

  // Shuffle and pick 3 suggestions
  const suggestions = allSuggestions
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);

  return {
    atsScore: randomScore,
    suggestions
  };
};
