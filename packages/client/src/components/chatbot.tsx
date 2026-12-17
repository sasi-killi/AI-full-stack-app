import { Button } from './ui/button';
import { FaArrowUp } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
type FormData = {
   prompt: string;
};

type BotResponse = {
   message: string;
   role: 'user' | 'bot';
};

const ChatBot = () => {
   const conversationId = useRef(crypto.randomUUID());
   const latestMessageRef = useRef<HTMLDivElement | null>(null);
   const { register, handleSubmit, reset, formState } = useForm<FormData>();

   const [messages, setMessages] = useState<BotResponse[]>([]);
   const [isBotTyping, setIsBotTyping] = useState<boolean>(false);
   const [error, setError] = useState('');

   useEffect(() => {
      if (latestMessageRef.current) {
         latestMessageRef.current.scrollIntoView({ behavior: 'smooth' });
      }
   }, [messages]);

   const onSubmit = async ({ prompt }: FormData) => {
      try {
         reset({ prompt: '' });
         setMessages((prev) => [...prev, { message: prompt, role: 'user' }]);
         setIsBotTyping(true);
         setError('');
         const { data } = await axios.post<BotResponse>('/api/chat', {
            prompt,
            conversationId: conversationId.current,
         });
         setMessages((prev) => [
            ...prev,
            { message: data.message, role: 'bot' },
         ]);
      } catch (error) {
         console.error(error);
         setError('something went wrong, please try again!');
      } finally {
         setIsBotTyping(false);
      }
   };

   const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
         e.preventDefault();
         handleSubmit(onSubmit)();
      }
   };

   const onCopy = (e: React.ClipboardEvent) => {
      const selection = window.getSelection()?.toString().trim();
      if (selection) {
         e.preventDefault();
         e.clipboardData.setData('text/plain', selection);
      }
   };

   return (
      <div className="flex flex-col h-full">
         <div className="flex flex-col flex-1 gap-2 m-4 overflow-auto justify-end">
            {messages.length > 0 &&
               messages.map((data, index) => (
                  <div
                     key={index}
                     ref={
                        index === messages.length - 1 ? latestMessageRef : null
                     }
                     onCopy={onCopy}
                     className={`${data.role === 'user' ? 'bg-violet-500 self-end' : 'bg-gray-700 self-start'} rounded-3xl p-3 text-white`}
                  >
                     <Markdown>{data.message}</Markdown>
                  </div>
               ))}
            {isBotTyping && (
               <div className="bg-gray-200 flex self-start gap-1 p-3 rounded-3xl">
                  <div className="h-2 w-2 rounded-full animate-pulse bg-gray-800"></div>
                  <div className="h-2 w-2 rounded-full animate-pulse bg-gray-800 [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 rounded-full animate-pulse bg-gray-800 [animation-delay:0.4s]"></div>
               </div>
            )}
            {error && <p className="text-red-800">{error}</p>}
         </div>
         <form
            onSubmit={handleSubmit(onSubmit)}
            onKeyDown={onKeyDown}
            className="p-4 flex flex-col items-end gap-2 border-2 rounded-3xl"
         >
            <textarea
               {...register('prompt', {
                  required: true,
                  validate: (data) => data.trim().length > 0,
               })}
               className="w-full focus:outline-0 resize-none h-20"
               placeholder="Ask anything"
               maxLength={1000}
               autoFocus
            />
            <Button
               type="submit"
               disabled={!formState.isValid}
               className="rounded-full h-9 w-9"
            >
               <FaArrowUp />
            </Button>
         </form>
      </div>
   );
};

export default ChatBot;
