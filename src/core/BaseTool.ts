import { z } from 'zod';

export abstract class BaseTool<T extends z.ZodTypeAny = any> {
    public abstract name: string;
    public abstract description: string;
    public abstract schema: T;

    public abstract execute(args: z.infer<T>): Promise<string>;
}
