import { isGeminiConfigured, runTripMateAgent } from '../services/aiAgentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAiStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      configured: isGeminiConfigured(),
      supportedLanguages: ['en-IN', 'ta-IN', 'hi-IN'],
    },
  });
});

export const chatWithAi = asyncHandler(async (req, res) => {
  const { message, language, history, context } = req.body;
  const result = await runTripMateAgent({ message, language, history, context });

  res.status(200).json({
    success: true,
    data: result,
  });
});
