// This module runs in a worker owned by an opaque-origin iframe.
self.onmessage = async ({ data }) => {
  let output = '';
  const print = line => { output = (output + line + '\n').slice(0, 24000); };
  try {
    const runtimeUrl = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(data.runtime);
    await import(runtimeUrl);
    const wasmUrl = URL.createObjectURL(new Blob([data.wasm], { type: 'application/wasm' }));
    const python = await self.loadMicroPython({
      url: wasmUrl, heapsize: 4 * 1024 * 1024,
      stdout: print, stderr: print,
    });
    python.globals.set('_practice_input', data.input);
    python.runPython(`_practice_lines = iter(_practice_input.splitlines())
def input(prompt=""):
    if prompt:
        print(prompt, end="")
    try:
        return next(_practice_lines)
    except StopIteration:
        raise EOFError("No more program input")`);
    python.runPython(data.code);
    self.postMessage(output || 'Finished with no output.');
  } catch (error) { self.postMessage(output + String(error)); }
};
