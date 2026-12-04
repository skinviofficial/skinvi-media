(function(){
var P=window.PRODUCTS||[];
function $(s,r){return (r||document).querySelector(s)}function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function get(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var mem=[];function saved(){var s=get('sv_saved');return s.length?s:mem}
function toggleSave(sl){var s=saved().slice(),i=s.indexOf(sl);if(i<0)s.push(sl);else s.splice(i,1);mem=s;set('sv_saved',s);return i<0}
function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML}
// hearts
$$('.heart').forEach(function(b){var sl=b.dataset.s;if(saved().indexOf(sl)>=0)b.classList.add('on');b.onclick=function(e){e.preventDefault();b.classList.toggle('on',toggleSave(sl))}});
// buy click tracking
$$('a[rel~=sponsored]').forEach(function(a){a.addEventListener('click',function(){try{if(window.CLICK_URL&&navigator.sendBeacon)navigator.sendBeacon(window.CLICK_URL,JSON.stringify({p:a.dataset.p||'',r:a.dataset.r||'',t:Date.now()}))}catch(e){}})});
// generic form posting
function wire(id,url,ok,fail){var f=document.getElementById(id);if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var m=f.querySelector('.msg');var u=window[url];if(!u){m.textContent='Submissions open when the site launches. Thank you for your patience.';return}fetch(u,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(r){m.textContent=r.ok?ok:fail;if(r.ok)f.reset()}).catch(function(){m.textContent=fail})})}
wire('sf','SUGGEST_URL','Thank you. Your suggestion is in.','Something went wrong. Please try again.');
wire('rf','REVIEW_URL','Thank you. Your review will appear once it is checked.','Something went wrong. Please try again.');
// shop filters
var shop=$('.shop');if(shop&&$('.sw')){var st={g:'all',f:{},q:''};
function apply(){var n=0;$$('.sw').forEach(function(c){var ok=true;var fs=(c.dataset.f||'').split(' ');for(var k in st.f){if(st.f[k]&&fs.indexOf(k)<0)ok=false}if(st.q&&c.dataset.t.indexOf(st.q)<0)ok=false;c.style.display=ok?'':'none';if(ok)n++});
$$('.grp').forEach(function(g){var vis=$$('.sw',g).some(function(c){return c.style.display!=='none'});g.style.display=(vis&&(st.g==='all'||g.dataset.g===st.g))?'':'none'});var e=$('#none');if(e)e.style.display=n?'none':'block';var c=$('#count');if(c)c.textContent=n+' product'+(n==1?'':'s')}
$$('.chip').forEach(function(c){c.onclick=function(){$$('.chip').forEach(function(x){x.classList.remove('on')});c.classList.add('on');st.g=c.dataset.g;apply()}});
$$('.fac').forEach(function(b){b.onclick=function(){var k=b.dataset.k;st.f[k]=!st.f[k];b.classList.toggle('on',st.f[k]);apply()}});
var q=$('#q');if(q)q.oninput=function(){st.q=q.value.toLowerCase().trim();apply()};apply()}
// saved page
var sv=$('#savedlist');if(sv){var s=saved();var items=P.filter(function(p){return s.indexOf(p.slug)>=0});sv.innerHTML=items.length?items.map(function(p){return '<a class="sc" href="'+p.slug+'.html"><span class="sb">'+esc(p.brand)+'</span><span class="sn">'+esc(p.name)+'</span><span class="sm">'+esc(p.verdict)+'</span></a>'}).join(''):'<p class="note">Nothing saved yet. Tap the heart on any product in the Shop.</p>';
var cp=$('#copy');if(cp)cp.onclick=function(){var t=items.map(function(p){return p.brand+' '+p.name}).join('\n');try{navigator.clipboard.writeText(t);cp.textContent='Copied'}catch(e){cp.textContent='Copy not available'}}}
// tabs
var tabs=$$('.tab');if(tabs.length){function show(id){tabs.forEach(function(t){t.classList.toggle('on',t.dataset.t===id)});$$('.panel').forEach(function(p){p.style.display=p.id===id?'block':'none'})}
tabs.forEach(function(t){t.onclick=function(){show(t.dataset.t);history.replaceState(null,'','#'+t.dataset.t)}});show((location.hash||'#checker').slice(1)||'checker');if(!$('#'+(location.hash||'#checker').slice(1)))show('checker')}
// ingredient checker
var R=[
{n:'Fragrance',c:'fragrance',s:2,k:['fragrance','parfum','perfume','aroma'],w:'Scent mixtures are a common cause of contact allergy and irritation. "Unscented" products can still contain masking fragrance.',tags:['sensitive']},
{n:'Fragrance allergens',c:'fragrance',s:2,k:['limonene','linalool','geraniol','citronellol','eugenol','isoeugenol','cinnamal','citral','coumarin','farnesol','benzyl salicylate','benzyl benzoate','benzyl cinnamate','hydroxycitronellal','hexyl cinnamal','amyl cinnamal','evernia'],w:'Scent compounds among the most commonly reported fragrance allergens.',tags:['sensitive']},
{n:'Essential oils and menthol',c:'fragrance',s:2,k:['essential oil','lavandula','mentha','menthol','peppermint','eucalyptus','melaleuca','tea tree','camphor','peel oil','cinnamomum','citrus'],w:'Plant oils and cooling agents can sting or sensitize some skin, especially on the face.',tags:['sensitive']},
{n:'Drying alcohols',c:'alcohol',s:1,k:['alcohol denat','sd alcohol','isopropyl alcohol'],exact:['alcohol','ethanol'],w:'Can feel drying or stinging, more so when listed near the top. Fatty alcohols such as cetyl, stearyl and cetearyl alcohol are different and are not flagged.',tags:['sensitive']},
{n:'Strong actives',c:'active',s:2,k:['retinol','retinal','retinaldehyde','tretinoin','adapalene','tazarotene','glycolic acid','lactic acid','mandelic acid','salicylic acid','ascorbic acid','benzoyl peroxide'],w:'Effective but can irritate. Introduce slowly, use sunscreen daily, and check with a doctor first if you are pregnant, nursing or treating a skin condition.',tags:['sensitive','pregnancy']},
{n:'Retinoids',c:'active',s:3,k:['retinol','retinal','retinaldehyde','tretinoin','adapalene','tazarotene','retinyl','hydroxypinacolone retinoate'],w:'Retinoids are usually paused in pregnancy and while trying to conceive. Ask your doctor before using one.',tags:['pregnancy'],only:['pregnancy']},
{n:'Sensitizing preservatives',c:'preservative',s:2,k:['methylisothiazolinone','methylchloroisothiazolinone','dmdm hydantoin','quaternium-15','imidazolidinyl urea','diazolidinyl urea','formaldehyde','bronopol','2-bromo-2-nitropropane'],w:'Preservatives are needed, but these are known to trigger allergic reactions in some people.',tags:['sensitive']},
{n:'Chemical sunscreen filters',c:'uv',s:1,k:['oxybenzone','benzophenone-3','octinoxate','ethylhexyl methoxycinnamate','avobenzone','octocrylene','homosalate','octisalate'],w:'The FDA has said more safety data is needed for several chemical filters. Absorption into the body does not by itself mean harm. Zinc oxide and titanium dioxide are the mineral filters FDA has proposed as generally recognized as safe and effective.',tags:['pregnancy']},
{n:'Strong cleansing agents',c:'surfactant',s:1,k:['sodium lauryl sulfate','sodium laureth sulfate','ammonium lauryl sulfate'],w:'Effective cleansers that can be drying for some skin, particularly in leave-on products or with frequent use.',tags:['sensitive']},
{n:'Possible fungal-acne triggers',c:'fungal',s:1,k:['polysorbate','isopropyl myristate','isopropyl palmitate','isopropyl isostearate','olea europaea','cocos nucifera','helianthus annuus','vitis vinifera','simmondsia'],w:'Some oils, esters and polysorbates can feed the yeast linked to fungal acne in some people. Evidence is limited and it varies from person to person.',tags:['fungal'],only:['fungal']},
{n:'New in the US: bemotrizinol',c:'new',s:0,good:true,k:['bemotrizinol','bis-ethylhexyloxyphenol methoxyphenyl triazine','tinosorb s'],w:'In June 2026 the FDA added bemotrizinol, up to 6%, to the permitted sunscreen filters. It had been used in Europe for years.',tags:[]}];
var SV=['Good to know','Worth knowing','Heads-up','Check with your doctor'];
var ck=$('#ck');if(ck){
var CH={};$$('.cn').forEach(function(b){b.onclick=function(){CH[b.dataset.k]=!CH[b.dataset.k];b.classList.toggle('on',CH[b.dataset.k])}});
var last='';
$('#run').onclick=function(){var raw=$('#ing').value;var lis=raw.replace(/^\s*(ingredients?|inactive ingredients?|active ingredients?)\s*:/ig,'').split(/[,;\n•·]+/).map(function(x){return x.trim().toLowerCase()}).filter(Boolean);var out=$('#out');if(lis.length<4){out.innerHTML='<p class="note">Paste the full ingredient list, separated by commas.</p>';return}
var hits=[];R.forEach(function(r){if(r.only&&!r.only.some(function(k){return CH[k]}))return;var f=[];lis.forEach(function(it,i){var m=r.k.some(function(k){return it.indexOf(k)>=0})||(r.exact&&r.exact.indexOf(it)>=0);if(m)f.push({t:it,i:i+1})});if(f.length){var rel=r.tags.some(function(k){return CH[k]});hits.push({r:r,f:f,rel:rel})}});
var plain=hits.filter(function(x){return !x.r.good});var good=hits.filter(function(x){return x.r.good});
plain.sort(function(a,b){return (b.rel-a.rel)||(b.r.s-a.r.s)});
var sum=plain.length?plain.length+(plain.length===1?' thing':' things')+' worth a look':'Nothing flagged';
var txt='Skin VI ingredient check: '+sum+' ('+lis.length+' ingredients)';plain.forEach(function(x){txt+='\n- '+x.r.n+': '+x.f.slice(0,4).map(function(y){return y.t}).join(', ')});last=txt+'\nskinvi.net/tools.html';
var h='<div class="rsum"><p class="rk">Result</p><p class="rt">'+sum+'</p><p class="note">'+lis.length+' ingredients checked</p></div>';
if(!plain.length)h+='<div class="res good"><h3>None of our common irritants were found</h3><p>That does not make a product right for everyone, and our list is not exhaustive. Patch test first.</p></div>';
plain.forEach(function(x){h+='<div class="res s'+x.r.s+'"><div class="rh"><h3>'+esc(x.r.n)+'</h3><span class="tg">'+SV[x.r.s]+'</span>'+(x.rel?'<span class="tg rel">Relevant to you</span>':'')+'</div><p>'+esc(x.r.w)+'</p><p class="note">Found: '+x.f.slice(0,6).map(function(y){return esc(y.t)+' (#'+y.i+')'}).join(', ')+'</p></div>'});
good.forEach(function(x){h+='<div class="res good"><div class="rh"><h3>'+esc(x.r.n)+'</h3><span class="tg new">New</span></div><p>'+esc(x.r.w)+'</p><p class="note">Found: '+esc(x.f[0].t)+' (#'+x.f[0].i+')</p></div>'});
h+='<p class="note">Educational information only, not medical advice. Ingredients listed higher are present in larger amounts.</p><p><button class="btn ghost" id="cp" type="button">Copy summary</button> <a class="btn" href="shop.html">See vetted products</a></p>';out.innerHTML=h;var cp=$('#cp');if(cp)cp.onclick=function(){try{navigator.clipboard.writeText(last);cp.textContent='Copied'}catch(e){}}}}
// routine builder
var rb=$('#rb');if(rb){var RT={dry:{c:['cerave-hydrating-facial-cleanser','vanicream-gentle-facial-cleanser'],m:['cerave-moisturizing-cream','vanicream-moisturizing-cream','first-aid-beauty-ultra-repair-cream-intense-hydration'],s:['supergoop-unseen-sunscreen-spf-50','eltamd-uv-physical-broad-spectrum-spf-41']},
oily:{c:['cetaphil-gentle-skin-cleanser','vanicream-gentle-facial-cleanser'],m:['neutrogena-hydro-boost-hyaluronic-acid-gel-cream-fragrance-free','vanicream-daily-facial-moisturizer'],s:['eltamd-uv-clear-broad-spectrum-spf-46','supergoop-unseen-sunscreen-spf-50']},
combination:{c:['cerave-hydrating-facial-cleanser','cetaphil-gentle-skin-cleanser'],m:['neutrogena-hydro-boost-hyaluronic-acid-gel-cream-fragrance-free','cerave-pm-facial-moisturizing-lotion'],s:['supergoop-unseen-sunscreen-spf-50','eltamd-uv-clear-broad-spectrum-spf-46']},
sensitive:{c:['vanicream-gentle-facial-cleanser','cetaphil-gentle-skin-cleanser'],m:['vanicream-daily-facial-moisturizer','av-ne-cicalfate-restorative-protective-cream'],s:['eltamd-uv-physical-broad-spectrum-spf-41','vanicream-facial-moisturizer-broad-spectrum-spf-30']}};
var GL={none:[],hydration:['the-inkey-list-hyaluronic-acid-serum','cosrx-advanced-snail-96-mucin-power-essence'],breakouts:['differin-adapalene-gel-0-1','paula-s-choice-skin-perfecting-2-bha-exfoliating-toner-pads'],tone:['the-ordinary-niacinamide-10-zinc-1','naturium-niacinamide-serum-12-zinc-2'],eyes:['hero-cosmetics-mighty-patch-for-tired-eyes']};
function by(sl){return P.filter(function(p){return p.slug===sl})[0]}
function pick(arr,ff){var r=arr.map(by).filter(Boolean);if(ff){var x=r.filter(function(p){return p.ff});r=x.length?x:r}return r[0]}
function row(l,p){return p?'<a class="sc rw" href="'+p.slug+'.html"><span class="sb">'+l+'</span><span class="sn">'+esc(p.brand+' '+p.name)+'</span><span class="sm">'+esc(p.verdict)+'</span></a>':''}
$('#go').onclick=function(){var t=$('#st').value,g=$('#gl').value,ff=$('#ffq').checked;var r=RT[t];var c=pick(r.c,ff),m=pick(r.m,ff),s=pick(r.s,ff);var tr=(GL[g]||[]).map(by).filter(Boolean);if(ff)tr=tr.filter(function(p){return p.ff});var tp=tr[0];
var h='<h3>Morning</h3>'+row('1. Cleanse',c)+(tp&&g!=='breakouts'?row('2. Treat',tp):'')+row('Moisturize',m)+row('Protect (last step)',s)+'<h3>Evening</h3>'+row('1. Cleanse',c)+(tp?row('2. Treat',tp):'')+row('Moisturize',m)+'<p class="note">A starting point built only from our vetted list. Add one new product at a time and patch test. If you have a skin condition or are pregnant or nursing, ask your doctor before adding actives such as adapalene or acids. Educational information, not medical advice.</p>';$('#rout').innerHTML=h}}
// compare
var cmp=$('#c1');if(cmp){[$('#c1'),$('#c2')].forEach(function(s){s.innerHTML='<option value="">Choose a product</option>'+P.map(function(p){return '<option value="'+p.slug+'">'+esc(p.brand+' '+p.name)+'</option>'}).join('')});
function norm(l){return l.split(',').map(function(x){return x.trim()}).filter(Boolean)}
function run(){var a=P.filter(function(p){return p.slug===$('#c1').value})[0],b=P.filter(function(p){return p.slug===$('#c2').value})[0];var o=$('#cout');if(!a||!b){o.innerHTML='';return}
var la=norm(a.ing),lb=norm(b.ing),sa={},sb={};la.forEach(function(x){sa[x.toLowerCase()]=1});lb.forEach(function(x){sb[x.toLowerCase()]=1});var shared=la.filter(function(x){return sb[x.toLowerCase()]}).length;
function col(p,l,other){return '<div class="cc"><h3>'+esc(p.name)+'</h3><p class="note">'+esc(p.brand)+' · '+esc(p.verdict)+'<br>'+l.length+' ingredients'+(p.ff?' · no listed fragrance':'')+'</p><p class="il">'+l.map(function(x){return other[x.toLowerCase()]?'<span class="sh">'+esc(x)+'</span>':'<span>'+esc(x)+'</span>'}).join(', ')+'</p><p><a href="'+p.slug+'.html">Open product page</a></p></div>'}
o.innerHTML='<p class="note">'+shared+' ingredients in common (highlighted).</p><div class="cg">'+col(a,la,sb)+col(b,lb,sa)+'</div>'}
$('#c1').onchange=run;$('#c2').onchange=run}
})();
