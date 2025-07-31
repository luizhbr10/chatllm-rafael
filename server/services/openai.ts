import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key",
});

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface CodeGenerationResult {
  code: string;
  language: string;
  explanation: string;
}

export interface TextGenerationResult {
  content: string;
  type: "text" | "code" | "mixed";
}

export interface ImageGenerationResult {
  url: string;
  description: string;
}

// Detect if the input is requesting code generation
function isCodeRequest(input: string): boolean {
  const codeKeywords = [
    "código", "programa", "algoritmo", "função", "class", "script",
    "implementar", "codificar", "python", "javascript", "java", "c++",
    "html", "css", "sql", "react", "node", "api", "função"
  ];
  
  const lowerInput = input.toLowerCase();
  return codeKeywords.some(keyword => lowerInput.includes(keyword));
}

// Detect if the input is requesting image generation
function isImageRequest(input: string): boolean {
  const imageKeywords = [
    "imagem", "foto", "desenho", "ilustração", "gráfico", "diagrama",
    "criar imagem", "gerar imagem", "desenhar", "visualizar", "arte"
  ];
  
  const lowerInput = input.toLowerCase();
  return imageKeywords.some(keyword => lowerInput.includes(keyword));
}

export async function generateResponse(
  input: string,
  conversationHistory: ChatMessage[] = []
): Promise<TextGenerationResult | CodeGenerationResult | ImageGenerationResult> {
  try {
    // Check if user wants image generation
    if (isImageRequest(input)) {
      return await generateImage(input);
    }

    // Check if user wants code generation
    if (isCodeRequest(input)) {
      return await generateCode(input, conversationHistory);
    }

    // Default to text generation
    return await generateText(input, conversationHistory);
  } catch (error) {
    console.error("Erro na geração de resposta:", error);
    throw new Error("Falha ao gerar resposta. Tente novamente.");
  }
}

async function generateText(
  input: string,
  conversationHistory: ChatMessage[] = []
): Promise<TextGenerationResult> {
  const systemMessage: ChatMessage = {
    role: "system",
    content: `Você é um assistente IA brasileiro especializado em fornecer respostas úteis e precisas em português. 
    Responda de forma clara, educada e detalhada. Se a pergunta envolver código ou programação, 
    forneça exemplos práticos quando apropriado.`
  };

  const messages = [
    systemMessage,
    ...conversationHistory.slice(-10), // Keep last 10 messages for context
    { role: "user" as const, content: input }
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages,
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0].message.content || "";
  
  // Detect if response contains code
  const hasCode = content.includes("```") || content.includes("def ") || content.includes("function ");
  
  return {
    content,
    type: hasCode ? "mixed" : "text"
  };
}

async function generateCode(
  input: string,
  conversationHistory: ChatMessage[] = []
): Promise<CodeGenerationResult> {
  const systemMessage: ChatMessage = {
    role: "system",
    content: `Você é um especialista em programação. Gere código limpo, bem comentado e funcional.
    Sempre explique o código gerado e forneça exemplos de uso quando apropriado.
    Responda em português brasileiro. Forneça a resposta em formato JSON com os campos:
    "code", "language", "explanation".`
  };

  const messages = [
    systemMessage,
    ...conversationHistory.slice(-5),
    { role: "user" as const, content: input }
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages,
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  
  return {
    code: result.code || "",
    language: result.language || "python",
    explanation: result.explanation || "Código gerado com sucesso."
  };
}

async function generateImage(input: string): Promise<ImageGenerationResult> {
  // Translate prompt to English for better DALL-E results
  const translateResponse = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: "Traduza o seguinte prompt em português para inglês, mantendo todos os detalhes visuais:"
      },
      {
        role: "user",
        content: input
      }
    ],
    temperature: 0.3,
  });

  const englishPrompt = translateResponse.choices[0].message.content || input;

  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt: englishPrompt,
    n: 1,
    size: "1024x1024",
    quality: "standard",
  });

  return {
    url: response.data?.[0]?.url || "",
    description: input
  };
}

// Execute Python code safely (basic implementation)
export async function executePythonCode(code: string): Promise<{ output: string; error?: string }> {
  try {
    // For security, we'll use a simple evaluation approach
    // In production, you'd want to use a proper sandboxed environment
    
    // Check for dangerous operations
    const dangerousPatterns = [
      'import os', 'import sys', 'exec', 'eval', '__import__',
      'open(', 'file(', 'input(', 'raw_input('
    ];
    
    const hasDangerous = dangerousPatterns.some(pattern => 
      code.toLowerCase().includes(pattern.toLowerCase())
    );
    
    if (hasDangerous) {
      return {
        output: "",
        error: "Código contém operações não permitidas por motivos de segurança."
      };
    }

    // Simple math and basic operations only
    if (code.includes('print(')) {
      // Extract print statements and evaluate simple expressions
      const printMatches = code.match(/print\(([^)]+)\)/g);
      if (printMatches) {
        const results = printMatches.map(match => {
          const expr = match.replace('print(', '').replace(')', '');
          try {
            // Very basic evaluation for demo purposes
            if (/^[\d\s+\-*/().]+$/.test(expr)) {
              return eval(expr).toString();
            } else if (expr.includes('"') || expr.includes("'")) {
              return expr.replace(/['"]/g, '');
            }
            return expr;
          } catch {
            return expr;
          }
        });
        return { output: results.join('\n') };
      }
    }

    return {
      output: "Execução de código limitada por motivos de segurança. Apenas operações básicas são suportadas."
    };
  } catch (error) {
    return {
      output: "",
      error: "Erro ao executar código: " + (error as Error).message
    };
  }
}
