(()=>{
const f=document.querySelector('#form'), b=f.querySelector('button'), msg=document.querySelector('#msg'), status=document.querySelector('#capacity');
const c=window.COFFEE_CONFIG; let busy=false, remaining=null;
async function rpc(name,body={}){
 if(!c||c.url.includes('YOUR_')||c.key.includes('YOUR_'))throw Error('설정 필요');
 const r=await fetch(c.url.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',...(c.key.startsWith('eyJ')?{Authorization:'Bearer '+c.key}:{})},body:JSON.stringify(body)});
 if(!r.ok)throw Error('접속 오류'); return r.json();
}
async function refresh(){try{remaining=await rpc('coffee_remaining');status.textContent=remaining===0?'신청이 마감되었습니다.':`잔여 ${remaining}명 / 정원 7명`; b.disabled=busy||remaining===0;}catch{status.textContent='접수 서버에 연결할 수 없습니다.'; b.disabled=true;}}
f.addEventListener('submit',async e=>{e.preventDefault();if(busy||remaining===0)return;busy=true;b.disabled=true;msg.textContent='접수 중…';const d=new FormData(f);try{const result=await rpc('coffee_register',{p_name:d.get('name'),p_phone:d.get('phone'),p_taste:d.get('taste'),p_question:d.get('question'),p_consent:d.get('consent')==='on'});const messages={ok:'신청이 완료되었습니다!',full:'정원이 모두 찼습니다.',duplicate:'이미 신청한 전화번호입니다.',invalid:'입력 내용을 확인해 주세요.'};msg.textContent=messages[result]||'접수 결과를 확인할 수 없습니다.';if(result==='ok')f.reset();}catch{msg.textContent='접수 결과를 확인할 수 없습니다. 다시 시도해 주세요.';}finally{busy=false;await refresh();}});refresh();setInterval(()=>{if(!busy)refresh()},15000);
})();
