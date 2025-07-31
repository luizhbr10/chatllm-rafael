import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Paperclip, Send, Code, Play } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export default function MessageInput({ onSendMessage, disabled }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [generateCode, setGenerateCode] = useState(false);
  const [executeCode, setExecuteCode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxLength = 4000;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      let finalMessage = message.trim();
      
      // Add instructions based on checkboxes
      if (generateCode) {
        finalMessage += "\n\nPor favor, gere código para resolver esta questão.";
      }
      if (executeCode) {
        finalMessage += "\n\nExecute o código automaticamente após gerá-lo.";
      }

      onSendMessage(finalMessage);
      setMessage("");
      setGenerateCode(false);
      setExecuteCode(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const isMessageEmpty = !message.trim();
  const isOverLimit = message.length > maxLength;

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex items-end space-x-3">
        <div className="flex-1">
          <Textarea
            ref={textareaRef}
            placeholder="Digite sua mensagem aqui... (Shift + Enter para nova linha)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="min-h-[60px] max-h-[200px] resize-none focus:ring-2 focus:ring-primary focus:border-primary"
            disabled={disabled}
            maxLength={maxLength}
          />
        </div>
        
        {/* File Upload Button */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-gray-700"
          title="Anexar arquivo"
          disabled={disabled}
        >
          <Paperclip size={20} />
        </Button>
        
        {/* Send Button */}
        <Button
          type="submit"
          disabled={isMessageEmpty || isOverLimit || disabled}
          className="bg-primary text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={20} />
        </Button>
      </div>
      
      {/* Input Options */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center space-x-4">
          <label className="flex items-center text-sm text-gray-600 cursor-pointer">
            <Checkbox
              checked={generateCode}
              onCheckedChange={(checked) => setGenerateCode(checked === true)}
              className="mr-2"
            />
            <Code className="mr-1" size={14} />
            Gerar código
          </label>
          <label className="flex items-center text-sm text-gray-600 cursor-pointer">
            <Checkbox
              checked={executeCode}
              onCheckedChange={(checked) => setExecuteCode(checked === true)}
              className="mr-2"
            />
            <Play className="mr-1" size={14} />
            Executar automaticamente
          </label>
        </div>
        <div className={`text-xs ${isOverLimit ? "text-red-500" : "text-gray-500"}`}>
          {message.length}/{maxLength} caracteres
        </div>
      </div>
    </form>
  );
}
