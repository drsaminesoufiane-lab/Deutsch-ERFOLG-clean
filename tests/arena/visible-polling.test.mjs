import test from 'node:test'
import assert from 'node:assert/strict'
import {nextArenaPollDelay} from '../../lib/arena/visible-polling.ts'

test('visible Arena polling backs off after repeated RPC errors and caps the delay',()=>{
 assert.deepEqual([0,1,2,3,4,9].map(n=>nextArenaPollDelay(1800,n,30000)),[1800,3600,7200,14400,28800,30000])
})

test('Arena poll delay never exceeds the configured ceiling or the base interval',()=>{
 assert.equal(nextArenaPollDelay(1000,6,15000),15000)
 assert.equal(nextArenaPollDelay(1200,0,30000),1200)
})

test('polling skips a hidden tab and refreshes promptly when the tab returns',async t=>{
 const timers=new Map(),windowListeners=new Map(),documentListeners=new Map();let serial=0
 const fakeWindow={setTimeout(fn,delay){const id=++serial;timers.set(id,{fn,delay});return id},clearTimeout(id){timers.delete(id)},addEventListener(name,fn){windowListeners.set(name,fn)},removeEventListener(name){windowListeners.delete(name)}}
 const fakeDocument={visibilityState:'hidden',addEventListener(name,fn){documentListeners.set(name,fn)},removeEventListener(name){documentListeners.delete(name)}}
 const oldWindow=globalThis.window,oldDocument=globalThis.document;globalThis.window=fakeWindow;globalThis.document=fakeDocument
 t.after(()=>{globalThis.window=oldWindow;globalThis.document=oldDocument})
 let calls=0
 const stop=(await import('../../lib/arena/visible-polling.ts')).startVisiblePolling(()=>{calls++;return true},{intervalMs:1200})
 const flush=async()=>{for(let i=0;i<5;i++)await Promise.resolve()}
 const fireNext=async()=>{const [id,timer]=[...timers.entries()].sort((a,b)=>a[1].delay-b[1].delay)[0];timers.delete(id);timer.fn();await flush()}
 await fireNext();assert.equal(calls,0)
 fakeDocument.visibilityState='visible';documentListeners.get('visibilitychange')();await fireNext();assert.equal(calls,1)
 stop();assert.equal(timers.size,0)
})
