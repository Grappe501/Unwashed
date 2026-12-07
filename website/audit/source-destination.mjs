// Known destination problems must not count as successfully reached documents.
export function classifyResponse({url,finalUrl,status,ok,redirected}){
 const destination=new URL(finalUrl||url);
 if(destination.hostname==='unblock.federalregister.gov')return 'access_block_destination';
 if(ok&&redirected&&new URL(url).hostname==='swnydlfc.cce.cornell.edu'&&new URL(url).pathname==='/submission.php'&&destination.hostname==='cce.cornell.edu'&&destination.pathname.replace(/\/$/,'')==='/southwest-new-york-dairy-livestock-and-field-crops')return 'destination_mismatch';
 return ok?(redirected?'redirect_reachable':'reachable'):status===404||status===410?'not_found':status===401||status===403||status===429?'access_limited':'http_error';
}
