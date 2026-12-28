'use strict';
const API='https://qbatrszhaifupxqfakxm.supabase.co';
const PUBLIC_KEY='sb_publishable_yIUXJq10jrAYESCvq7fvhw_xIuIM6yX';
let credentials=null,account=null,refreshing=null,busy=false,authEpoch=0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const thaiDate=v=>v?new Date(v).toLocaleString('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'}):'—';
const statusName=s=>({active:'ใช้งานได้',pending:'รออนุมัติ',expired:'หมดอายุ',suspended:'ระงับบัญชี',approved:'อนุมัติแล้ว',rejected:'ไม่อนุมัติ'}[s]||s||'—');
function errorText(e){return ({'Active membership required':'สิทธิสมาชิกหมดอายุหรือยังไม่ได้รับอนุมัติ','Administrator access required':'ไม่มีสิทธิผู้ดูแลระบบ','A payment is already pending':'มีรายการรอตรวจสอบอยู่แล้ว','Invalid login credentials':'อีเมลหรือรหัสผ่านไม่ถูกต้อง','Email not confirmed':'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ'}[e.message]||e.message||'เกิดข้อผิดพลาด');}
async function request(path,body,token,method='POST'){
 const headers={apikey:PUBLIC_KEY,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 const res=await fetch(API+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 const raw=await res.text();let data=null;
 if(raw){try{data=JSON.parse(raw)}catch{data=raw}}
 if(!res.ok)throw Error(data?.message||data?.msg||data?.error_description||data?.error||'HTTP '+res.status);
 return data;
}
function setCredentials(data){credentials={access_token:data.access_token,refresh_token:data.refresh_token,expires:Date.now()+Number(data.expires_in||3600)*1000};}
async function token(){
 if(!credentials)throw Error('กรุณาเข้าสู่ระบบใหม่');
 if(credentials.expires-Date.now()>60000)return credentials.access_token;
 if(!refreshing){const epoch=authEpoch;refreshing=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:credentials.refresh_token}).then(d=>{if(epoch!==authEpoch)throw Error('Session ended');setCredentials(d);return d.access_token}).finally(()=>{refreshing=null})}
 return refreshing;
}
async function rpc(name,params={}){const epoch=authEpoch;const result=await request('/rest/v1/rpc/'+name,params,await token());if(epoch!==authEpoch)throw Error('Session ended');return result}
function setMessage(msg,ok=false){let el=document.getElementById('message');if(!el){el=document.createElement('p');el.id='message';el.setAttribute('role','status');app.prepend(el)}el.className=ok?'feedback':'feedback bad';el.textContent=msg;}
async function action(fn){if(busy)return;busy=true;try{await fn()}catch(e){setMessage(errorText(e))}finally{busy=false}}
function clearExam(){clearInterval(clock);session=null;bank=[];}
function authPage(kind='login',message=''){
 clearExam();screen='auth';document.getElementById('logout').hidden=!credentials;
 const signup=kind==='signup',reset=kind==='reset',recovery=kind==='recovery';
 app.innerHTML=`<div class="home-shell member-shell"><section class="hero"><div class="hero-copy"><div class="eyebrow">AISA · MEMBERSHIP EDITION</div><h1>Welcome to<br>Online AISA Pre-Exam</h1><p>ฝึกทำข้อสอบ AISA เตรียมความพร้อมก่อนสอบจริง</p></div></section><section class="member-grid"><div class="member-intro"><div class="welcome-portrait" aria-hidden="true"></div><h2>เริ่มต้นเส้นทางการลงทุน</h2><p>452 ข้อ · 6 บทเรียน<br>Learning Mode และ Exam Mode</p><strong class="price">1,000 บาท</strong><p>สิทธิสมาชิก 6 เดือน</p></div><section class="panel member-form"><h2>${signup?'สมัครสมาชิก':reset?'ลืมรหัสผ่าน':recovery?'ตั้งรหัสผ่านใหม่':'เข้าสู่ระบบสมาชิก'}</h2><p class="sub">Syndustry Academy</p><form id="authForm" class="form-grid">${signup?'<label>ชื่อ-นามสกุล<input name="full_name" required maxlength="120" autocomplete="name"></label>':''}${recovery?'':'<label>อีเมล<input type="email" name="email" required autocomplete="email"></label>'}${reset?'':`<label>รหัสผ่าน<input type="password" name="password" required ${signup||recovery?'minlength="8"':''} autocomplete="${signup||recovery?'new-password':'current-password'}"></label>`}<button class="primary full" type="submit">${signup?'สมัครสมาชิก':reset?'ส่งลิงก์ตั้งรหัสผ่าน':recovery?'บันทึกรหัสผ่านใหม่':'เข้าสู่ระบบ'}</button></form><div id="message" role="status"></div><div class="row between member-links"><button class="textbtn" id="authSwitch">${kind==='login'?'สมัครสมาชิกใหม่':'กลับสู่หน้าเข้าสู่ระบบ'}</button>${kind==='login'?'<button class="textbtn" id="forgot">ลืมรหัสผ่าน?</button>':''}</div><p class="fine">การสมัครยังไม่เปิดสิทธิสอบ ต้องได้รับการอนุมัติการชำระเงินก่อน</p></section></section></div>`;
 if(message)setMessage(message,true);
 document.getElementById('authSwitch').onclick=()=>{if(recovery)credentials=null;authPage(kind==='login'?'signup':'login')};
 document.getElementById('forgot')?.addEventListener('click',()=>authPage('reset'));
 document.getElementById('authForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);action(async()=>{
 const email=String(f.get('email')||'').trim(),password=f.get('password'),redirect=location.origin+location.pathname;
 if(reset){await request('/auth/v1/recover?redirect_to='+encodeURIComponent(redirect),{email});setMessage('หากบัญชีมีอยู่ ระบบจะส่งลิงก์ไปยังอีเมล โปรดตรวจกล่องจดหมาย',true);return}
 if(recovery){await request('/auth/v1/user',{password},await token(),'PUT');await logout();authPage('login','ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบ');return}
 const d=signup?await request('/auth/v1/signup?redirect_to='+encodeURIComponent(redirect),{email,password,data:{full_name:String(f.get('full_name')).trim()}}):await request('/auth/v1/token?grant_type=password',{email,password});
 if(!d?.access_token){authPage('login','สมัครแล้ว กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ');return}
 setCredentials(d);await portal();
 });};
}
async function logout(){
 const old=credentials;authEpoch++;credentials=null;account=null;clearExam();document.getElementById('logout').hidden=true;
 if(old)try{await request('/auth/v1/logout',undefined,old.access_token)}catch{}
 authPage();
}
async function portal(){
 clearExam();screen='portal';account=await rpc('aisa_account');if(!account)throw Error('ไม่พบข้อมูลสมาชิก กรุณาติดต่อผู้ดูแล');
 document.getElementById('logout').hidden=false;
 app.innerHTML=`<section class="panel member-panel"><div class="row between"><div><div class="qmeta">MEMBER PORTAL</div><h1>ยินดีต้อนรับ ${esc(account.name)}</h1><p class="sub">${esc(account.email)}</p></div><span class="member-badge ${account.active?'active':''}">${esc(statusName(account.status))}</span></div><div class="summary"><span>วันหมดอายุสมาชิก</span><b>${thaiDate(account.expires_at)}</b></div><div class="row member-actions">${account.active?'<button class="primary" id="enterExam">เข้าสู่ระบบฝึกสอบ</button>':''}${account.admin?'<button class="secondary" id="admin">จัดการสมาชิก (Admin)</button>':''}<button class="secondary" id="refresh">อัปเดตสถานะ</button></div></section><section class="panel member-panel"><h2>แจ้งการชำระเงิน / ต่ออายุสมาชิก</h2><p>ค่าสมาชิก 1,000 บาท / 6 เดือน กรุณาติดต่อ <a href="mailto:syndustrycompany@gmail.com">syndustrycompany@gmail.com</a> เพื่อขอรายละเอียดการโอนและส่งหลักฐานก่อนแจ้งเลขอ้างอิงด้านล่าง</p>${account.status==='suspended'?'<p>บัญชีถูกระงับ กรุณาติดต่อผู้ดูแล</p>':`<form id="paymentForm" class="form-grid"><label>เลขอ้างอิงการโอน<input name="reference" required minlength="3" maxlength="150" placeholder="ระบุเลขอ้างอิงจากสลิป"></label><button class="primary" type="submit">แจ้งการชำระเงิน</button></form>`}<p class="fine">การบันทึกรายการไม่ได้ยืนยันว่าได้รับเงิน ผู้ดูแลจะตรวจสอบหลักฐานก่อนอนุมัติ</p><div id="message" role="status"></div><h3>ประวัติการแจ้งชำระเงิน</h3>${account.payments.length?account.payments.map(p=>`<div class="histrow"><span>${esc(p.reference)} · ${thaiDate(p.created_at)}</span><b>${esc(statusName(p.status))}</b></div>`).join(''):'<p class="fine">ยังไม่มีรายการ</p>'}</section>`;
 document.getElementById('enterExam')?.addEventListener('click',()=>action(openExam));
 document.getElementById('admin')?.addEventListener('click',()=>action(adminPage));
 document.getElementById('refresh').onclick=()=>action(portal);
 document.getElementById('paymentForm')?.addEventListener('submit',e=>{e.preventDefault();const ref=String(new FormData(e.target).get('reference')).trim();action(async()=>{await rpc('aisa_notify_payment',{p_reference:ref});await portal();setMessage('บันทึกรายการรอตรวจสอบแล้ว',true)})});
}
async function adminPage(){
 const data=await rpc('aisa_admin_list');screen='admin';const m=data.members,p=data.payments;
 const real=p.filter(x=>!(x.reference||'').startsWith('TEST-'));
 app.innerHTML=`<section class="panel member-panel"><div class="row between"><div><div class="qmeta">ADMINISTRATION</div><h1>จัดการสมาชิก AISA</h1></div><button class="secondary" id="backPortal">กลับหน้าสมาชิก</button></div><div class="admin-stats">${[['สมาชิก (ไม่รวม Admin)',m.filter(x=>!x.admin).length],['Active',m.filter(x=>x.status==='active'&&!x.admin).length],['รอตรวจสอบเงิน',real.filter(x=>x.status==='pending').length],['ยอดอนุมัติ (ไม่รวม TEST)',real.filter(x=>x.status==='approved').reduce((s,x)=>s+Number(x.amount),0).toLocaleString('th-TH')+' ฿']].map(([l,v])=>`<div><span>${l}</span><strong>${v}</strong></div>`).join('')}</div><div id="message" role="status"></div><h2>รายการชำระเงิน</h2><p class="fine">ตรวจสลิปและยอดเงินจริงนอกระบบ รวมถึงตรวจเลขอ้างอิงซ้ำ ก่อนกดอนุมัติ</p><div class="table-scroll"><table class="admin-table"><thead><tr><th>อีเมล</th><th>เลขอ้างอิง</th><th>ยอด</th><th>สถานะ</th><th>ดำเนินการ</th></tr></thead><tbody>${p.map(x=>`<tr><td>${esc(x.email)}</td><td>${esc(x.reference)}${(x.reference||'').startsWith('TEST-')?' (ทดสอบ)':''}</td><td>${Number(x.amount).toLocaleString()}</td><td>${esc(statusName(x.status))}</td><td>${x.status==='pending'?`<button class="primary" data-approve="${esc(x.id)}">อนุมัติ</button> <button class="secondary" data-reject="${esc(x.id)}">ปฏิเสธ</button>`:'—'}</td></tr>`).join('')}</tbody></table></div><h2 class="mt">สมาชิกทั้งหมด</h2><div class="table-scroll"><table class="admin-table"><thead><tr><th>ชื่อ</th><th>อีเมล</th><th>สถานะ</th><th>หมดอายุ</th><th>การจัดการ</th></tr></thead><tbody>${m.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${x.admin?'Admin':esc(statusName(x.status))}</td><td>${thaiDate(x.expires_at)}</td><td>${x.admin?'—':`<button class="secondary" data-suspend="${esc(x.id)}" data-value="${x.status!=='suspended'}">${x.status==='suspended'?'ยกเลิกระงับ':'ระงับบัญชี'}</button>`}</td></tr>`).join('')}</tbody></table></div></section>`;
 document.getElementById('backPortal').onclick=()=>action(portal);
 app.querySelectorAll('[data-suspend]').forEach(b=>b.onclick=()=>{if(!confirm('ยืนยันเปลี่ยนสถานะการระงับบัญชี?'))return;action(async()=>{await rpc('aisa_set_suspension',{p_user_id:b.dataset.suspend,p_suspend:b.dataset.value==='true'});await adminPage();setMessage('เปลี่ยนสถานะแล้ว',true)})});
 app.querySelectorAll('[data-approve],[data-reject]').forEach(b=>b.onclick=()=>{const approve=!!b.dataset.approve;if(!confirm(approve?'ยืนยันว่าตรวจสอบยอดเงินจริงและหลักฐานแล้ว?':'ปฏิเสธรายการนี้?'))return;action(async()=>{await rpc(approve?'approve_aisa_payment':'aisa_reject_payment',{p_payment_id:b.dataset.approve||b.dataset.reject});await adminPage();setMessage('บันทึกผลเรียบร้อย',true)})});
}
async function openExam(){
 const counts=await rpc('aisa_counts');bank=counts.flatMap(x=>Array.from({length:Number(x.count)},()=>({chapter:x.chapter})));if(!bank.length)throw Error('ยังไม่ได้ติดตั้งคลังข้อสอบ');
 selected=new Set([1,2,3,4,5,6]);count=20;home();
}
document.getElementById('logout').onclick=()=>{if(screen==='exam'&&!confirm('ออกจากระบบและละทิ้งชุดข้อสอบนี้หรือไม่?'))return;logout()};
function boot(){
 const hash=new URLSearchParams(location.hash.slice(1));if(hash.has('access_token')){history.replaceState(null,'',location.pathname+location.search);if(hash.get('type')==='recovery'){setCredentials({access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token'),expires_in:hash.get('expires_in')});authPage('recovery');return}}
 authPage();
}
