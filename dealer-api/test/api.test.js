const test=require("node:test");const assert=require("node:assert/strict");const app=require("../server");
async function withServer(fn){const server=app.listen(0);await new Promise(r=>server.once("listening",r));try{await fn("http://127.0.0.1:"+server.address().port)}finally{server.close()}}
test("health endpoint",async()=>withServer(async base=>{const r=await fetch(base+"/health");assert.equal(r.status,200);assert.deepEqual(await r.json(),{status:"ok"})}));
test("dealers endpoint returns fixture list",async()=>withServer(async base=>{const r=await fetch(base+"/fetchDealers");const body=await r.json();assert.equal(r.status,200);assert.ok(body.dealers.length>=3)}));
test("Kansas state filter",async()=>withServer(async base=>{const r=await fetch(base+"/fetchDealers/Kansas");const body=await r.json();assert.ok(body.dealers.length>0);assert.ok(body.dealers.every(d=>d.state==="Kansas"))}));
test("dealer lookup",async()=>withServer(async base=>{const r=await fetch(base+"/fetchDealer/1");assert.equal(r.status,200);assert.equal((await r.json()).dealer.id,1)}));
