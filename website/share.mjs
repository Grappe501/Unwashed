for(const card of document.querySelectorAll('.share-card')){
 const status=card.querySelector('.share-status');
 const getText=btn=>{const text=card.querySelector('.share-text').textContent.trim();return btn.dataset.published==='true'?text+' '+new URL(btn.dataset.path,'https://unwashed-eggs.netlify.app').href:text.replace(/:$/,'');};
 const copy=async btn=>{try{await navigator.clipboard.writeText(getText(btn));status.textContent='Copied. Review before posting.';}catch{status.textContent='Clipboard unavailable; select the post and copy manually.';}};
 card.querySelector('.copy-post').addEventListener('click',e=>copy(e.currentTarget));
 card.querySelector('.share-post').addEventListener('click',async e=>{const btn=e.currentTarget;if(btn.dataset.published!=='true')return;if(!navigator.share){await copy(btn);return;}try{await navigator.share({text:getText(btn)});status.textContent='Share dialog completed.';}catch(err){if(err.name!=='AbortError')status.textContent='Sharing unavailable. Use Copy post instead.';}});
}
