import { Button } from './ui/button';
import { FaArrowUp } from 'react-icons/fa';

const ChatBot = () => {
   return (
      <div className="p-4 flex flex-col items-end gap-2 border-2 rounded-3xl">
         <textarea
            className="w-full focus:outline-0 resize-none h-20"
            placeholder="Ask anything"
            maxLength={1000}
         ></textarea>
         <Button className="rounded-full h-9 w-9">
            <FaArrowUp />
         </Button>
      </div>
   );
};

export default ChatBot;
