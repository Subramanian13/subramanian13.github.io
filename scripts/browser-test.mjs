import { chromium } from 'playwright';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4321';
const routes=['/','/experience/','/work/','/projects/','/achievements/','/about/','/contact/','/work/one8-agent/','/work/fraud-decision-engine/','/work/crm-synchronization/','/work/pyspark-engine/','/work/analytics-agent/','/work/product-matching/','/work/enterprise-banking/','/work/enterprise-analytics-assistant/','/work/enterprise-workflow-automation/','/work/external-integrations/','/work/support-operations/','/work/recommendation-optimization/','/work/document-intelligence/','/work/early-warning/','/work/ai-workflow-components/','/projects/devgtm/','/projects/unstall/','/projects/contextos/','/projects/invoiceflow/','/achievements/sih-2023/','/achievements/ai-agent-2024/','/404.html'];
const browser=await chromium.launch({headless:true});
let failures=[];
try{
 for(const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[430,932],[390,844],[360,800]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage();
  page.on('pageerror',e=>failures.push(`${width}x${height} JS: ${e.message}`));
  page.on('response',r=>{if(r.status()>=400)failures.push(`${width}x${height} HTTP ${r.status()}: ${r.url()}`)});
  for(const route of routes){const r=await page.goto(new URL(route,base).href,{waitUntil:'networkidle'});if(!r?.ok())failures.push(`${route}: HTTP ${r?.status()}`);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(overflow)failures.push(`${route}: horizontal overflow at ${width}`);const h1=await page.locator('h1').count();if(h1!==1)failures.push(`${route}: ${h1} H1 headings`);}
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();await page.goto(base,{waitUntil:'networkidle'});
 await page.locator('#menu-toggle').click();if(await page.locator('#mobile-menu').isHidden())failures.push('Mobile menu did not open');await page.keyboard.press('Escape');if(await page.locator('#mobile-menu').isVisible())failures.push('Escape did not close mobile menu');
 await page.locator('#theme-toggle').click();const theme=await page.locator('html').getAttribute('data-theme');await page.reload();if(await page.locator('html').getAttribute('data-theme')!==theme)failures.push('Theme did not persist');
 await page.goto(new URL('/work/',base).href);await page.getByRole('button',{name:'Machine Learning',exact:true}).click();const count=await page.locator('[data-work-item]:visible').count();if(count===0||count>=15)failures.push('Category filter failed');await page.locator('#company-filter').selectOption('DevRev');await page.locator('#reset-filters').click();if(await page.locator('[data-work-item]:visible').count()!==15)failures.push('Filter reset failed');if(await page.locator('#featured-section').isHidden()||await page.locator('#additional-section').isHidden())failures.push('Work sections did not reset');
 await page.goto(new URL('/projects/unstall/',base).href);const anchors=await page.locator('.product-anchor-nav a').count();if(anchors<4)failures.push('Product anchor navigation missing');await page.locator('.product-anchor-nav a[href="#architecture"]').click();if(!page.url().endsWith('#architecture'))failures.push('Product anchor failed');await page.locator('.gallery-open').first().click();if(!await page.locator('.gallery-dialog').isVisible())failures.push('Gallery did not open');await page.keyboard.press('Escape');if(await page.locator('.gallery-dialog').isVisible())failures.push('Escape did not close gallery');
 await context.close();
}finally{await browser.close();}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1}else console.log('Browser tests passed across 29 routes and 7 viewports.');
