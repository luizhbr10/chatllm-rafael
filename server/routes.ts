import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateResponse, executePythonCode } from "./services/openai";
import { insertConversationSchema, insertMessageSchema, insertCodeExecutionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      res.status(500).json({ message: "Falha ao buscar usuário" });
    }
  });

  // Conversation routes
  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Erro ao buscar conversas:", error);
      res.status(500).json({ message: "Falha ao buscar conversas" });
    }
  });

  app.post('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationData = insertConversationSchema.parse({
        ...req.body,
        userId
      });
      
      const conversation = await storage.createConversation(conversationData);
      res.json(conversation);
    } catch (error) {
      console.error("Erro ao criar conversa:", error);
      res.status(500).json({ message: "Falha ao criar conversa" });
    }
  });

  app.get('/api/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = parseInt(req.params.id);
      
      const conversation = await storage.getConversation(conversationId, userId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversa não encontrada" });
      }
      
      res.json(conversation);
    } catch (error) {
      console.error("Erro ao buscar conversa:", error);
      res.status(500).json({ message: "Falha ao buscar conversa" });
    }
  });

  app.delete('/api/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = parseInt(req.params.id);
      
      await storage.deleteConversation(conversationId, userId);
      res.json({ message: "Conversa deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar conversa:", error);
      res.status(500).json({ message: "Falha ao deletar conversa" });
    }
  });

  // Message routes
  app.get('/api/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = parseInt(req.params.id);
      
      // Verify user owns the conversation
      const conversation = await storage.getConversation(conversationId, userId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversa não encontrada" });
      }
      
      const messages = await storage.getConversationMessages(conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Erro ao buscar mensagens:", error);
      res.status(500).json({ message: "Falha ao buscar mensagens" });
    }
  });

  // Chat endpoint
  app.post('/api/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, conversationId, createNew } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Mensagem é obrigatória" });
      }

      let currentConversationId = conversationId;
      
      // Create new conversation if needed
      if (createNew || !currentConversationId) {
        const title = message.substring(0, 50) + (message.length > 50 ? "..." : "");
        const conversation = await storage.createConversation({
          userId,
          title
        });
        currentConversationId = conversation.id;
      } else {
        // Verify user owns the conversation
        const conversation = await storage.getConversation(currentConversationId, userId);
        if (!conversation) {
          return res.status(404).json({ message: "Conversa não encontrada" });
        }
      }

      // Save user message
      await storage.addMessage({
        conversationId: currentConversationId,
        role: "user",
        content: message,
        messageType: "text"
      });

      // Get conversation history for context
      const messages = await storage.getConversationMessages(currentConversationId);
      const conversationHistory = messages.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content
      }));

      // Generate AI response
      const aiResponse = await generateResponse(message, conversationHistory.slice(-10));
      
      let responseContent = "";
      let messageType = "text";
      let metadata: any = {};

      if ('code' in aiResponse) {
        // Code generation response
        responseContent = `${aiResponse.explanation}\n\n\`\`\`${aiResponse.language}\n${aiResponse.code}\n\`\`\``;
        messageType = "code";
        metadata = {
          code: aiResponse.code,
          language: aiResponse.language,
          explanation: aiResponse.explanation
        };
      } else if ('url' in aiResponse) {
        // Image generation response
        responseContent = `Imagem gerada: ${aiResponse.description}`;
        messageType = "image";
        metadata = {
          imageUrl: aiResponse.url,
          description: aiResponse.description
        };
      } else {
        // Text response
        responseContent = aiResponse.content;
        messageType = aiResponse.type === "mixed" ? "code" : "text";
      }

      // Save AI response
      const assistantMessage = await storage.addMessage({
        conversationId: currentConversationId,
        role: "assistant",
        content: responseContent,
        messageType: messageType as "text" | "code" | "image",
        metadata
      });

      res.json({
        conversationId: currentConversationId,
        message: assistantMessage,
        metadata
      });
    } catch (error) {
      console.error("Erro no chat:", error);
      res.status(500).json({ message: "Falha ao processar mensagem" });
    }
  });

  // Code execution route
  app.post('/api/execute-code', isAuthenticated, async (req: any, res) => {
    try {
      const { code, language, messageId } = req.body;
      
      if (!code || !language) {
        return res.status(400).json({ message: "Código e linguagem são obrigatórios" });
      }

      if (language.toLowerCase() !== 'python') {
        return res.status(400).json({ message: "Apenas Python é suportado atualmente" });
      }

      const result = await executePythonCode(code);
      
      // Save execution result if messageId provided
      if (messageId) {
        await storage.addCodeExecution({
          messageId: parseInt(messageId),
          code,
          language,
          output: result.output,
          error: result.error
        });
      }

      res.json(result);
    } catch (error) {
      console.error("Erro ao executar código:", error);
      res.status(500).json({ message: "Falha ao executar código" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
