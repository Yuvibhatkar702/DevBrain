import { ApiError } from '../utils/ApiError.js';

type Language = 'Java' | 'C' | 'C++';
const compilers = { Java: 'openjdk-jdk-21+35', C: 'gcc-13.2.0-c', 'C++': 'gcc-13.2.0' };

export async function runHostedProgram(language: Language, source: string, input: string) {
  let code = source;
  const codes: { file: string; code: string }[] = [];
  if (language === 'Java') {
    // Wandbox launches prog.java. Keep the student's file intact and delegate to its main method.
    const declarations = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ' ');
    const type = declarations.match(/\bpublic\s+(?:(?:abstract|final|sealed|strictfp)\s+)*(?:class|enum|record|interface)\s+([\w$]+)/)?.[1]
      || declarations.match(/\b(?:class|enum|record|interface)\s+([\w$]+)/)?.[1];
    const pkg = declarations.match(/\bpackage\s+([\w.]+)\s*;/)?.[1];
    if (type && (type !== 'prog' || pkg)) {
      const qualified = pkg ? pkg + '.' + type : type;
      codes.push({ file: qualified.replace(/\./g, '/') + '.java', code: source });
      code = 'class prog { public static void main(String[] args) throws Throwable { ' + qualified + '.main(args); } }';
    }
  }
  const response = await fetch('https://wandbox.org/api/compile.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ compiler: compilers[language], code, codes, stdin: input, save: false }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new ApiError(502, 'The hosted compiler is unavailable. Please retry.');
  const result = await response.json() as { status?: string; signal?: string; compiler_message?: string; program_message?: string };
  if (result.status == null && !result.signal) throw new ApiError(502, 'The hosted compiler returned no result.');
  return [result.compiler_message, result.program_message, result.signal || (String(result.status) !== '0' ? 'Exited with code ' + result.status : '')]
    .filter(Boolean).join('\n').slice(0, 24000) || 'Finished with no output.';
}
