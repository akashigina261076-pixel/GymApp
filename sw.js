/* global self, caches, fetch, URL, Request */
const cache='gym-'+self.registration.scope+'-51df4ff06f15a9f157d9d312f89fda8a6e91a1bb155ab5731ff299cd8750f5f3'
const root=self.registration.scope
const assets=["assets/DayEditor-BcLVoz4_.js","assets/Planner-CzX0WRLN.js","assets/Preferences-C3V9exho.js","assets/Statistics-C0lz-T8E.js","assets/catalog-DoVilqX3.js","assets/catalog-IYCLC-fg.js","assets/index-BwYaVE5O.js","assets/index-tInWvZXX.css","assets/program-DEsDsila.js","assets/react-vOIhIfeb.js","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,root).href)
const hashes=["sha256-b3cf5e+7A2qydME0gYeRo2lWlhhNBkm+yxrMDul6oEw=","sha256-GCpbviyvvi4Fd5tm64MnEF2ZJWPPGz2xEtv2S2x63b4=","sha256-vGwEAACBfV/uppGpacPeLNYdHDlddxxWTC2cvZiK7Q0=","sha256-nWrqhaH4hJQWxy10kTwYa/s/xFBVONMVZaTfn+AzpYM=","sha256-Z2Z3+fwS+yos6BFineOXMd+JTmIhVEYUCuTEMsyLe+w=","sha256-MQzAf6OSANxYZ+G7HVXdvJJdE2ua3HTdRksrLrPnL8Q=","sha256-6QFoRQfWjtu/NEpSx31ouoUGcrfxwBf5RDw9w7ub4wg=","sha256-+6q6E+UPn+biHohzDeNDehww5Q32Bm+F9eZVSM1kJgA=","sha256-KSiihd7CjimW8AZMxMrutIXKPdzOdQ6pCSTwktqstY0=","sha256-wOtZtRCz6Lr+m5w1Sba6jS0QTEPozoIbvBtd0mLjy9U=","sha256-DRiPUVCrzeMYdboHfs3jHpxB1kK7wAD11s7g7YhF2SI=","sha256-BON8SgoCdskmfObYTaXzOhwBkjH5yH1TaVqNw/+PPTs=","sha256-0nhItM2ohlTsgYC8QINZ7p5OdoztHoNnePpK4LvQQYk=","sha256-2wJvHk/OXhLnl9MeGhaQcLKkzIfBRSHF1Tk7t2cxgcE=","sha256-gSWakSeCkZXzc4x0Cgw4xeIE++27KzQJ3kz72ZNP+2U="]
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cache).then(store=>store.addAll(assets.map((url,i)=>new Request(url,{integrity:hashes[i],cache:'reload'})))))
})
// Let the browser wait until the last old window closes. Never force a reload.
// An open legacy window may still need lazy chunks from its own cache.
async function retireCaches(){
  if(new URL(root).pathname!=='/GymApp/')return
  const prefix='gym-'+root
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  for(const key of await caches.keys()){
    if(!key.startsWith(prefix))continue
    const suffix=key.slice(prefix.length)
    if(!/^[a-f0-9]{64}\/-[a-f0-9]{64}$/.test(suffix))continue
    const scope=root+suffix.slice(0,65)
    if(!windows.some(client=>client.url.startsWith(scope)))await caches.delete(key)
  }
}
self.addEventListener('message',event=>{
  if(event.data==='retire-legacy')event.waitUntil(retireCaches())
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gym-'+root+'-')&&k!==cache).map(k=>caches.delete(k)))))
})
self.addEventListener('fetch',event=>{
  const r=event.request
  if(r.method!=='GET'||!r.url.startsWith(root)||r.headers.has('authorization'))return
  if(r.mode==='navigate'){
    const relative=new URL(r.url).pathname.slice(new URL(root).pathname.length).replace(/\/$/,'')
    if(!['','index.html','welcome','home','days','exercises','statistics','profile','profile/name','profile/navigation','profile/appearance','profile/appearance/reset'].includes(relative))return
  }
  const path=r.mode==='navigate'?root+'index.html':r.url
  if(!assets.includes(path))return
  event.respondWith(caches.open(cache).then(async store=>(await store.match(path))??fetch(r)))
})
self.addEventListener('push',event=>{
  event.waitUntil(self.registration.showNotification('GymApp',{body:'Напоминание о тренировке',icon:root+'icon-192.png',tag:'gym-reminder'}))
})
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const existing=list.find(c=>c.url.startsWith(root))
    return existing?existing.focus():self.clients.openWindow(root)
  }))
})
