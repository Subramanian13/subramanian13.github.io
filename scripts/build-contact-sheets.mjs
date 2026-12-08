import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import path from 'node:path';

export async function buildContactSheets(out){
  const sheets=[
    ['51-desktop-overview.png',['01-home-light-viewport.png','05-experience-light-full.png','07-work-light-full.png','15-projects-light-full.png','22-achievements-light-full.png','25-about-light-full.png','27-contact-light-full.png'],3,600,420],
    ['52-mobile-overview.png',['30-home-mobile-light-viewport.png','33-experience-mobile-full.png','34-work-mobile-full.png','37-projects-mobile-full.png','39-achievements-mobile-full.png','40-about-mobile-full.png','41-contact-mobile-full.png','42-mobile-menu-open.png'],2,600,800],
    ['53-professional-case-studies-overview.png',['11-one8-case-study-full.png','12-fraud-case-study-full.png','13-pyspark-case-study-full.png','14-crm-case-study-full.png'],2,720,480],
    ['54-product-case-studies-overview.png',['17-devgtm-full.png','18-unstall-full.png','19-contextos-full.png','20-invoiceflow-full.png'],2,720,480],
    ['55-theme-comparison.png',['01-home-light-viewport.png','02-home-dark-viewport.png','07-work-light-full.png','08-work-dark-full.png'],2,720,480],
  ];
  const index=[];
  for(const [filename,files,cols,tileW,tileH] of sheets){
    const rows=Math.ceil(files.length/cols),composites=[];
    for(let i=0;i<files.length;i++){
      const raw=await readFile(path.join(out,files[i]));
      const meta=await sharp(raw).metadata();
      const cropH=Math.min(meta.height,meta.width<600?844:900);
      const thumb=await sharp(raw).extract({left:0,top:0,width:meta.width,height:cropH}).resize(tileW-24,tileH-56,{fit:'inside'}).png().toBuffer();
      const info=await sharp(thumb).metadata();
      const left=(i%cols)*tileW+Math.floor((tileW-info.width)/2);
      const top=Math.floor(i/cols)*tileH+44+Math.floor((tileH-56-info.height)/2);
      const label=Buffer.from(`<svg width="${tileW}" height="35"><text x="12" y="24" fill="#171c1c" font-size="17" font-family="Arial">${files[i]}</text></svg>`);
      composites.push({input:thumb,left,top},{input:label,left:(i%cols)*tileW,top:Math.floor(i/cols)*tileH});
    }
    await sharp({create:{width:cols*tileW,height:rows*tileH,channels:3,background:'#f7f7f4'}}).composite(composites).png().toFile(path.join(out,filename));
    index.push({filename,contactSheet:true,sourceFiles:files});
    console.log(`Created ${filename}`);
  }
  return index;
}
if(process.argv[1]?.endsWith('build-contact-sheets.mjs')){
  const out=path.resolve(process.env.REVIEW_OUTPUT||'review/slice-06/screenshots');
  await buildContactSheets(out);
}
