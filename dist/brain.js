let engine,ready=false,loading=false,pending,active=-1,epoch=0,progress='',noteTimer,alarm
function notice(s){let n=$('notice')||Object.assign(document.createElement('div'),{id:'notice'});if(modal.open)modal.append(n);else document.body.append(n);n.textContent=s;n.hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>{n.hidden=true;document.body.append(n)},4800)}
const digits=s=>s.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
function light(){document.body.classList.toggle('day');try{localStorage.nexusLight=document.body.classList.contains('day')?'day':'night'}catch{}}
try{if(localStorage.nexusLight==='day')document.body.classList.add('day')}catch{}
function help(){show('راهنمای دفتر','روی کارمند بزنید و سؤال بپرسید. برای تولید متن آزاد «مدل سبک» را باز کنید و Qwen را فعال کنید. در جزئیات پروژه می‌توانید هر مرحله را جدا اجرا کنید. پس از هشت مرحله، گزارش و جدول بودجه آماده می‌شوند.<div class="box">اطلاعات در این مرورگر ذخیره می‌شود. کارمندان به اینترنت یا حساب‌های شما دسترسی اجرایی ندارند. خروجی پروژه پیش‌نویس است.</div><button class="soft wide" onclick="modelPanel()">تنظیم مدل</button>')}
function modelPanel(){
 show('هوش مصنوعی تیم','<h3>مدل سبک فارسی</h3><p class="dim">بدون دانلود، نوع پروژه و موضوع پرسش را با شباهت متنی تشخیص می‌دهد و از الگوها پاسخ می‌سازد.</p><div class="box"><h3 dir="ltr">Qwen3 · 0.6B</h3><p>برای هر هشت نفر روی دستگاه شما متن تولید می‌کند. بار اول حدود ۶۱۸ مگابایت وزن مدل و چند فایل کمکی از Hugging Face و jsDelivr دریافت می‌شود. سرعت و کیفیت فارسی به دستگاه و پرسش بستگی دارد.</p><p class="accent" id="loadInfo">'+(ready?'فعال است':loading?progress:'رایگان، بدون کلید API')+'</p></div><button class="primary wide" onclick="switchEngine()">'+(loading?'لغو دریافت':ready?'بازگشت به مدل سبک':'فعال‌سازی Qwen')+'</button>','model')
}
function resetEngine(){clearTimeout(alarm);engine?.terminate();engine=null;ready=loading=false;pending?.reject(Error('لغو شد'));pending=null;$('engine').textContent='مدل سبک'}
function failed(){stop();resetEngine();if(view==='model')modelPanel();notice('اجرای Qwen ممکن نشد. اتصال، فضای ذخیره و حافظه مرورگر را بررسی کنید. مدل سبک فعال است.');render()}
function switchEngine(){
 let switching=ready||loading;stop()
 if(switching){resetEngine();modelPanel();render();return}
 if(location.protocol==='file:'){notice('برای مدل بزرگ نسخه وب را باز کنید.');return}
 loading=true;progress='در حال اتصال…';modelPanel();$('engine').textContent='در حال دریافت'
 try{
 engine=new Worker('worker.js',{type:'module'})
 engine.onerror=failed
 engine.onmessage=({data})=>{
 if(data.error)return failed()
 if(data.mb!=null){progress=num(data.mb)+' از ۶۱۸ مگابایت';if($('loadInfo'))$('loadInfo').textContent=progress;$('engine').textContent=num(Math.min(100,Math.round(data.mb/6.18)))+'٪';return}
 if(data.ready){stop();loading=false;ready=true;$('engine').textContent='Qwen3';if(view==='model')modelPanel();render();notice('مدل Qwen آماده است.');return}
 clearTimeout(alarm);let next=pending;pending=null;next?.resolve(data.answer)
 }
 engine.postMessage({})
 }catch{failed()}
}
function ask(prompt){return new Promise((resolve,reject)=>{pending={resolve,reject};alarm=setTimeout(failed,240000);engine.postMessage({prompt})})}
const industries=[
 ['قهوه کافه کافه‌داری اسپرسو دانه آسیاب نوشیدنی','دوستداران دم‌آوری خانگی','انتخاب روش آسیاب','دیدن قهوه‌ها','#573324 و #FFEACA','espresso'],
 ['فروشگاه فروش کالا آنلاین خرید پوشاک محصول لباس تجارت سفارش','خریداران بار اول','مقایسه قیمت و زمان ارسال','دیدن محصولات','#0E5952 و #E8FAE8','cart'],
 ['آموزش دوره تدریس مدرسه کلاس یادگیری زبان دانشجو درس','هنرجویان تازه‌کار','انتخاب سطح مناسب','آزمون تعیین سطح','#344899 و #FFF6D6','course'],
 ['نرم افزار اپلیکیشن برنامه نویسی برنامه‌نویسی سایت پلتفرم هوش مصنوعی ربات ابزار','کاربران آزمایشی','تکمیل اولین کار بدون راهنما','تجربه نسخه رایگان','#493694 و #DEF5FF','app'],
 ['رستوران غذا سفارش آشپزی کیک شیرینی نانوایی','مشتریان محلی','مشاهده مواد و زمان آماده‌سازی','مشاهده منو','#A23F2C و #FFEED5','food'],
 ['سفر گردشگری هتل تور مسافر اقامت رزرو','مسافران مستقل','بررسی هزینه و تاریخ‌های آزاد','بررسی تاریخ‌ها','#10677B و #FFEECE','trip'],
 ['خدمات مشاوره نوبت رزرو تعمیرات سالن','متقاضیان خدمات','برآورد زمان و هزینه','درخواست وقت','#29536B و #E0F5F0','service']
]
function classify(text,sets){
 const grams=t=>{let words=t.toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').split(/[^\p{L}]+/u).filter(w=>w.length>2)
 return new Set(words.flatMap(w=>[w+'!',w+'?',...Array.from({length:w.length-2},(_,i)=>w.slice(i,i+3))]))}
 let docs=sets.map(grams),q=grams(text),best=-1,max=.055
 let weight=x=>Math.log((docs.length+1)/(1+docs.filter(d=>d.has(x)).length))+1
 docs.forEach((d,i)=>{let sum=0,norm=0;for(let x of d){let w=weight(x)**2;norm+=w;if(q.has(x))sum+=w}let score=sum/Math.sqrt(norm*Math.max(1,q.size)*4);if(score>max){best=i;max=score}})
 return best
}
function budget(a){let total=Number(a.cash)||100;let spent=0;return ['ساخت','جذب مخاطب','محتوا','ذخیره'].map((k,i)=>{let v=i===3?total-spent:Math.floor(total*[.4,.3,.2][i]);spent+=v;return [k,v]})}
function budgetFile(j){let a=db.list[j],link=document.createElement('a');link.download='Nexus-Budget.csv';link.href=URL.createObjectURL(new Blob(['\ufeffبخش,'+(+a.cash?'تومان':'درصد')+'\r\n'+budget(a).map(x=>x.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
function plan(a){
 let k=classify(a.title+' '+a.brief,industries.map(x=>x[0]))
 let [,who,goal,cta,palette]=industries[k]||['','مخاطبان اولیه','بررسی نمونه و دریافت بازخورد','درخواست نمونه','#4731A8 و #EEF1FF']
 let cash=budget(a).map(([k,v])=>k+' '+num(v)+(+a.cash?' تومان':'٪')).join('، ')
 return ['هدف «'+a.brief+'» است. روز اول با ۵ نفر از '+who+' صحبت کنید. تا روز سوم نمونه‌ای برای '+goal+' بسازید و روز پنجم نتیجه را بسنجید.',
 'مخاطب پیشنهادی برای «'+a.title+'» '+who+' هستند. بپرسید آخرین بار برای '+goal+' به چه مشکلی برخوردند و چه راهی را انتخاب کردند.',
 'تقسیم پیشنهادی بودجه برای «'+a.title+'»\n'+cash,
 'پالت پیشنهادی «'+a.title+'» با رنگ‌های '+palette+' است. رنگ تیره را در دکمه «'+cta+'» و رنگ روشن را در زمینه استفاده کنید.',
 a.title+' | راه ساده‌تر برای '+goal+'\nویژه '+who+' · '+cta,
 'صفحه اول را با تیتر «'+a.title+'» و یک دکمه «'+cta+'» بسازید. پس از کلیک، فرم کوتاه برای '+goal+' و پیام تأیید نشان دهید.',
 'برای '+who+' یک ویدئوی کوتاه درباره '+goal+' و یک پست پرسش و پاسخ منتشر کنید. تعداد کلیک روی «'+cta+'» را بر بازدید تقسیم کنید.',
 'پیش از انتشار «'+a.title+'»، مسیر «'+cta+'» را روی موبایل بررسی کنید. معیار پیشنهادی موفقیت، تکمیل مسیر توسط حداقل ۴ نفر از ۵ کاربر آزمایشی است.']
}
function output(a){return base(a).map((x,i)=>a.results?.[i]||x)}
function control(){if(active!==-1&&!timer)return '<button class="line wide" onclick="stop();render()">لغو پردازش مرحله</button>';return p().n===8?'<button class="primary wide" onclick="report()">مشاهده خروجی</button>':'<button class="primary wide" onclick="toggle()">'+ic(timer?'pause':'play')+(timer?'توقف اجرا':p().n?'ادامه پروژه':'شروع پروژه')+'</button>'}
function stop(){epoch++;clearTimeout(timer);timer=null;active=-1;if(pending)resetEngine()}
function toggle(){if(timer){stop();render();return}if(pending)return notice('منتظر پایان پاسخ بمانید.');timer=setTimeout(step,150);render()}
const promptFor=(a,i)=>'تو '+names[i]+'، '+roles[i]+' هستی. پروژه «'+a.title+'». هدف پروژه «'+a.brief+'».\n'+(a.n?'آخرین تحویل تیم: '+output(a)[a.n-1].slice(0,320):'')
async function step(){
 let a=p(),j=a.n,i=order[j],id=epoch
 if(j>=8||pending||active!==-1)return
 active=i;render()
 try{
 let mode=ready&&j!==2
 let answer=mode?await ask(promptFor(a,i)+'\nوظیفه: '+tasks[j]+'، یک پیشنهاد اجرایی مشخص در سه جمله بنویس.'):plan(a)[j]
 if(id!==epoch)return
 ;(a.results??=[])[j]=answer;(a.labels??=[])[j]=j===2?'محاسبه محلی':mode?'Qwen3':'مدل سبک'
 a.n++;active=-1;log(i,'«'+tasks[j]+'» را تحویل داد.')
 if(a.n===8){stop()}else if(timer)timer=setTimeout(step,1800)
 render();if(a.n===8)notice('گزارش و جدول بودجه آماده‌اند.')
 }catch{if(id===epoch)failed()}
}
function chat(i){
 let a=p(),j=order.indexOf(i),msgs=a.chats[i]??=[]
 show(names[i]+' · '+roles[i],'<div class="flex">'+avatar(i)+tasks[j]+'<small class="push">'+(ready?'Qwen3':'مدل سبک')+'</small></div><div id="messages"><div class="box">سلام، من '+names[i]+' هستم. برای «'+esc(a.title)+'» چه کمکی می‌خواهید؟</div>'+msgs.map(([q,r,m])=>'<div class="box mine">'+esc(q)+'</div><div class="box">'+esc(r)+'<br><small>'+esc(m||'دموی قبلی')+'</small></div>').join('')+'</div><div class="flex"><button class="soft" onclick="reply(0)">وضعیت کار</button><button class="soft" onclick="reply(1)">پیشنهادت چیست؟</button></div><form id="send" class="flex"><input id="q" placeholder="پیام شما…" maxlength="400" required><button class="primary">ارسال</button></form><small id="hint">'+(ready?'پاسخ روی این دستگاه تولید می‌شود.':'حالت سبک برای پرسش‌های موضوعی است. برای گفت‌وگوی آزاد، Qwen را فعال کنید.')+'</small>','chat'+i)
 $('messages').scrollTop=999999
 window.reply=async k=>{
 let q=['وضعیت کار','پیشنهادت چیست؟',$('q').value.trim()][k];if(!q)return
 if(pending||timer&&ready)return notice('ابتدا اجرای پروژه را متوقف کنید یا منتظر پایان آن بمانید.')
 let idx=classify(q,['زمان برنامه زمانبندی تحویل','مخاطب مشتریان تحقیق','هزینه بودجه پول مالی قیمت','رنگ طراحی لوگو هویت','شعار پیام متن محتوا','صفحه ساخت سایت فنی','تبلیغات بازاریابی کمپین','کیفیت آزمون تست ریسک'])
 let stat=k===0||/وضعیت|پیشرفت|کجا/.test(q),mode=ready&&!stat
 $('hint').textContent='در حال نوشتن…'
 try{
 let r=stat?tasks[j]+(a.n>j?' تمام شده است.':a.n===j?' مرحله فعلی پروژه است.':' در صف تحویل است.'):mode?await ask(promptFor(a,i)+'\n'+msgs.slice(-2).map(([q,r])=>q+'\n'+r.slice(0,200)).join('\n')+'\nدرخواست کاربر: '+q):idx>=0?plan(a)[idx]:k===1||/پیشنهاد|وظیفه|نظرت/.test(q)?(j<a.n?output(a)[j]:plan(a)[j]):'در مدل سبک درباره بودجه، رنگ، مخاطب، زمان یا تبلیغات بپرسید. برای پاسخ آزاد Qwen را فعال کنید.'
 msgs.push([q,r,stat?'وضعیت پروژه':mode?'Qwen3':'مدل سبک']);save()
 if(view==='chat'+i&&modal.open)chat(i)
 }catch{if($('hint'))$('hint').textContent='پاسخ کامل نشد. دوباره تلاش کنید.'}
 }
 $('send').onsubmit=e=>{e.preventDefault();reply(2)}
}
function meeting(){
 if(pending)return notice('لطفاً صبر کنید تا پاسخ کامل شود.')
 stop();meet=true;render();show('جلسه تیمی','<p>کدام موضوع را بررسی کنیم؟</p>'+['بودجه پروژه','برنامه معرفی','برنامه تحویل'].map((s,j)=>'<button class="line wide foot" onclick="discuss('+j+')">'+s+'</button>').join('')+'<p class="dim foot">در جلسه، پیشنهاد سه عضو تیم را مرور می‌کنید. ادامه پروژه را پس از جلسه بزنید.</p>')
}
function discuss(j){log(0,'جلسه تیمی را برگزار کرد.');render();show('جلسه درباره «'+esc(p().title)+'»',[[2,6,0],[1,4,6],[0,5,7]][j].map(k=>'<div class="box"><b class="accent">'+names[order[k]]+'</b> · '+(k<p().n?'تحویل‌شده':'پیشنهاد سبک')+'<br>'+esc(k<p().n?output(p())[k]:plan(p())[k])+'</div>').join('')+'<button class="primary wide" onclick="modal.close()">پایان جلسه</button>')}
render()
