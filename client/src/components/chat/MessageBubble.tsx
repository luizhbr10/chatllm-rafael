import { useState } from "react";
import { Bot, User, Copy, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import CodeBlock from "@/components/chat/CodeBlock";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  messageType: "text" | "code" | "image";
  metadata?: any;
  createdAt: string;
}

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { toast } = useToast();
  const [isExecuting, setIsExecuting] = useState(false);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) {
      return "Agora há pouco";
    } else if (diffMinutes < 60) {
      return `Há ${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`;
    } else {
      const diffHours = Math.floor(diffMinutes / 60);
      return `Há ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    }
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content);
    toast({
      title: "Copiado",
      description: "Mensagem copiada para a área de transferência",
    });
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-3xl">
          <div className="chat-bubble-user text-white p-4 rounded-2xl rounded-br-md shadow-lg">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end mt-2 space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600 p-1"
              onClick={handleCopyMessage}
            >
              <Copy size={12} />
            </Button>
            <p className="text-xs text-gray-500">{formatTime(message.createdAt)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-4xl">
        <div className="flex items-start">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 mr-3 mt-1">
            <Bot size={16} />
          </div>
          <div className="flex-1">
            <div className="chat-bubble-assistant border border-gray-200 p-4 rounded-2xl rounded-bl-md shadow-sm">
              {message.messageType === "image" && message.metadata?.imageUrl ? (
                <div className="space-y-4">
                  <p className="text-gray-800">{message.content}</p>
                  <img
                    src={message.metadata.imageUrl}
                    alt={message.metadata.description || "Imagem gerada"}
                    className="max-w-full h-auto rounded-lg border"
                  />
                </div>
              ) : message.messageType === "code" && message.metadata?.code ? (
                <div className="space-y-4">
                  <p className="text-gray-800 whitespace-pre-wrap">
                    {message.metadata.explanation || message.content}
                  </p>
                  <CodeBlock
                    code={message.metadata.code}
                    language={message.metadata.language || "python"}
                  />
                </div>
              ) : (
                <div className="text-gray-800 whitespace-pre-wrap space-y-4">
                  {message.content.split('\n\n').map((paragraph, index) => (
                    <div key={index}>
                      {paragraph.includes('```') ? (
                        <CodeBlock
                          code={paragraph.replace(/```\w*\n?/g, '').replace(/```/g, '')}
                          language="python"
                        />
                      ) : (
                        <p>{paragraph}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-gray-600 p-1"
                  onClick={handleCopyMessage}
                >
                  <Copy size={12} />
                </Button>
              </div>
              <p className="text-xs text-gray-500">{formatTime(message.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
