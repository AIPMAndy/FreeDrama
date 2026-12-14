#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),Q=require('../queue-core.js');
const [cmd,file,output]=process.argv.slice(2);
try{
 if(!['inspect','handoff','timeline'].includes(cmd)||!file)throw Error('Usage: node tools/queue-cli.cjs inspect|handoff|timeline queue.json [output.json]');
 const q=JSON.parse(fs.readFileSync(file,'utf8')),v=Q.inspect(q);
 const data=cmd==='inspect'?{title:v.queue.project.title,spentCents:v.spent,reservedCents:v.reserved,remainingCents:v.remaining,accepted:v.accepted,tasks:v.tasks,reasons:v.reasons}:cmd==='handoff'?Q.handoff(q):Q.timeline(q);
 const text=JSON.stringify(data,null,2)+'\n';
 if(output)fs.writeFileSync(output,text,{flag:'wx'});else process.stdout.write(text);
}catch(e){console.error('FreeDrama:',e.message);process.exitCode=1;}
