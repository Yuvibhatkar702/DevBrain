import { getQuickJS } from 'quickjs-emscripten';

self.onmessage = async ({ data }) => {
  let output = '';
  try {
    const vm = (await getQuickJS()).newContext();
    try {
      const deadline = Date.now() + 4000;
      vm.runtime.setInterruptHandler(() => Date.now() > deadline);
      vm.runtime.setMemoryLimit(12 * 1024 * 1024);
      const log = vm.newFunction('print', (...args) => {
        if (output.length >= 24000) return;
        const values = args.map(arg => vm.dump(arg)).map(value => typeof value === 'string' ? value : JSON.stringify(value));
        output = (output + values.join(' ') + '\n').slice(0, 24000);
      });
      vm.setProp(vm.global, 'print', log);
      log.dispose();
      const lines = String(data.input).split(/\r?\n/);
      const readline = vm.newFunction('readline', () => vm.newString(lines.shift() ?? ''));
      vm.setProp(vm.global, 'readline', readline);
      readline.dispose();
      vm.unwrapResult(vm.evalCode('globalThis.console = { log: print, warn: print, error: print, info: print };')).dispose();
      vm.unwrapResult(vm.evalCode(data.code, 'practice.js')).dispose();
      const jobs = vm.runtime.executePendingJobs();
      if (jobs.error) vm.unwrapResult(jobs);
    } finally { vm.dispose(); }
    self.postMessage(output || 'Finished with no output.');
  } catch (error) { self.postMessage(output + String(error)); }
};
