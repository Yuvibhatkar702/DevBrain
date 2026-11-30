import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { runHostedProgram } from '../services/hostedCompiler.js';

const request = z.object({
  language: z.enum(['Java', 'C', 'C++']),
  code: z.string().min(1).max(100000),
  input: z.string().max(16000),
  filename: z.string().max(128).optional(),
  allowHosted: z.boolean().optional(),
});

type Stage = { output?: string; code?: number | null; signal?: string | null };

const router = Router();
router.post('/run', authenticate, aiLimiter, async (req, res, next) => {
  try {
    const submission = request.safeParse(req.body);
    if (!submission.success) throw new ApiError(400, 'Enter valid code before running.');
    const baseUrl = process.env.COMPILER_PISTON_URL;
    const { language, code, input, filename } = submission.data;
    if (!baseUrl) {
      if (!submission.data.allowHosted) return res.json(ApiResponse.success({ requiresHosted: true }));
      const output = await runHostedProgram(language, code, input);
      return res.json(ApiResponse.success({ output }));
    }
    const extensions = { Java: '.java', C: '.c', 'C++': '.cpp' };
    const runtimes = { Java: 'java', C: 'c', 'C++': 'c++' };
    const extension = extensions[language];
    const fallback = language === 'Java'
      ? (code.match(/\bpublic\s+(?:final\s+)?class\s+([A-Za-z_$][\w$]*)/)?.[1] || 'Main') + extension
      : 'main' + extension;
    const name = filename && /^[A-Za-z_$][\w$.-]*$/.test(filename) && filename.endsWith(extension) ? filename : fallback;
    let result: { compile?: Stage; run?: Stage };
    try {
      const response = await fetch(baseUrl.replace(/\/+$/, '') + '/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: runtimes[language], version: '*', files: [{ name, content: code }], stdin: input,
          compile_timeout: 10000, run_timeout: 3000,
          compile_memory_limit: 536870912, run_memory_limit: 536870912,
        }),
        signal: AbortSignal.timeout(18000),
        redirect: 'error',
      });
      if (!response.ok) throw new Error('Compiler rejected the request');
      result = await response.json() as typeof result;
    } catch {
      throw new ApiError(502, 'The compiler server is unavailable or the selected language is missing.');
    }
    const stages = [result.compile, result.run].filter((stage): stage is Stage => !!stage);
    if (!stages.length) throw new ApiError(502, 'The compiler returned no execution result.');
    const output = stages.map(stage => {
      const failure = stage.signal ? 'Stopped: ' + stage.signal : stage.code ? 'Exited with code ' + stage.code : '';
      return [stage.output, failure].filter(Boolean).join('\n');
    }).filter(Boolean).join('\n').slice(0, 24000);
    res.json(ApiResponse.success({ output: output || 'Finished with no output.' }));
  } catch (err) { next(err); }
});

export default router;
