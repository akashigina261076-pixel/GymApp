/* global self, caches, fetch, URL, Request */
const cache='gym-'+self.registration.scope+'-9e6c92cad3622a421a1f82a909bf5ff9db0e4dc3ae396ccf1a7113de8e42611a'
const root=self.registration.scope
const assets=["assets/DayEditor-B1fIGFSM.js","assets/Planner-Ps0BOUEa.js","assets/Preferences-DtI8ApZI.js","assets/Statistics-CGTh8Fw9.js","assets/catalog-CWc6taxD.js","assets/catalog-DoVilqX3.js","assets/index-DoJM5aEc.js","assets/index-tInWvZXX.css","assets/program-DEsDsila.js","assets/react-vOIhIfeb.js","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"].map(path=>new URL(path,root).href)
const hashes=["sha256-5P5Skh1Oy53NzqltMCmqc7tnez0fpASDP1nt4NT4yug=","sha256-j7liOfzyV0Z0EEDZx1bZ6y3ubspaF+bVVuzC/MXZK0o=","sha256-1DubAu4Di7DDyjjfjolFD/3ZZAgydc8s9ib/KE+ny8s=","sha256-sl7pz4iMp8fiWgw+eLCw+3wbhJ5RsNJZ7oWImgtS6+w=","sha256-k7cSC+E+/hXgQRlW3R9/3eGW2yHgzLbhbAIGnwlYwW4=","sha256-Z2Z3+fwS+yos6BFineOXMd+JTmIhVEYUCuTEMsyLe+w=","sha256-yeUOAOMiPfMH/o7nAJ0WeiZoJIzPvOhZsrblU6gFKZo=","sha256-+6q6E+UPn+biHohzDeNDehww5Q32Bm+F9eZVSM1kJgA=","sha256-KSiihd7CjimW8AZMxMrutIXKPdzOdQ6pCSTwktqstY0=","sha256-wOtZtRCz6Lr+m5w1Sba6jS0QTEPozoIbvBtd0mLjy9U=","sha256-DRiPUVCrzeMYdboHfs3jHpxB1kK7wAD11s7g7YhF2SI=","sha256-BON8SgoCdskmfObYTaXzOhwBkjH5yH1TaVqNw/+PPTs=","sha256-0nhItM2ohlTsgYC8QINZ7p5OdoztHoNnePpK4LvQQYk=","sha256-85raJpIv/ZkSeO+/qAHIh8Hoe5KBt9YsrJjEFymtKVQ=","sha256-d4lzSMTeqwAk8/jCgPvYkejmtw3eh2aNhXe9yHoXJow="]
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cache).then(store=>store.addAll(assets.map((url,i)=>new Request(url,{integrity:hashes[i],cache:'reload'})))))
})
// Let the browser wait until the last old window closes. Never force a reload.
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
