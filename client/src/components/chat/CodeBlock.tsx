import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Copy, Play, Check } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language: string;
  messageId?: number;
}

export default function CodeBlock({ code, language, messageId }: CodeBlockProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [executionResult, setExecutionResult] = useState<{
    output?: string;
    error?: string;
  } | null>(null);

  const executeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/execute-code", {
        code,
        language,
        messageId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setExecutionResult(data);
      if (data.error) {
        toast({
          title: "Erro na execução",
          description: data.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sucesso",
          description: "Código executado com sucesso!",
        });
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
        description: "Falha ao executar código",
        variant: "destructive",
      });
    },
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast({
        title: "Copiado",
        description: "Código copiado para a área de transferência",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao copiar código",
        variant: "destructive",
      });
    }
  };

  const handleExecute = () => {
    setExecutionResult(null);
    executeMutation.mutate();
  };

  const isExecutable = language.toLowerCase() === "python";

  return (
    <div className="code-block p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-sm capitalize">{language}</span>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white text-sm"
            onClick={handleCopy}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copiado" : "Copiar"}
          </Button>
          {isExecutable && (
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white text-sm"
              onClick={handleExecute}
              disabled={executeMutation.isPending}
            >
              <Play size={14} className="mr-1" />
              {executeMutation.isPending ? "Executando..." : "Executar"}
            </Button>
          )}
        </div>
      </div>
      <pre className="text-green-400 text-sm overflow-x-auto">
        <code>{code}</code>
      </pre>
      
      {executionResult && (
        <div className="mt-4 border-t border-gray-600 pt-4">
          <div className="text-gray-400 text-sm mb-2">Resultado da execução:</div>
          {executionResult.error ? (
            <pre className="text-red-400 text-sm bg-red-900/20 p-2 rounded">
              {executionResult.error}
            </pre>
          ) : (
            <pre className="text-green-400 text-sm bg-green-900/20 p-2 rounded">
              {executionResult.output || "Execução concluída sem saída"}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
