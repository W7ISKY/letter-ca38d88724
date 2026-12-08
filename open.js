async function openLetter() {
  const status = document.getElementById('message');
  const fragment = location.hash.slice(1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) {
    status.textContent = 'افتحي الرابط الكامل الذي وصلكِ لقراءة الرسالة.';
    return;
  }
  try {
    const rawKey = Uint8Array.from(atob(fragment.replace(/-/g,'+').replace(/_/g,'/')+'='), c=>c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw',rawKey,{name:'AES-GCM'},false,['decrypt']);
    const response = await fetch('./letter.bin',{credentials:'omit',referrerPolicy:'no-referrer'});
    if (!response.ok) throw new Error('fetch');
    const packet = new Uint8Array(await response.arrayBuffer());
    const clear = await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.subarray(0,12)},key,packet.subarray(12));
    const frame = document.getElementById('reader');
    frame.srcdoc = new TextDecoder().decode(clear);
    frame.hidden = false;
    status.hidden = true;
  } catch {
    status.textContent = 'تعذّر فتح الرسالة. تأكدي من الاتصال وافتحي الرابط الكامل مرة أخرى.';
  }
}
openLetter();
