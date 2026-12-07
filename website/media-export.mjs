for(const button of document.querySelectorAll('.png-export')){
 button.addEventListener('click',async()=>{
  const status=document.querySelector('.export-status');
  button.disabled=true;
  try{
   const src=new URL(button.dataset.src,location.origin);
   if(src.origin!==location.origin||!src.pathname.startsWith('/downloads/fact-'))throw Error('Invalid source');
   const img=new Image();img.src=src.href;await img.decode();
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;
   const context=canvas.getContext('2d');if(!context)throw Error('Canvas unavailable');
   context.drawImage(img,0,0,1080,1080);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Export failed');
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=button.dataset.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
   status.textContent='PNG download requested. Review the dated source and limitations before use.';
  }catch{status.textContent='PNG export unavailable. Use the SVG source instead.';}
  finally{button.disabled=false;}
 });
}
