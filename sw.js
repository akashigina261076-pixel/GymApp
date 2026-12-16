/* global self, caches, fetch, URL, Request */
const cache='gym-'+self.registration.scope+'-425e34fd7e01e66c6273ccea9f1698b407738120acd1bb998de42cbb2d6882ef'
const root=self.registration.scope
const assets=["assets/DayEditor-DylBo2_R.js","assets/Planner-C64Oqgl5.js","assets/Preferences-BEQ5c7sS.js","assets/Statistics-BYJhRWrY.js","assets/catalog-BjB2JVb9.js","assets/catalog-eS5C0U55.js","assets/index-B3cOxLUm.css","assets/index-Sm1Spros.js","assets/program-F191sWkY.js","assets/react-vOIhIfeb.js","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,root).href)
const hashes=["sha256-/a7V74b7iivJQ28KDqKWFfhI7VshQ86SpeMn4C6kmrs=","sha256-ay9Jfew4TS840M5HSp/Uc6t/xOPLc5bdEGT3IPsi0hY=","sha256-BEHEVrSFhXtfAVkT5omuJDSiT11kSGoEMyqbNhu2jiw=","sha256-Gf1nVokFxAgspUSXBXsJ/RIYbe90yrDHYQZHGGP2s2M=","sha256-bl8pz0cgYXPr7TWSqa5CdWFtatMfF6qOI32HM0xfE3w=","sha256-tNjqYxGIFjUmU4nLjVg+8qWCGZZ9LreJ7yZqjLw9kN4=","sha256-T6a8R5ysQHbffkCS1srFOvCY1xHIJGtFJsxfvQB35zg=","sha256-MJnbCBz8rweXRXyNX9+dopYD++bStF27XTrgbGqdmdM=","sha256-K4Y+BdZHVS/yxDlVzr1hR1/wD+i2X0fma+9zOrPhpCo=","sha256-wOtZtRCz6Lr+m5w1Sba6jS0QTEPozoIbvBtd0mLjy9U=","sha256-DRiPUVCrzeMYdboHfs3jHpxB1kK7wAD11s7g7YhF2SI=","sha256-BON8SgoCdskmfObYTaXzOhwBkjH5yH1TaVqNw/+PPTs=","sha256-0nhItM2ohlTsgYC8QINZ7p5OdoztHoNnePpK4LvQQYk=","sha256-YR4NJEPpiegxkRuPrzPeLIyA4NQRdnbFyv4CRa53qr8=","sha256-bZwdn9L0xEPoQYDxIuOBShQZSSs4j0kwN7s/sm320N0="]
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
