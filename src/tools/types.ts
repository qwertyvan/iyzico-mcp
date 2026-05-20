import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js';
import type { z } from 'zod';
import type { IyzicoClient } from '../client.js';

export interface ToolContext {
  client: IyzicoClient;
}

export interface ToolDef<TShape extends z.ZodRawShape, TOutput = unknown> {
  name: string;
  title?: string;
  description: string;
  inputSchema: TShape;
  annotations?: ToolAnnotations;
  handler: (
    args: z.objectOutputType<TShape, z.ZodTypeAny>,
    ctx: ToolContext,
  ) => Promise<TOutput>;
}
