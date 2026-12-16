import { Button } from './ui/button';
import { FaArrowUp } from 'react-icons/fa';
import { useForm } from 'react-hook-form';

type FormData = {
   prompt: string;
};

const ChatBot = () => {
   const { register, handleSubmit, reset, formState } = useForm<FormData>();
   const onSubmit = (data: FormData) => {
      console.log(data);
      reset();
   };
   const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
         e.preventDefault();
         handleSubmit(onSubmit)();
      }
   };
   return (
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
         />
         <Button
            type="submit"
            disabled={!formState.isValid}
            className="rounded-full h-9 w-9"
         >
            <FaArrowUp />
         </Button>
      </form>
   );
};

export default ChatBot;
