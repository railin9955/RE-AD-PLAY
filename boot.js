/* 이용 안내: notice.html의 본문을 대화상자로 보여 준다. 읽지 못하면 링크가 원래대로 새 창을 연다 */
document.addEventListener('click',async e=>{const a=e.target.closest('[data-nt]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
 const box=document.getElementById('nt-in');
 try{if(!box.childElementCount){const r=await fetch('notice.html');if(!r.ok)throw 0;box.append(...new DOMParser().parseFromString(await r.text(),'text/html').querySelector('main').children)}document.getElementById('d-nt').showModal();box.scrollTop=0}catch{window.open('notice.html','_blank','noopener')}});
boot();
