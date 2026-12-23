// Dedicated module worker. No application tokens or request headers are passed here.
const runtime = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js';
let generator;
let lastProgress = -1;

async function load() {
  const {pipeline, env} = await import(runtime);
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  env.backends.onnx.wasm.numThreads = 1;
  return pipeline('text-generation', 'onnx-community/Qwen2.5-0.5B-Instruct', {
    device:'wasm', dtype:'q8',
    progress_callback(event) {
      if (event.status !== 'progress' || !event.file?.endsWith('.onnx')) return;
      const percent = Math.floor(event.progress);
      if (Number.isFinite(percent) && percent !== lastProgress) {
        lastProgress = percent;
        self.postMessage({status: 'Loading Qwen · ' + percent + '%'});
      }
    }
  });
}
self.onmessage = async ({data}) => {
  try {
    generator ??= await load();
    self.postMessage({status:'Generating on this device…'});
    const result = await generator(data.messages, {
      max_new_tokens:data.limit, do_sample:false, repetition_penalty:1.08,
      return_full_text:true
    });
    const output = result[0].generated_text;
    const last = Array.isArray(output) ? output.at(-1) : null;
    if (last?.role !== 'assistant' || !last.content?.trim()) throw new Error('empty');
    self.postMessage({text:last.content.trim()});
  } catch {
    self.postMessage({error:generator
      ? 'Local generation failed. Close other tabs or shorten your question and retry.'
      : 'Could not load the free model. Check the connection to Hugging Face and jsDelivr, available memory and browser storage.'});
  }
};
