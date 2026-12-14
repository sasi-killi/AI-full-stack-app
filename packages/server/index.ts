import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import z from 'zod';
import { conversationRepository } from './repositories/conversations.repositories';

dotenv.config();

const client = new OpenAI({
   apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
app.use(express.json());

const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
   res.send(`Hello world!`);
});

app.get('/api/hello', (req: Request, res: Response) => {
   res.json({ message: 'Hello World!' });
});

const chatSchema = z.object({
   prompt: z
      .string()
      .trim()
      .min(1, 'prompt is required')
      .max(1000, 'prompt is too long(max is 1000 characters)'),
   conversationId: z.uuid(),
});

app.post('/api/chat', async (req: Request, res: Response) => {
   const parsedResponse = chatSchema.safeParse(req.body);

   if (!parsedResponse.success) {
      res.status(400).json(parsedResponse.error.format());
      return;
   }

   try {
      const { prompt, conversationId } = req.body;

      const response = await client.responses.create({
         model: 'gpt-6-luna!',
         input: prompt,
         max_output_tokens: 100,
         previous_response_id:
            conversationRepository.getLastResponseId(conversationId),
      });

      conversationRepository.setLastResponseId(conversationId, response.id);

      res.json({
         message: response.output_text,
      });
   } catch (error) {
      res.status(500).json({ error: 'failed to generate a response' });
   }
});

app.listen(port, () => {
   console.log(`server is running on http://localhost:${port}`);
});
