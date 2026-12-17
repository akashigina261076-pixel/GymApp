/* global self, caches, fetch, URL, Request */
const cache='gym-'+self.registration.scope+'-24a1672d359a158ae23dc2c1fd8258a9413f599d0a8b57b5a195d9c548794e36'
const root=self.registration.scope
const assets=["assets/DayEditor-B0Dz_-6H.js","assets/Planner-BHOq1An0.js","assets/Preferences-sNR_7BMX.js","assets/Statistics-DoCS46NT.js","assets/catalog-Cez6DAzv.js","assets/catalog-KIhDcORR.js","assets/index-DyOsf5uj.js","assets/index-V59Tslpu.css","assets/program-BnLbTlBQ.js","assets/react-vOIhIfeb.js","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,root).href)
const hashes=["sha256-8NYOLSMsPEmE7poXE3j8o2r2tSLtqMldbVHbtI1ORNg=","sha256-R05E5INejfMvM/UhaBFDduwWTbvKCR9CMImGX+EQM2I=","sha256-53FP9cPtWVBbL690jycoWJ5mGg/yAKe+bLPvDzNVOMI=","sha256-H/UN1MGUR413U2H9BnzUxK9mgTdNaaoQD9GAnBNK/ic=","sha256-kQzsglneq6cSmuwNAJjo24x0mNLncF2VOi7/NYm8uhc=","sha256-mOEd9WvPGuCxcMcqiRGqKsBUWFCYL5k+c6hrkK+6THU=","sha256-dotGSue87DXKSsJwuFGXtVDI2KAb2PDyHUG0sWodGQk=","sha256-Lk/0JBVrvtTA9dXq1Ywxm1gWWq/rL1X3BOQvH4++UKo=","sha256-26NFfVvwvre7uOmonVDGI4F7ubwpE0M3KXNIBWeVTBU=","sha256-wOtZtRCz6Lr+m5w1Sba6jS0QTEPozoIbvBtd0mLjy9U=","sha256-DRiPUVCrzeMYdboHfs3jHpxB1kK7wAD11s7g7YhF2SI=","sha256-BON8SgoCdskmfObYTaXzOhwBkjH5yH1TaVqNw/+PPTs=","sha256-0nhItM2ohlTsgYC8QINZ7p5OdoztHoNnePpK4LvQQYk=","sha256-njRYznts6qpw5LFRfOYWV1/ikAGd7/BFSDdoyZwO0dg=","sha256-bZwdn9L0xEPoQYDxIuOBShQZSSs4j0kwN7s/sm320N0="]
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
  const copy=['Напоминание о запланированной тренировке.','На сегодня запланирована тренировка.','Наступило время тренировки по расписанию.']
  const body=event.data?.text()==='test'?'Тестовое уведомление GymApp.':copy[Math.floor(Math.random()*copy.length)]
  event.waitUntil(self.registration.showNotification('GymApp',{body,icon:root+'icon-192.png',tag:'gym-reminder'}))
})
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const existing=list.find(c=>c.url.startsWith(root))
    return existing?existing.focus():self.clients.openWindow(root)
  }))
})
