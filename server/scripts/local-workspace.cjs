/* Local-only sample workspace backed by the same routes and models as the app. */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const port = Number(process.env.PREVIEW_PORT || 4293);
const host = '127.0.0.1';
const origin = 'http://' + host + ':' + port;
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27029/yuvistack_preview';
process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET = crypto.randomBytes(32).toString('hex');
process.env.BILLING_ENABLED = 'false';
const backend = path.resolve(__dirname, '../dist/server/src');
const routes = require(backend + '/routes').default;
const { errorHandler } = require(backend + '/middleware/errorHandler');
const { generateAccessToken } = require(backend + '/utils/tokens');
const dist = path.resolve(__dirname, '../../client/dist');

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  const User = mongoose.model('User');
  const user = await User.findOneAndUpdate({email:'student@preview.invalid'}, {$setOnInsert:{name:'Preview student'}}, {new:true,upsert:true});
  const techId = '000000000000000000000101';
  const moduleId = '000000000000000000000102';
  const topicId = '000000000000000000000103';
  if (process.env.PREVIEW_IMPORT_SUBJECT && !await mongoose.model('Topic').exists({_id:topicId})) {
    const {data} = JSON.parse(fs.readFileSync(process.env.PREVIEW_IMPORT_SUBJECT,'utf8'));
    const topic = data.topics[0];
    for (const [model,id,fields] of [
      ['Technology', techId, {name:data.name,slug:'react'}],
      ['Module', moduleId, {technology:techId,title:topic.phase,slug:'hooks'}],
      ['Topic', topicId, {module:moduleId,title:topic.title,content:topic.notes,codeExamples:topic.codeFiles,resources:topic.references,isCompleted:topic.completed,isStarred:topic.isStarred}],
    ]) await mongoose.model(model).updateOne({_id:id},{$setOnInsert:{user:user._id,...fields}},{upsert:true});
  }
  const app = express();
  app.use((req,res,next)=>{
    if (req.get('host') !== host + ':' + port || req.get('sec-fetch-site') === 'cross-site' ||
        (!['GET','HEAD'].includes(req.method) && req.get('origin') !== origin)) return res.sendStatus(403);
    next();
  });
  app.use(express.json({limit:'50mb'}));
  app.get('/subjects/sample',(req,res)=>res.redirect('/subjects/'+techId+'?topic='+topicId));
  app.use('/api',(req,res,next)=>{
    // This loopback-only demo has its own database and a single preview student.
    req.headers.authorization='Bearer '+generateAccessToken(String(user._id));
    next();
  },routes);
  app.use('/api',(_req,res)=>res.sendStatus(404));
  app.use(errorHandler);
  app.use(express.static(dist));
  app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')));
  app.listen(port,host,()=>console.log('Local workspace ready at '+origin));
}
start().catch(error=>{console.error(error.message);process.exitCode=1;});
