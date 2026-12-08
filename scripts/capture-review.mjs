import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { buildContactSheets } from './build-contact-sheets.mjs';
import path from 'node:path';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4321';
const out = path.resolve(process.env.REVIEW_OUTPUT || 'review/slice-06/screenshots');
const captures = [
  ['01-home-light-viewport.png','/',1440,900,'light',false],['02-home-dark-viewport.png','/',1440,900,'dark',false],
  ['03-home-light-full.png','/',1440,900,'light',true],['04-home-dark-full.png','/',1440,900,'dark',true],
  ['05-experience-light-full.png','/experience/',1440,900,'light',true],['06-experience-dark-full.png','/experience/',1440,900,'dark',true],
  ['07-work-light-full.png','/work/',1440,900,'light',true],['08-work-dark-full.png','/work/',1440,900,'dark',true],
  ['09-work-filtered.png','/work/',1440,900,'light',true,'category'],['10-work-company-filtered.png','/work/',1440,900,'light',true,'company'],
  ['11-one8-case-study-full.png','/work/one8-agent/',1440,900,'light',true],['12-fraud-case-study-full.png','/work/fraud-decision-engine/',1440,900,'light',true],
  ['13-pyspark-case-study-full.png','/work/pyspark-engine/',1440,900,'light',true],['14-crm-case-study-full.png','/work/crm-synchronization/',1440,900,'light',true],
  ['15-projects-light-full.png','/projects/',1440,900,'light',true],['16-projects-dark-full.png','/projects/',1440,900,'dark',true],
  ['17-devgtm-full.png','/projects/devgtm/',1440,900,'light',true],['18-unstall-full.png','/projects/unstall/',1440,900,'light',true],
  ['19-contextos-full.png','/projects/contextos/',1440,900,'light',true],['20-invoiceflow-full.png','/projects/invoiceflow/',1440,900,'light',true],
  ['21-product-gallery-open.png','/projects/unstall/',1440,900,'light',false,'gallery'],
  ['22-achievements-light-full.png','/achievements/',1440,900,'light',true],['23-achievements-dark-full.png','/achievements/',1440,900,'dark',true],
  ['24-sih-case-study-full.png','/achievements/sih-2023/',1440,900,'light',true],
  ['25-about-light-full.png','/about/',1440,900,'light',true],['26-about-dark-full.png','/about/',1440,900,'dark',true],
  ['27-contact-light-full.png','/contact/',1440,900,'light',true],['28-contact-dark-full.png','/contact/',1440,900,'dark',true],
  ['29-404-page.png','/404.html',1440,900,'light',false],
  ['30-home-mobile-light-viewport.png','/',390,844,'light',false],['31-home-mobile-dark-viewport.png','/',390,844,'dark',false],
  ['32-home-mobile-full.png','/',390,844,'light',true],['33-experience-mobile-full.png','/experience/',390,844,'light',true],
  ['34-work-mobile-full.png','/work/',390,844,'light',true],['35-work-mobile-filtered.png','/work/',390,844,'light',true,'category'],
  ['36-professional-case-study-mobile.png','/work/one8-agent/',390,844,'light',true],['37-projects-mobile-full.png','/projects/',390,844,'light',true],
  ['38-product-case-study-mobile.png','/projects/contextos/',390,844,'light',true],['39-achievements-mobile-full.png','/achievements/',390,844,'light',true],
  ['40-about-mobile-full.png','/about/',390,844,'light',true],['41-contact-mobile-full.png','/contact/',390,844,'light',true],
  ['42-mobile-menu-open.png','/',390,844,'light',false,'menu'],
  ['43-mobile-gallery-open.png','/projects/unstall/',390,844,'light',false,'gallery'],
  ['44-home-tablet.png','/',768,1024,'light',true],['45-work-tablet.png','/work/',768,1024,'light',true],
  ['46-projects-tablet.png','/projects/',768,1024,'light',true],['47-experience-tablet.png','/experience/',768,1024,'light',true],
  ['48-case-study-tablet.png','/work/one8-agent/',768,1024,'light',true],
  ['49-home-large-desktop.png','/',1920,1080,'light',false],['50-projects-large-desktop.png','/projects/',1920,1080,'light',true],
  ['56-hdfc-case-study-full.png','/work/enterprise-banking/',1440,900,'light',true],
  ['57-ai-hackathon-full.png','/achievements/ai-agent-2024/',1440,900,'light',true],
];
const browser=await chromium.launch({headless:true});
const index=[];
try {
  await mkdir(out,{recursive:true});
  for(const [filename,route,width,height,theme,fullPage,interaction] of captures){
    console.log(`Preparing ${filename}`);
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1});
    await context.addInitScript(value=>{try{localStorage.setItem('theme',value)}catch{}},theme);
    const page=await context.newPage();
    const response=await page.goto(new URL(route,base).href,{waitUntil:'networkidle'});
    if(!response?.ok()) throw new Error(`${route}: HTTP ${response?.status()}`);
    await page.evaluate(()=>{document.querySelectorAll('img').forEach(img=>{img.loading='eager'});});
    await page.waitForFunction(()=>[...document.images].filter(img=>img.hasAttribute('src')).every(img=>img.complete),null,{timeout:15000});
    await page.evaluate(async()=>{await document.fonts.ready;if([...document.images].filter(img=>img.hasAttribute('src')).some(img=>img.naturalWidth===0))throw new Error('Image failed to load');});
    if(interaction==='category') await page.getByRole('button',{name:'Machine Learning',exact:true}).click();
    if(interaction==='company') await page.locator('#company-filter').selectOption('DevRev');
    if(interaction==='menu') await page.locator('#menu-toggle').click();
    if(interaction==='gallery'){await page.locator('.gallery-open').first().click();await page.waitForFunction(()=>{const img=document.querySelector('.gallery-dialog img');return img?.complete&&img.naturalWidth>0},{},{timeout:15000});}
    await page.screenshot({path:path.join(out,filename),fullPage,animations:'disabled'});
    index.push({filename,route,viewport:`${width}x${height}`,theme,fullPage,interaction:interaction||null});
    console.log(`Captured ${filename}`);
    await context.close();
  }
  index.push(...await buildContactSheets(out));
  await writeFile(path.resolve('review/slice-06/screenshot-index.md'),'# Screenshot index\n\n'+index.map(x=>`- ${x.filename}${x.route?` — ${x.route} · ${x.viewport} · ${x.theme}`:' — contact sheet'}`).join('\n')+'\n');
  console.log(`Captured ${index.length} screenshots/contact sheets in ${out}`);
} finally {await browser.close();}
