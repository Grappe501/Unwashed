// Explicit user gestures only. No social SDK, tracking, automatic publishing or account access.
const SITE='https://unwashed-eggs.netlify.app';
const validURL=value=>{const u=new URL(value);if(u.origin!==SITE)throw Error('Unexpected share URL');return u.href;};
export function shareIntent(platform,{url,title,text,short}){
 url=validURL(url);
 const make=(base,params)=>{const u=new URL(base);for(const [key,value] of Object.entries(params))u.searchParams.set(key,value);return u.href;};
 switch(platform){
  case 'facebook':return make('https://www.facebook.com/sharer/sharer.php',{u:url});
  case 'x':return make('https://x.com/intent/tweet',{text:short,url});
  case 'linkedin':return make('https://www.linkedin.com/sharing/share-offsite/',{url});
  case 'bluesky':return make('https://bsky.app/intent/compose',{text:short+' '+url});
  case 'whatsapp':return make('https://wa.me/',{text:text+' '+url});
  case 'email':return 'mailto:?subject='+encodeURIComponent(title+' | Arkansas Unwashed Eggs')+'&body='+encodeURIComponent(text+'\n\n'+url);
  default:throw Error('Unsupported sharing platform');
 }
}
if(typeof document!=='undefined')for(const card of document.querySelectorAll('.share-card[data-url]')){
 const status=card.querySelector('.share-status'),url=validURL(card.dataset.url),source=validURL(card.dataset.source),title=card.dataset.title,short=card.dataset.short,text=card.querySelector('.share-text').textContent.trim().replace(/:$/,'');
 const payload={url,title,text,short};
 const full=text+'\n\nResearch: '+source+'\n'+url;
 const copy=async value=>{try{await navigator.clipboard.writeText(value);status.textContent='Copied. Review before posting.';}catch{status.textContent='Clipboard unavailable. Select the post and source link to copy manually.';}};
 card.querySelector('.copy-post').addEventListener('click',()=>copy(full));
 card.querySelector('.copy-link').addEventListener('click',()=>copy(url));
 card.querySelector('.share-post').addEventListener('click',async()=>{
  if(!navigator.share){await copy(full);return;}
  try{await navigator.share({title,text,url});status.textContent='Share dialog completed.';}catch(e){if(e.name!=='AbortError')status.textContent='Sharing unavailable. Choose a platform or copy the post.';}
 });
 const imageButton=card.querySelector('.share-image');
 if(imageButton){
  let imageFile=null;
  fetch(imageButton.dataset.image).then(response=>{if(!response.ok)throw Error('Image unavailable');return response.blob();}).then(blob=>{imageFile=new File([blob],imageButton.dataset.image.split('/').pop(),{type:'image/png'});}).catch(()=>{});
  imageButton.addEventListener('click',async()=>{
   if(imageFile&&navigator.share&&navigator.canShare?.({files:[imageFile]})){
    try{await navigator.share({files:[imageFile],title,text,url});status.textContent='Share dialog completed.';return;}catch(e){if(e.name==='AbortError')return;}
   }
   const a=document.createElement('a');a.href=imageButton.dataset.image;a.download=imageButton.dataset.image.split('/').pop();a.click();
   status.textContent='Save the graphic and attach it to your post.';
  });
 }
 for(const button of card.querySelectorAll('.social-platform'))button.addEventListener('click',()=>{
  const destination=shareIntent(button.dataset.platform,payload);
  if(button.dataset.platform==='email'){window.location.href=destination;return;}
  window.open(destination,'_blank','noopener,noreferrer');
  status.textContent='Review the content in the selected platform. Nothing is posted automatically.';
 });
}
