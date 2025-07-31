import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Code, Image, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white">
              <Bot size={40} />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            ChatLLM Universal
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Seu assistente IA completo para gerar texto, código e imagens. 
            Tudo em português brasileiro, simples e eficiente.
          </p>
          <Button 
            size="lg" 
            className="px-8 py-3 text-lg"
            onClick={() => setLocation("/auth")}
          >
            Começar Agora
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center p-6">
            <CardContent className="pt-6">
              <MessageSquare className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Geração de Texto</h3>
              <p className="text-gray-600">
                Respostas inteligentes para suas perguntas, resumos, traduções e muito mais.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center p-6">
            <CardContent className="pt-6">
              <Code className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Geração de Código</h3>
              <p className="text-gray-600">
                Códigos em Python, JavaScript e outras linguagens com explicações detalhadas.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center p-6">
            <CardContent className="pt-6">
              <Image className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Geração de Imagens</h3>
              <p className="text-gray-600">
                Crie imagens incríveis apenas descrevendo o que você imagina.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Por que escolher o ChatLLM Universal?
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                ✓
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Interface em Português</h4>
                <p className="text-gray-600">
                  Totalmente adaptado para usuários brasileiros, com linguagem natural e clara.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                ✓
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Múltiplas Funcionalidades</h4>
                <p className="text-gray-600">
                  Texto, código e imagens em uma única plataforma integrada.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                ✓
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Histórico Completo</h4>
                <p className="text-gray-600">
                  Todas suas conversas salvas e organizadas para fácil acesso.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                ✓
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Execução de Código</h4>
                <p className="text-gray-600">
                  Execute códigos Python diretamente na plataforma e veja os resultados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
