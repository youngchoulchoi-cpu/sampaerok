// 블록 안 함수 선언이 전역 이름을 덮는 곳 찾기
import * as acorn from 'acorn';import fs from 'fs';
const dir=process.argv[2],ix=fs.readFileSync(dir+'/index.html','utf8'),L=[...ix.matchAll(/<script src="([a-z0-9]+\.js)"/g)].map(m=>m[1]);const G=new Map(),out=[];
for(const f of L){let a;try{a=acorn.parse(fs.readFileSync(dir+'/'+f,'utf8'),{ecmaVersion:'latest'})}catch(e){console.log(f,e.message);continue}
 for(const n of a.body){if(n.type==='FunctionDeclaration')G.set(n.id.name,(G.get(n.id.name)||[]).concat(f));if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.name)G.set(d.id.name,(G.get(d.id.name)||[]).concat(f))}
 const walk=(n,inB)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(x=>walk(x,inB));if(/Function/.test(n.type||'')&&n.type!=='FunctionDeclaration')return;if(n.type==='FunctionDeclaration'){if(inB&&!n.async&&!n.generator)out.push([f,n.id.name]);return}const b=inB||n.type==='BlockStatement'||n.type==='IfStatement'||n.type==='TryStatement'||n.type==='ForStatement';for(const k in n)if(k!=='type')walk(n[k],b)};walk(a.body,false)}
for(const[f,n]of out)if(G.has(n))console.log('겹침',f,n,'<->',G.get(n).join())
const c={};for(const[f,n]of out)(c[n]=c[n]||[]).push(f);for(const n in c)if(c[n].length>1)console.log('서로',n,c[n].join())
