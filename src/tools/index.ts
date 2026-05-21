import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IyzicoApiError, type IyzicoClient } from '../client.js';
import { logger } from '../logger.js';
import { binInquiryTool } from './binInquiry.js';
import { cancelPaymentTool } from './cancelPayment.js';
import { cancelSubscriptionTool } from './cancelSubscription.js';
import { createPaymentTool } from './createPayment.js';
import { createSubscriptionTool } from './createSubscription.js';
import { getInstallmentInfoTool } from './getInstallmentInfo.js';
import { refundPaymentTool } from './refundPayment.js';
import { retrievePaymentTool } from './retrievePayment.js';
import type { ToolDef } from './types.js';

// biome-ignore lint/suspicious/noExplicitAny: heterogeneous tool registry, each tool's shape is preserved at the leaf.
const TOOLS: ReadonlyArray<ToolDef<any>> = [
  binInquiryTool,
  getInstallmentInfoTool,
  createPaymentTool,
  retrievePaymentTool,
  refundPaymentTool,
  cancelPaymentTool,
  createSubscriptionTool,
  cancelSubscriptionTool,
];

export function registerTools(server: McpServer, client: IyzicoClient): void {
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: tool.annotations,
      },
      async (args: Record<string, unknown>) => {
        try {
          const result = await tool.handler(args, { client });
          return {
            content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
          };
        } catch (err) {
          return toolError(tool.name, err);
        }
      },
    );
  }
}

function toolError(toolName: string, err: unknown) {
  if (err instanceof IyzicoApiError) {
    logger.warn('iyzico api error', {
      tool: toolName,
      errorCode: err.errorCode,
      errorGroup: err.errorGroup,
    });
    let text = `Iyzico API error (${err.errorCode ?? 'unknown'}): ${err.message}`;
    if (err.hint) {
      text += `\nHint: ${err.hint.meaning}`;
      if (err.hint.remediation) {
        text += `. ${err.hint.remediation}`;
      }
    }
    return {
      isError: true,
      content: [
        {
          type: 'text' as const,
          text,
        },
      ],
    };
  }

  const message = err instanceof Error ? err.message : String(err);
  logger.error('tool handler failed', { tool: toolName, message });
  return {
    isError: true,
    content: [{ type: 'text' as const, text: `Tool ${toolName} failed: ${message}` }],
  };
}
