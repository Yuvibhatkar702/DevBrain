import {generate} from './deviceModel';
import {runTask} from './deviceTasks';
import api from './api';

function terms(query:string) {
  return [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])].slice(0,50).join(' ').slice(0,800);
}

export async function deviceRequest(path:string, body:any):Promise<any> {
  if(path==='/ai/mock-interview') return runTask(generate,body.mode,body);
  if(path==='/ai/study-plan') {
    const result = await runTask(generate,'plan',body);
    const existing = new Set((body.existing || []).map((t:string)=>t.toLowerCase().trim()));
    return {tasks:('tasks' in result ? result.tasks : []).filter(task=>{
      const key = task.title.toLowerCase().trim();
      if(existing.has(key)) return false;
      existing.add(key);return true;
    })};
  }
  if(path==='/ai/pdf-smart-notes') {
    const extract = body instanceof FormData ? body : new FormData();
    if(!(body instanceof FormData)) extract.set('text',body.text);
    extract.set('extractOnly','true');
    const {data} = await api.post('/ai/pdf-smart-notes',extract);
    try {
      const summary = await runTask(generate,'notes',{},data.structuredNotes || data.summary);
      return {...data,...summary,notice:'Summary generated on this device from the opening sections. Notes and practice cards were extracted from your material.'};
    } catch {
      return {...data,notice:'Browser summary unavailable or cancelled. Showing material extracted directly from your document.'};
    }
  }
  if(path==='/ai/topic-quiz') {
    return runTask(generate,'quiz',{topic:body.topicTitle,subject:body.subjectName},body.notes?.replace(/<[^>]+>/g,' '));
  }
  if(path.startsWith('/topics/')) {
    const {data} = await api.get(path.replace(/\/chat$/,''));
    return runTask(generate,'chat',body,[data.title,data.content?.replace(/<[^>]+>/g,' ')].join('\n'));
  }
  const field = (key:string)=>body instanceof FormData?body.get(key):body[key];
  const messages = field('messages');
  const turns = typeof messages==='string'?JSON.parse(messages):messages;
  const topic = field('topic');
  const query = turns?.at(-1)?.content || topic || '';
  let source = {text:'',passages:[],title:''};
  if(field('file') || field('noteId')) {
    const form = new FormData();
    for(const key of ['noteId','file']) if(field(key)) form.set(key,field(key));
    form.set('terms',terms(query));
    source = (await api.post('/ai/browser-material',form)).data;
  }
  const result = path==='/ai/study-tutor'
    ? await runTask(generate,'chat',{messages:turns},source.text)
    : await runTask(generate,field('mode'),{topic},source.text);
  return {...result,passages:source.passages};
}
