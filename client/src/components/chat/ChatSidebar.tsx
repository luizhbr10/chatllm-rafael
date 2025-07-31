import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Bot, Plus, MoreVertical, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Conversation {
  id: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export default function ChatSidebar() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [isCreating, setIsCreating] = useState(false);

  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: number) => {
      await apiRequest("DELETE", `/api/conversations/${conversationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "Sucesso",
        description: "Conversa excluída com sucesso",
      });
      // If we're viewing the deleted conversation, go home
      const currentPath = location;
      const deletedId = currentPath.split("/").pop();
      if (deletedId && !isNaN(Number(deletedId))) {
        setLocation("/");
      }
    },
    onError: (error: Error) => {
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
        description: "Falha ao excluir conversa",
        variant: "destructive",
      });
    },
  });

  const handleNewChat = () => {
    setIsCreating(true);
    setLocation("/");
    setTimeout(() => setIsCreating(false), 100);
  };

  const handleConversationClick = (conversationId: number) => {
    setLocation(`/chat/${conversationId}`);
  };

  const handleDeleteConversation = (conversationId: number) => {
    deleteConversationMutation.mutate(conversationId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) {
      return "Agora há pouco";
    } else if (diffHours < 24) {
      return `Há ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    } else if (diffHours < 48) {
      return "Ontem";
    } else {
      const diffDays = Math.floor(diffHours / 24);
      return `Há ${diffDays} dia${diffDays > 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="w-80 sidebar-gradient border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white mr-3">
            <Bot size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">ChatLLM Universal</h1>
            <p className="text-sm text-gray-600">Assistente IA Completo</p>
          </div>
        </div>
        
        <Button
          className="w-full bg-primary text-white hover:bg-blue-700"
          onClick={handleNewChat}
          disabled={isCreating}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Conversa
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Conversas Recentes</h3>
        
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (conversations as Conversation[]).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">Nenhuma conversa ainda.</p>
            <p className="text-xs mt-1">Clique em "Nova Conversa" para começar!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {(conversations as Conversation[]).map((conversation: Conversation) => (
              <div
                key={conversation.id}
                className="p-3 rounded-lg bg-white border border-gray-100 hover:border-gray-200 cursor-pointer transition-colors group"
                onClick={() => handleConversationClick(conversation.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {conversation.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(conversation.updatedAt)}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger 
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 ml-2 p-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical size={12} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteConversation(conversation.id);
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          {(user as any)?.profileImageUrl ? (
            <img
              src={(user as any).profileImageUrl}
              alt="Foto do usuário"
              className="w-10 h-10 rounded-full object-cover mr-3"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center mr-3">
              <span className="text-gray-600 font-medium">
                {(user as any)?.firstName?.[0] || (user as any)?.email?.[0] || "U"}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {(user as any)?.firstName && (user as any)?.lastName 
                ? `${(user as any).firstName} ${(user as any).lastName}`
                : (user as any)?.email || "Usuário"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {(user as any)?.email}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600"
            onClick={() => window.location.href = "/api/logout"}
          >
            Sair
          </Button>
        </div>
      </div>
    </div>
  );
}
