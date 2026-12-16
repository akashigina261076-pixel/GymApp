/* global self, caches, fetch, URL, Request */
const cache='gym-'+self.registration.scope+'-cc561309b6b20d833a276e4007f61784e055f4860debae1d00fafd14e6a8fe57'
const root=self.registration.scope
const assets=["assets/DayEditor-CIPDDfrx.js","assets/Planner-Bd0B6rRY.js","assets/Preferences-B6A8MTBo.js","assets/Statistics-Cs6k2Ji_.js","assets/catalog-BjB2JVb9.js","assets/catalog-C_zoUTJm.js","assets/index-BbSAu2UH.css","assets/index-BlBJNS2Y.js","assets/program-F191sWkY.js","assets/react-vOIhIfeb.js","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,root).href)
const hashes=["sha256-uXFuJ/p6fdSbihRMQg+j8CsRvsUfJqJlysk0C7dOpxU=","sha256-aZpbyyVUmA9IPXwZQC+u6cXP1oksPyIkjB54jzKh8G0=","sha256-iKYvgK0WzEEGuotWBnmwhrhTO5RJ+Q9+4+BUWheKNXo=","sha256-5zDtjxesdT8hu+v1cV2egbuQ9xoKFyNeDlwfw2hf2kc=","sha256-bl8pz0cgYXPr7TWSqa5CdWFtatMfF6qOI32HM0xfE3w=","sha256-UxYWYj8/dzKL1ccoGWkoM59fW8Lwqee4qH2WfeL1EkA=","sha256-kXRFNbMeWQNBIljRAh/J3ZzoByPtAbmN02cpl1qUXwg=","sha256-EOtmvk6AIOx8tgUUFVd3wI/AMzBZTJtxdBla3MqGnxo=","sha256-K4Y+BdZHVS/yxDlVzr1hR1/wD+i2X0fma+9zOrPhpCo=","sha256-wOtZtRCz6Lr+m5w1Sba6jS0QTEPozoIbvBtd0mLjy9U=","sha256-DRiPUVCrzeMYdboHfs3jHpxB1kK7wAD11s7g7YhF2SI=","sha256-BON8SgoCdskmfObYTaXzOhwBkjH5yH1TaVqNw/+PPTs=","sha256-0nhItM2ohlTsgYC8QINZ7p5OdoztHoNnePpK4LvQQYk=","sha256-ntSXjI5XTFZgaPv5tTunkKL/YvzrkvVL8oyeSmGxfF8=","sha256-bZwdn9L0xEPoQYDxIuOBShQZSSs4j0kwN7s/sm320N0="]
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
