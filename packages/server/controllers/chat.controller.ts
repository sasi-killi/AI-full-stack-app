import type { Request, Response } from 'express';
import z from 'zod';
import { chatService } from '../services/chat.service';

const chatSchema = z.object({
   prompt: z
      .string()
      .trim()
      .min(1, 'prompt is required')
      .max(1000, 'prompt is too long(max is 1000 characters)'),
   conversationId: z.uuid(),
});

export const chatController = {
   async sendMessage(req: Request, res: Response) {
      const parsedResponse = chatSchema.safeParse(req.body);

      if (!parsedResponse.success) {
         res.status(400).json(parsedResponse.error.format());
         return;
      }

      try {
         const { prompt, conversationId } = req.body;

         const response = await chatService.sendMessage(conversationId, prompt);

         res.json({
            message: response.message,
         });
      } catch (error) {
         res.status(500).json({ error: 'failed to generate a response' });
      }
   },
};
