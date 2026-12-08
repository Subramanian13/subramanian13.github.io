import {chromium} from 'playwright';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4321';
const routes=['/','/experience/','/work/','/projects/','/achievements/','/about/','/contact/','/work/one8-agent/','/work/fraud-decision-engine/','/projects/unstall/','/projects/invoiceflow/','/achievements/sih-2023/'];
const browser=await chromium.launch({headless:true});const problems=[];const timings=[];
try{
 for(const width of [360,390,430,768,1440]){
  const context=await browser.newContext({viewport:{width,height:width<500?932:900},reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>problems.push(`JS: ${e.message}`));page.on('response',r=>{if(r.status()>=400)problems.push(`HTTP ${r.status()}: ${r.url()}`)});
  for(const route of routes){await page.goto(new URL(route,base).href,{waitUntil:'networkidle'});const result=await page.evaluate(()=>{
    const missingAlt=[...document.images].filter(i=>!i.hasAttribute('alt')).length;
    const unnamedButtons=[...document.querySelectorAll('button')].filter(b=>!(b.getAttribute('aria-label')||b.textContent?.trim())).length;
    const unnamedLinks=[...document.querySelectorAll('a')].filter(a=>!(a.getAttribute('aria-label')||a.textContent?.trim()||a.querySelector('img[alt]'))).length;
    const badExternal=[...document.querySelectorAll('a[href^="http"]')].filter(a=>{try{return !new URL(a.href).hostname}catch{return true}}).length;
    return {lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,missingAlt,unnamedButtons,unnamedLinks,badExternal,overflow:document.documentElement.scrollWidth>innerWidth+1,nav:document.querySelectorAll('nav[aria-label]').length};
   });for(const [key,value] of Object.entries(result)){if((key==='lang'&&!value)||(key==='h1'&&value!==1)||(key==='nav'&&value<1)||(typeof value==='number'&&value>0&&['missingAlt','unnamedButtons','unnamedLinks','badExternal'].includes(key))||(key==='overflow'&&value))problems.push(`${route} ${width}px: ${key}=${value}`)}
   if(width===1440&&['/','/projects/','/work/'].includes(route)){const t=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {route:location.pathname,domContentLoaded:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),transfer:Math.round(n.transferSize/1024)}});timings.push(t)}
  }
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const page=await context.newPage();await page.goto(new URL('/projects/unstall/',base).href);await page.locator('.gallery-open').first().click();const before=await page.locator('.gallery-dialog img').getAttribute('src');await page.keyboard.press('ArrowRight');const after=await page.locator('.gallery-dialog img').getAttribute('src');if(before===after)problems.push('Gallery ArrowRight did not change image');await page.keyboard.press('Escape');if(await page.locator('.gallery-dialog').isVisible())problems.push('Gallery Escape did not close');await context.close();
}finally{await browser.close()}
console.log(JSON.stringify({routes:routes.length,widths:5,timings,problems},null,2));if(problems.length)process.exitCode=1;
