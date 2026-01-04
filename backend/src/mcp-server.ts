import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import {
  getAccounts,
  getTransactions,
  getBalance,
  getInstallments,
  getBills,
  getBillSummary,
  manualUpdate,
} from './services/ai-tools/index.js';
import { prisma } from './services/finance.js';

/**
 * MoneyFlow MCP Server
 * Permite que editores (Cursor, Claude Code) acessem dados financeiros com segurança
 */

const server = new Server(
  {
    name: 'moneyflow-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Mapeamento de ferramentas
const tools: Record<string, any> = {
  getAccounts,
  getTransactions,
  getBalance,
  getInstallments,
  getBills,
  getBillSummary,
  manualUpdate,
};

// Listar ferramentas disponíveis
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: Object.entries(tools).map(([name, tool]) => ({
      name,
      description: tool.description,
      inputSchema: {
        type: 'object',
        properties: {}, // Simplificado para MCP
      },
    })),
  };
});

// Executar ferramentas
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const tool = tools[name];

  if (!tool) {
    throw new Error(`Tool not found: ${name}`);
  }

  // No MCP, o userId deve vir de uma API key fornecida nos headers ou config
  // Por enquanto, usaremos um fallback ou exigiremos sk- key
  // (Implementação real usaria extra.authInfo do MCP)
  
  try {
    // Definir userId para a execução
    // (Simulando o comportamento do core)
    (global as any).currentUserId = 'mcp-user'; // TODO: Pegar do token

    const result = await tool.execute(args || {});

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      ],
      isError: true,
    };
  } finally {
    delete (global as any).currentUserId;
  }
});

/**
 * Iniciar o servidor MCP via STDIO
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MoneyFlow MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in MCP Server:', error);
  process.exit(1);
});

