import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Bot, Download, Share, Trash2 } from "lucide-react";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  messageType: "text" | "code" | "image";
  metadata?: any;
  createdAt: string;
}

export default function ChatArea() {
  const { conversationId } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentConversationId = conversationId ? parseInt(conversationId) : null;

  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/conversations", currentConversationId, "messages"],
    enabled: !!currentConversationId,
  });

  const chatMutation = useMutation({
    mutationFn: async ({ message, conversationId, createNew }: {
      message: string;
      conversationId?: number;
      createNew?: boolean;
    }) => {
      const response = await apiRequest("POST", "/api/chat", {
        message,
        conversationId,
        createNew,
      });
      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate and refetch conversations and messages
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (data.conversationId) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/conversations", data.conversationId, "messages"] 
        });
        
        // Navigate to the conversation if it's new
        if (!currentConversationId) {
          window.history.pushState({}, "", `/chat/${data.conversationId}`);
        }
      }
      setIsLoading(false);
    },
    onError: (error: Error) => {
      setIsLoading(false);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
          description: "Você foi desconectado. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (message: string) => {
    setIsLoading(true);
    chatMutation.mutate({
      message,
      conversationId: currentConversationId || undefined,
      createNew: !currentConversationId,
    });
  };

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const showWelcome = !currentConversationId && !isLoading;

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Chat Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {currentConversationId ? "Conversa Atual" : "Nova Conversa"}
            </h2>
            <p className="text-sm text-gray-600">
              Assistente IA para texto, código e muito mais
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600"
              title="Exportar conversa"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600"
              title="Compartilhar"
            >
              <Share className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-600"
              title="Limpar conversa"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {showWelcome ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white mx-auto mb-4">
                <Bot size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Olá! Como posso ajudar você hoje?
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Eu posso gerar texto, escrever código, explicar conceitos e muito mais. 
                Digite sua pergunta abaixo para começar.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messagesLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              (messages as Message[]).map((message: Message) => (
                <MessageBubble key={message.id} message={message} />
              ))
            )}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-4xl">
                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 mr-3 mt-1">
                      <Bot size={16} />
                    </div>
                    <div className="flex-1">
                      <div className="chat-bubble-assistant border border-gray-200 p-4 rounded-2xl rounded-bl-md shadow-sm">
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-600 text-sm">O assistente está digitando</span>
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full loading-dots"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full loading-dots"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full loading-dots"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-gray-200 bg-gray-50">
        <MessageInput 
          onSendMessage={handleSendMessage}
          disabled={isLoading}
        />
      </div>
    </div>
  );
}
