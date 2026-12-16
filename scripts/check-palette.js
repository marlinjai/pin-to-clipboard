// Serve dist on 49186 and run dev-browser-auto < scripts/check-palette.js
const p = await browser.getPage('ptc-preview');
await p.setViewportSize({width:1280,height:800});
await p.goto('http://127.0.0.1:49186/');
await p.evaluate(async () => {
  document.body.innerHTML = '<article data-test-id="pin" data-pin-id="1"><img alt="Sunrise"></article>';
  document.body.style = 'background:#f3eee7;margin:140px 257px';
  const card = document.querySelector('article');
  card.style = 'width:390px;height:510px;border-radius:22px;background-size:cover';
  const img = card.querySelector('img');
  img.hidden = true;
  img.srcset = 'https://i.pinimg.com/236x/test.png 2x';
  img.loading = 'lazy';
  const c = document.createElement('canvas');
  c.width = 390; c.height = 510;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffab78'; ctx.fillRect(0,0,390,510);
  ctx.fillStyle = '#fff0bc'; ctx.beginPath(); ctx.arc(243,163,88,0,7); ctx.fill();
  ['#d45343','#236769','#123344'].forEach((color,i)=>{
    ctx.fillStyle = color;
    for(let x=0;x<390;x++) ctx.fillRect(x,245+i*88+45*Math.sin(x/85+i*3),1,510);
  });
  card.style.backgroundImage = 'url('+c.toDataURL()+')';
  chrome.storage = {sync:{get:async()=>({})}};
  const blob = await new Promise(resolve=>c.toBlob(resolve));
  window.testBlob = blob;
  window.fetch = async (_,options)=>options?.method==='HEAD'
    ? new Response(null,{status:403}) : new Response(blob);
  chrome.action = {onClicked:{addListener(){}}};
  chrome.downloads = {download:async options=>{
    window.download = options;
    throw Error('Download rejected');
  }};
  let listener;
  chrome.runtime = {onMessage:{addListener(fn){listener=fn}},sendMessage:async m=>{
    window.last = m;
    return new Promise(resolve=>listener(m,{},resolve));
  }};
  Object.defineProperty(navigator,'clipboard',{value:{
    writeText:async t=>{if(window.deny) throw Error(); window.copied=t},
    write:async items=>{window.image=(await items[0].getType('image/png')).size}
  }});
});
await p.addScriptTag({url:'/background/index.js?'+Date.now(),type:'module'});
await p.addScriptTag({url:'/content/index.js?'+Date.now(),type:'module'});
const check = (v,msg)=>{if(!v) throw Error(msg)};
const tool = name=>p.locator('[data-ptc='+name+']');
const panel = p.locator('[data-ptc-panel]');
const colors = ()=>panel.locator('nav button').allTextContents();
const open = async ()=>{
  await tool('palette').focus();
  await tool('palette').press('Enter');
  await panel.locator('canvas').waitFor({timeout:3000});
};
await open();
const initial = await colors();
check(new Set(initial).size===5,'five colors');
await p.waitForFunction(()=>document.querySelector('[data-ptc-panel]').getBoundingClientRect().left>650,null,{timeout:2000});
await p.screenshot({path:'ptc-colors.png'});
const marker = panel.locator('figure button').first();
const box = await marker.boundingBox();
await marker.press('ArrowRight');
check((await marker.boundingBox()).x!==box.x,'keyboard');
const r = await panel.locator('canvas').boundingBox();
await p.mouse.move(box.x+14,box.y+13);
await p.mouse.down();
await p.mouse.move(r.x+10,r.y+(initial[0]==='#FFAB78'?r.height-10:10),{steps:6});
await p.mouse.up();
const changed = await colors();
check(changed[0]!==initial[0] && changed.slice(1).join()===initial.slice(1).join(),'drag');
await panel.locator('nav button').first().click();
check(await p.evaluate(()=>window.copied)===changed[0],'single');
await panel.locator('footer button').click();
check(await p.evaluate(()=>window.copied)===changed.join(', '),'all');
await p.evaluate(()=>window.deny=true);
await panel.locator('footer button').click();
check((await panel.locator('output').innerText()).includes('blocked'),'denial');
await p.keyboard.press('Escape');
check(await tool('palette').evaluate(b=>b===document.activeElement),'focus');
await open();
check((await colors()).join()===initial.join(),'reset');
const closed = ()=>panel.waitFor({state:'detached',timeout:2000});
await p.evaluate(()=>history.pushState({},'','?next'));
await closed();
await open();
await p.evaluate(()=>document.querySelector('article').dataset.pinId='2');
await closed();
await p.evaluate(()=>window.fetch=async ()=>new Response(window.testBlob));
await tool('copy').focus();
await tool('copy').press('Enter');
await p.waitForFunction(()=>window.image>0,null,{timeout:2000});
await tool('download').press('Enter');
await p.locator('[data-ptc-toast=error]').waitFor({timeout:2000});
check(await p.evaluate(()=>window.download.filename==='sunrise.png'),'filename');
await p.evaluate(()=>document.querySelector('img').remove());
await tool('palette').press('Enter');
await panel.getByText(/Cannot read/).waitFor({timeout:2000});
await p.keyboard.press('Escape');
await p.evaluate(()=>document.querySelector('article').innerHTML='<video poster="https://i.pinimg.com/236x/poster.jpg"></video>');
await open();
check(await p.evaluate(()=>window.last.candidateUrl.endsWith('poster.jpg')),'poster');
await p.evaluate(()=>document.querySelector('article').remove());
await closed();
console.log('Palette browser scenarios passed');
