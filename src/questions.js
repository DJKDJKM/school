// Hatchlands question makers: shared helpers + the original generators (GEN), levels 1-5.
// A plain script (not a module yet), loaded before the game and topics.js generators run. Tests load it with node:vm.
"use strict";
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const f3=x=>String(+x.toFixed(3));
function mc(ans,ds,filler,neg){
  ans=String(ans);const out=new Set([ans]);
  const fv=s=>{const m=/^(\d+)\/(\d+)$/.exec(s);return m?m[1]/m[2]:null};
  const ok=s=>s!==ans&&!(fv(s)!==null&&fv(ans)!==null&&Math.abs(fv(s)-fv(ans))<1e-9)&&!/NaN|Infinity|undefined/.test(s)&&(neg||!(s.startsWith('-')&&!ans.startsWith('-')))&&!/^0\/|\/0$/.test(s);
  for(const d of ds){if(out.size>=4)break;const s=String(d);if(ok(s))out.add(s)}
  for(let k=0;out.size<4&&k<80;k++){const s=String(filler());if(ok(s))out.add(s)}
  return shuffle([...out]);
}

// ================= question generators (adaptive, levels 1-5) =================
const GEN={
  compare(L){
    const sign=(a,b)=>a>b?'>':a<b?'<':'=',ch=()=>shuffle(['>','<','=']);
    if(L===1){const a=ri(1,99),b=Math.random()<.15?a:ri(1,99),ans=sign(a,b);
      return{prompt:'Which sign goes in the box?',text:`${a} ☐ ${b}`,ans,choices:ch(),hint:'Compare the tens first. The open mouth of > or < eats the bigger number.',
        explain:a===b?`They are the same number, so ${a} = ${b}.`:`${Math.max(a,b)} is bigger than ${Math.min(a,b)}${Math.floor(a/10)!==Math.floor(b/10)?' (it has more tens)':' (same tens, more ones)'}, so ${a} ${ans} ${b}.`}}
    if(L===2){const a=ri(1000,9999);let b=a;while(b===a)b=a+pick([-1,1])*pick([1,10,100,1000])*ri(1,3);b=Math.max(1000,b);const ans=sign(a,b),fmtN=n=>n.toLocaleString('en-US');
      return{prompt:'Which sign goes in the box?',text:`${fmtN(a)} ☐ ${fmtN(b)}`,ans,choices:ch(),hint:'Line the numbers up and compare from the left: thousands, then hundreds, then tens.',
        explain:`Compare digit by digit from the left. The first place where they differ decides it: ${fmtN(a)} ${ans} ${fmtN(b)}.`}}
    const [x,y]=pick([[[1,2],[2,5]],[[3,4],[2,3]],[[1,3],[2,6]],[[3,5],[4,7]],[[5,8],[2,3]],[[1,4],[2,10]]]),a=x[0]/x[1],b=y[0]/y[1],ans=Math.abs(a-b)<1e-9?'=':a>b?'>':'<';
    return{prompt:'Which sign goes in the box?',text:`${x[0]}/${x[1]} ☐ ${y[0]}/${y[1]}`,ans,choices:ch(),hint:'Turn both into decimals (top ÷ bottom), or give them the same bottom number.',
      explain:`${x[0]}/${x[1]} = ${f3(a)} and ${y[0]}/${y[1]} = ${f3(b)}, so ${x[0]}/${x[1]} ${ans} ${y[0]}/${y[1]}.`};
  },
  pattern(L){
    if(L===1){const st=pick([2,5,10]),s0=ri(0,10)*st,seq=[0,1,2,3].map(k=>s0+k*st),ans=s0+4*st;
      return{prompt:'What number comes next?',text:seq.join(', ')+', ?',ans,choices:mc(ans,[ans+st,ans-1,ans+1,ans-st],()=>ans+ri(-5,5)),hint:'How much does it go up each time?',
        explain:`It goes up by ${st} each time (skip counting by ${st}): ${seq[3]} + ${st} = ${ans}.`}}
    if(L===2){if(Math.random()<.5){const n=ri(11,199),ans=n%2?'Odd':'Even';
        return{prompt:'Is this number even or odd?',text:String(n),ans,choices:['Even','Odd'],hint:'Only the ones digit matters.',explain:`The ones digit is ${n%10}. ${n%2?'1, 3, 5, 7, 9 are odd':'0, 2, 4, 6, 8 are even'}, so ${n} is ${ans.toLowerCase()}.`}}
      const st=pick([3,4,25]),s0=ri(1,8)*st,seq=[0,1,2,3].map(k=>s0+k*st),ans=s0+4*st;
      return{prompt:'What number comes next?',text:seq.join(', ')+', ?',ans,choices:mc(ans,[ans+st,ans+1,ans-st,ans+2],()=>ans+ri(-6,6)),hint:'Find the jump between numbers.',explain:`Each number is ${st} more than the last: ${seq[3]} + ${st} = ${ans}.`}}
    if(Math.random()<.5){const s0=ri(1,9),seq=[s0];for(let k=1;k<5;k++)seq.push(seq[k-1]+k);const ans=seq[4]+5;
      return{prompt:'What number comes next?',text:seq.join(', ')+', ?',ans,choices:mc(ans,[seq[4]+4,seq[4]+1,ans+1,seq[4]*2],()=>ans+ri(-5,5)),hint:'Look at the jumps: are they the same, or growing?',
        explain:`The jumps grow by 1 each time: +1, +2, +3, +4, so next is +5: ${seq[4]} + 5 = ${ans}.`}}
    const m=pick([2,3]),s0=ri(1,5),seq=[0,1,2,3].map(k=>s0*m**k),ans=s0*m**4;
    return{prompt:'What number comes next?',text:seq.join(', ')+', ?',ans,choices:mc(ans,[seq[3]+(seq[3]-seq[2]),ans+m,seq[3]*2+1,ans*m],()=>ans+ri(-6,6)),hint:'Does it add the same amount, or multiply?',
      explain:`Each number is ${m} times the one before: ${seq[3]} × ${m} = ${ans}.`};
  },
  money(L){
    const cents=c=>`${c}¢`,usd=c=>'$'+(c/100).toFixed(2);
    if(L===1){const q=ri(0,3),d=ri(0,4),n=ri(0,3),p=ri(0,4);if(q+d+n+p===0)return GEN.money(1);const ans=q*25+d*10+n*5+p,parts=[[q,'quarter'],[d,'dime'],[n,'nickel'],[p,'penny']].filter(x=>x[0]).map(([k,w])=>`${k} ${k>1?(w==='penny'?'pennies':w+'s'):w}`);
      return{prompt:'How much money is this?',text:'',story:`🪙 ${parts.join(', ')}`,ans:cents(ans),choices:mc(cents(ans),[cents(q+d+n+p),cents(ans+5),cents(ans-1),cents(ans+10)].filter(x=>!x.startsWith('-')),()=>cents(ans+ri(-12,12))),
        hint:'Quarter = 25¢, dime = 10¢, nickel = 5¢, penny = 1¢. Start with the biggest coins.',explain:`${q} × 25 + ${d} × 10 + ${n} × 5 + ${p} × 1 = ${ans}¢.`}}
    if(L===2){const a=ri(105,995),b=ri(105,995),ans=a+b;
      return{prompt:'Add the money',text:`${usd(a)} + ${usd(b)}`,ans:usd(ans),choices:mc(usd(ans),[usd(ans+100),usd(ans-10),usd(ans+1),usd(a+b%100)],()=>usd(ans+ri(-9,9)*5)),
        hint:'Line up the decimal points, add the cents, then the dollars.',explain:`Add cents first, carry 100¢ as $1 if needed: ${usd(a)} + ${usd(b)} = ${usd(ans)}.`}}
    const price=ri(120,1880),pay=[500,1000,2000].find(v=>v>price),ans=pay-price;
    return{prompt:'Making change',text:'',story:`Something costs ${usd(price)}. You pay with a ${usd(pay).replace('.00','')} bill. How much change do you get?`,ans:usd(ans),
      choices:mc(usd(ans),[usd(price),usd(ans+100),usd(ans-10),usd(pay-price%100)].filter(x=>!x.includes('-')),()=>usd(Math.max(5,ans+ri(-9,9)*5))),
      hint:'Count up from the price to what you paid.',explain:`Change = paid − price = ${usd(pay)} − ${usd(price)} = ${usd(ans)}. Check: ${usd(price)} + ${usd(ans)} = ${usd(pay)}.`};
  },
  simp(L){
    const g=(a,b)=>b?g(b,a%b):a;
    if(L<=2){let a,b;do{b=ri(2,9);a=ri(1,b-1)}while(g(a,b)!==1);const k=L===1?2:ri(3,6),ans=`${a}/${b}`;
      return{prompt:'Write it in simplest form',text:`${a*k}/${b*k}`,ans,choices:mc(ans,[`${a}/${b+1}`,`${a+1}/${b}`,`${b}/${a}`,`${a*k}/${b}`],()=>`${ri(1,9)}/${ri(2,12)}`),
        hint:'Divide the top and bottom by the same number, as big as you can.',explain:`Both ${a*k} and ${b*k} can be divided by ${k}: ${a*k} ÷ ${k} = ${a}, ${b*k} ÷ ${k} = ${b}. So it's ${ans}.`}}
    const [x,y]=pick([[[2,3],[3,5]],[[3,4],[5,8]],[[2,5],[1,3]],[[5,6],[7,9]],[[3,7],[2,5]],[[4,9],[1,2]]]),a=x[0]/x[1],b=y[0]/y[1],A=`${x[0]}/${x[1]}`,B=`${y[0]}/${y[1]}`,ans=a>b?A:B;
    return{prompt:'Which fraction is bigger?',text:`${A}  or  ${B}`,ans,choices:shuffle([A,B,'They are equal']),hint:'Give them the same bottom number, then compare the tops.',
      explain:`Common bottom ${x[1]*y[1]}: ${A} = ${x[0]*y[1]}/${x[1]*y[1]} and ${B} = ${y[0]*x[1]}/${x[1]*y[1]}. So ${ans} is bigger.`};
  },
  factors(L){
    const g=(a,b)=>b?g(b,a%b):a;
    if(L===1){if(Math.random()<.5){const k=ri(3,9),ans=k*ri(3,12),ds=[1,2,3].map(()=>{let v;do{v=ri(10,100)}while(v%k===0);return v});
        return{prompt:`Which number is a multiple of ${k}?`,text:'',ans,choices:mc(ans,ds,()=>{let v;do{v=ri(10,100)}while(v%k===0);return v}),hint:`A multiple of ${k} is in the ${k} times table.`,explain:`${ans} = ${k} × ${ans/k}, so it is a multiple of ${k}.`}}
      const ans=pick([2,3,5,7,11,13,17,19,23,29,31,37,41,43,47]),ds=[4,6,8,9,10,12,14,15,16,18,21,22,25,27].sort(()=>Math.random()-.5).slice(0,3);
      return{prompt:'Which number is prime?',text:'',ans,choices:mc(ans,ds,()=>pick([20,24,26,28,30,32,33,34,35,36])),hint:'A prime number has exactly 2 factors: 1 and itself.',
        explain:`${ans} can only be divided evenly by 1 and ${ans}, so it is prime. The others can be split into smaller factors (like ${ds[0]} = ${[2,3,5].find(p=>ds[0]%p===0)} × ${ds[0]/[2,3,5].find(p=>ds[0]%p===0)}).`}}
    let a,b,gg;do{gg=ri(2,9);a=ri(2,7);b=ri(2,7)}while(a===b||g(a,b)!==1);const A=gg*a,B=gg*b;
    if(L===2)return{prompt:'Greatest common factor',text:`GCF of ${A} and ${B}`,ans:gg,choices:mc(gg,[gg*2,Math.min(A,B),A*B,gg===2?3:gg-1],()=>ri(2,15)),hint:'List the factors of both numbers and find the biggest one they share.',
      explain:`${A} = ${gg} × ${a} and ${B} = ${gg} × ${b}. The biggest number that divides both is ${gg}.`};
    const x=ri(2,9),y=ri(2,9),l=x*y/g(x,y);if(x===y)return GEN.factors(3);
    return{prompt:'Least common multiple',text:`LCM of ${x} and ${y}`,ans:l,choices:mc(l,[x*y===l?l*2:x*y,Math.max(x,y),l+Math.min(x,y),g(x,y)],()=>l+ri(-6,6)*Math.min(x,y)),hint:'Count up in the bigger number until you hit a multiple of the smaller one.',
      explain:`Multiples of ${Math.max(x,y)}: ${[1,2,3,4].map(k=>k*Math.max(x,y)).join(', ')}… The first one that ${Math.min(x,y)} also divides is ${l}.`};
  },
  mixed(L){
    if(L===1){const d=ri(2,9),q=ri(1,5),r=ri(1,d-1),n=q*d+r,ans=`${q} ${r}/${d}`;
      return{prompt:'Write as a mixed number',text:`${n}/${d}`,ans,choices:mc(ans,[`${q+1} ${r}/${d}`,`${r} ${q}/${d}`,`${q} ${d-r}/${d}`,`${q} ${r}/${n}`],()=>`${ri(1,6)} ${ri(1,d-1)}/${d}`),
        hint:`How many whole ${d}s fit into ${n}? The leftover goes on top.`,explain:`${n} ÷ ${d} = ${q} remainder ${r}. So ${n}/${d} = ${q} whole and ${r}/${d} left: ${ans}.`}}
    const d=ri(2,9),q=ri(1,5),r=ri(1,d-1),n=q*d+r;
    if(L===2)return{prompt:'Write as an improper fraction',text:`${q} ${r}/${d}`,ans:`${n}/${d}`,choices:mc(`${n}/${d}`,[`${q+r}/${d}`,`${q*r}/${d}`,`${(q+r)*d}/${d}`,`${n}/${q*d}`],()=>`${ri(3,50)}/${d}`),
      hint:'Wholes × bottom, then add the top.',explain:`${q} wholes = ${q*d}/${d}. Add ${r}/${d}: ${q*d} + ${r} = ${n}, so ${n}/${d}.`};
    const q2=ri(1,4),r2=ri(1,d-1),tot=r+r2,w=q+q2+Math.floor(tot/d),rr=tot%d,ans=rr?`${w} ${rr}/${d}`:String(w);
    return{prompt:'Add the mixed numbers',text:`${q} ${r}/${d} + ${q2} ${r2}/${d}`,ans,choices:mc(ans,[`${q+q2} ${tot}/${d}`,`${w+1}${rr?` ${rr}/${d}`:''}`,`${q+q2} ${rr||1}/${d}`,`${w} ${tot}/${d*2}`],()=>`${ri(2,9)} ${ri(1,d-1)}/${d}`),
      hint:'Add the wholes, add the fractions, and turn any extra whole into 1.',explain:`Wholes: ${q} + ${q2} = ${q+q2}. Fractions: ${r}/${d} + ${r2}/${d} = ${tot}/${d}${tot>=d?` = 1 ${rr?rr+'/'+d:''}`:''}. Total: ${ans}.`};
  },
  volume(L){
    if(L===1){const l=ri(2,5),w=ri(2,4),h=ri(1,4),ans=l*w*h;
      return{prompt:'How many unit cubes fill the box?',text:'🧊',story:`A box is ${l} cubes long, ${w} cubes wide and ${h} cubes tall.`,ans,choices:mc(ans,[l*w,l+w+h,ans+l,2*(l*w+l*h+w*h)],()=>ans+ri(-6,6)),
        hint:'One layer has length × width cubes. How many layers?',explain:`One layer = ${l} × ${w} = ${l*w} cubes. ${h} layers: ${l*w} × ${h} = ${ans} cubes.`}}
    const l=ri(2,12),w=ri(2,10),h=ri(2,9),V=l*w*h;
    if(L===2)return{prompt:'Volume of the box (cubic cm)',text:`${l} cm × ${w} cm × ${h} cm`,ans:V,choices:mc(V,[l*w,l+w+h,2*(l*w+l*h+w*h),V+l*w],()=>V+ri(-8,8)),hint:'Volume = length × width × height.',
      explain:`V = ${l} × ${w} × ${h} = ${l*w} × ${h} = ${V} cubic cm.`};
    return{prompt:'Find the missing height (cm)',text:'',story:`A box has a volume of ${V} cubic cm. It is ${l} cm long and ${w} cm wide. How tall is it?`,ans:h,choices:mc(h,[V-l*w,l*w,h+1,V/l],()=>h+ri(-4,4)),
      hint:'Volume ÷ (length × width) = height.',explain:`Length × width = ${l*w}. ${V} ÷ ${l*w} = ${h} cm.`};
  },
  order(L){
    if(L===1){const a=ri(2,20),b=ri(2,9),c=ri(2,9),ans=a+b*c;
      return{prompt:'Work it out (order of operations)',text:`${a} + ${b} × ${c}`,ans,choices:mc(ans,[(a+b)*c,a*b+c,ans+1],()=>ans+ri(-6,6)),hint:'Multiply and divide before you add and subtract.',
        explain:`× comes before +: ${b} × ${c} = ${b*c}, then ${a} + ${b*c} = ${ans}.`}}
    if(L===2){const a=ri(2,9),b=ri(2,9),c=ri(2,6),d=ri(1,9),ans=(a+b)*c-d;
      return{prompt:'Work it out (order of operations)',text:`(${a} + ${b}) × ${c} − ${d}`,ans,choices:mc(ans,[a+b*c-d,(a+b)*(c-d),ans+d*2],()=>ans+ri(-6,6)),hint:'Brackets first, then × and ÷, then + and −.',
        explain:`Brackets: ${a} + ${b} = ${a+b}. Then × ${c} = ${(a+b)*c}. Then − ${d} = ${ans}.`}}
    const a=ri(2,9),b=ri(2,5),c=ri(2,4),ans=a+b*b*c;
    return{prompt:'Work it out (order of operations)',text:`${a} + ${b}² × ${c}`,ans,choices:mc(ans,[(a+b)**2*c,a+b*2*c,(a+b*b)*c],()=>ans+ri(-6,6)),hint:'Powers first, then ×, then +.',
      explain:`Power: ${b}² = ${b*b}. Multiply: ${b*b} × ${c} = ${b*b*c}. Add: ${a} + ${b*b*c} = ${ans}.`};
  },
  expo(L){
    if(L===1){const a=ri(2,12),p=a<=5&&Math.random()<.4?3:2,ans=a**p;
      return{prompt:'Work it out',text:`${a}${p===2?'²':'³'}`,ans,choices:mc(ans,[a*p,a+a,ans+a,a**(p-1)],()=>ans+ri(-6,6)),hint:`${a}${p===2?'²':'³'} means ${Array(p).fill(a).join(' × ')}.`,
        explain:`${Array(p).fill(a).join(' × ')} = ${ans}. (Not ${a} × ${p}!)`}}
    if(L===2){const n=ri(2,6),ans=10**n;const fmtN=x=>x.toLocaleString('en-US');
      return{prompt:'Write as a number',text:`10^${n}`,ans:fmtN(ans),choices:mc(fmtN(ans),[fmtN(10*n),fmtN(ans*10),fmtN(ans/10)],()=>fmtN(10**ri(1,7))),hint:'10 to the power n is 1 with n zeros.',explain:`10^${n} = 1 followed by ${n} zeros = ${fmtN(ans)}.`}}
    const r=ri(2,15),n=r*r;
    return{prompt:'Find the square root',text:`√${n}`,ans:r,choices:mc(r,[n/2,r+1,r-1,r*2],()=>r+ri(-4,4)),hint:'Which number times itself makes it?',explain:`${r} × ${r} = ${n}, so √${n} = ${r}.`};
  },
  integers(L){
    const P=n=>n<0?`(${n})`:String(n);
    if(L===1){let a=ri(-10,10),b=ri(-10,10);if(a>=0&&b>=0)b=-ri(1,10);const ans=a+b;
      return{prompt:'Work it out',text:`${a} + ${P(b)}`,ans,choices:mc(ans,[-ans,a-b,ans+1,ans-1],()=>ans+ri(-5,5),true),hint:'On a number line, adding a negative moves left.',
        explain:`Start at ${a} and move ${Math.abs(b)} ${b<0?'left':'right'}: you land on ${ans}.`}}
    if(L===2){const a=ri(-10,10),b=ri(-10,10),ans=a-b;
      return{prompt:'Work it out',text:`${a} − ${P(b)}`,ans,choices:mc(ans,[a+b,-ans,ans+2,ans-2],()=>ans+ri(-5,5),true),hint:'Subtracting a negative is the same as adding: − (−3) = + 3.',
        explain:`${a} − ${P(b)} = ${a} + ${P(-b)} = ${ans}.`}}
    const a=ri(-9,9)||3,b=ri(-9,9)||-4;if(Math.random()<.5){const ans=a*b;
      return{prompt:'Work it out',text:`${P(a)} × ${P(b)}`,ans,choices:mc(ans,[-ans,a+b,ans+a],()=>ans+ri(-6,6),true),hint:'Same signs → positive. Different signs → negative.',
        explain:`${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(ans)}. The signs are ${(a<0)===(b<0)?'the same, so it is positive':'different, so it is negative'}: ${ans}.`}}
    const ans=a,n=a*b;return{prompt:'Work it out',text:`${P(n)} ÷ ${P(b)}`,ans,choices:mc(ans,[-ans,n+b,ans*2],()=>ans+ri(-4,4),true),hint:'Same signs → positive. Different signs → negative.',
      explain:`${Math.abs(n)} ÷ ${Math.abs(b)} = ${Math.abs(ans)}. The signs are ${(n<0)===(b<0)?'the same, so positive':'different, so negative'}: ${ans}.`};
  },
  stats(L){
    if(L===1){const k=ri(3,5),m=ri(3,20);let xs=Array.from({length:k},()=>m+ri(-6,6));const diff=m*k-xs.reduce((a,b)=>a+b,0);xs[0]+=diff;if(xs.some(x=>x<0))return GEN.stats(1);xs=shuffle(xs);
      const sum=xs.reduce((a,b)=>a+b,0);return{prompt:'Find the mean (average)',text:xs.join(', '),ans:m,choices:mc(m,[sum,m+1,m-1,[...xs].sort((a,b)=>a-b)[Math.floor(k/2)]],()=>m+ri(-5,5)),
        hint:'Add them all up, then divide by how many there are.',explain:`Sum = ${sum}. There are ${k} numbers. ${sum} ÷ ${k} = ${m}.`}}
    if(L===2){const k=pick([5,7]),xs=Array.from({length:k},()=>ri(1,30)),s=[...xs].sort((a,b)=>a-b),ans=s[(k-1)/2];
      return{prompt:'Find the median (middle value)',text:xs.join(', '),ans,choices:mc(ans,[xs[(k-1)/2],s[(k-1)/2+1],Math.round(xs.reduce((a,b)=>a+b,0)/k)],()=>ri(1,30)),
        hint:'Put the numbers in order first, then find the middle one.',explain:`In order: ${s.join(', ')}. The middle one is ${ans}.`}}
    if(Math.random()<.5){const xs=Array.from({length:6},()=>ri(2,40)),ans=Math.max(...xs)-Math.min(...xs);
      return{prompt:'Find the range',text:xs.join(', '),ans,choices:mc(ans,[Math.max(...xs),Math.max(...xs)+Math.min(...xs),ans+1],()=>ans+ri(-6,6)),hint:'Range = biggest − smallest.',
        explain:`Biggest ${Math.max(...xs)} − smallest ${Math.min(...xs)} = ${ans}.`}}
    const m=ri(5,15),xs=[m+ri(-3,3),m+ri(-3,3),m+ri(-3,3)],ans=4*m-xs.reduce((a,b)=>a+b,0);if(ans<0)return GEN.stats(3);
    return{prompt:'Find the missing number',text:'',story:`Four numbers have a mean of ${m}. Three of them are ${xs.join(', ')}. What is the fourth?`,ans,choices:mc(ans,[m,ans+1,4*m,ans-2],()=>ans+ri(-5,5)),
      hint:'Mean × how many = total. Then subtract the ones you know.',explain:`Total = ${m} × 4 = ${4*m}. Known: ${xs.join(' + ')} = ${xs.reduce((a,b)=>a+b,0)}. Missing = ${4*m} − ${xs.reduce((a,b)=>a+b,0)} = ${ans}.`};
  },
  circle(L){
    const P=x=>f3(Math.round(x*100)/100);
    if(L===1){const d=ri(2,20),ans=P(3.14*d);
      return{prompt:'Circumference (use π ≈ 3.14)',text:`diameter = ${d} cm`,ans,choices:mc(ans,[P(3.14*d/2),P(3.14*d*d),P(2*d),P(3.14*d*2)],()=>P(3.14*(d+ri(-3,3)))),hint:'Circumference = π × diameter.',
        explain:`C = 3.14 × ${d} = ${ans} cm.`}}
    if(L===2){const r=ri(1,10),ans=P(3.14*r*r);
      return{prompt:'Area of the circle (use π ≈ 3.14)',text:`radius = ${r} cm`,ans,choices:mc(ans,[P(2*3.14*r),P(3.14*r*2),P(3.14*4*r*r),P(3.14*r)],()=>P(3.14*(r+ri(-2,2))**2)),hint:'Area = π × radius × radius.',
        explain:`A = 3.14 × ${r} × ${r} = 3.14 × ${r*r} = ${ans} square cm.`}}
    const d=ri(2,20),C=P(3.14*d);
    return{prompt:'Find the diameter (use π ≈ 3.14)',text:`circumference = ${C} cm`,ans:d,choices:mc(d,[d*2,Math.round(d/2),d+1,d-1],()=>d+ri(-4,4)),hint:'Diameter = circumference ÷ π.',
      explain:`d = ${C} ÷ 3.14 = ${d} cm.`};
  },
  pct(L){
    const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
    if(L===1){const p=pick([10,20,25,50]),price=ri(2,20)*(p===25?4:p===20?5:10),off=price*p/100,ans=price-off;
      return{prompt:'Sale price',text:'',story:`A game costs ${usd(price)}. It is ${p}% off. What is the sale price?`,ans:usd(ans),choices:mc(usd(ans),[usd(off),usd(price-p),usd(price+off),usd(ans-off)].filter(x=>!x.includes('-')),()=>usd(ans+ri(-5,5))),
        hint:`First find ${p}% of ${usd(price)}, then take it away.`,explain:`${p}% of ${usd(price)} = ${usd(off)}. ${usd(price)} − ${usd(off)} = ${usd(ans)}.`}}
    if(L===2){const p=pick([10,15,20]),price=ri(2,15)*20,ex=price*p/100,ans=price+ex;
      return{prompt:'Total with tip',text:'',story:`A meal costs ${usd(price)}. You add a ${p}% tip. What is the total?`,ans:usd(ans),choices:mc(usd(ans),[usd(ex),usd(price+p),usd(price-ex),usd(ans+ex)],()=>usd(ans+ri(-5,5))),
        hint:`Find ${p}% of the price and add it on.`,explain:`${p}% of ${usd(price)} = ${usd(ex)}. ${usd(price)} + ${usd(ex)} = ${usd(ans)}.`}}
    const A=ri(2,10)*20,p=pick([10,20,25,50]),up=Math.random()<.5,B=up?A+A*p/100:A-A*p/100;
    return{prompt:`Percent ${up?'increase':'decrease'}`,text:'',story:`A number goes from ${A} to ${B}. What is the percent ${up?'increase':'decrease'}?`,ans:`${p}%`,choices:mc(`${p}%`,[`${Math.abs(B-A)}%`,`${p*2}%`,`${Math.round(Math.abs(B-A)/B*100)}%`,`${100-p}%`],()=>`${pick([5,15,30,40,60,75])}%`),
      hint:'Change ÷ starting amount × 100.',explain:`Change = ${Math.abs(B-A)}. ${Math.abs(B-A)} ÷ ${A} = ${f3(Math.abs(B-A)/A)} = ${p}%.`};
  },
  expr(L){
    if(L===1){const a=ri(2,9),b=ri(1,12),x=ri(1,9),ans=a*x+b;
      return{prompt:`Evaluate when x = ${x}`,text:`${a}x + ${b}`,ans,choices:mc(ans,[a+x+b,a*(x+b),Number(`${a}${x}`)+b],()=>ans+ri(-6,6)),hint:`Replace x with ${x}. Remember ${a}x means ${a} × x.`,
        explain:`${a} × ${x} + ${b} = ${a*x} + ${b} = ${ans}.`}}
    if(L===2){const a=ri(2,9),b=ri(2,9),c=ri(1,9),ans=`${a+b}x + ${c}`;
      return{prompt:'Simplify (combine like terms)',text:`${a}x + ${c} + ${b}x`,ans,choices:mc(ans,[`${a+b+c}x`,`${a*b}x + ${c}`,`${a+b}x² + ${c}`,`${a}x + ${b+c}`],()=>`${ri(2,18)}x + ${ri(1,9)}`),
        hint:'Add the x terms together. Plain numbers stay separate.',explain:`x terms: ${a}x + ${b}x = ${a+b}x. The ${c} has no x, so it stays: ${ans}.`}}
    const a=ri(2,9),b=ri(1,9),ans=`${a}x + ${a*b}`;
    return{prompt:'Expand the brackets',text:`${a}(x + ${b})`,ans,choices:mc(ans,[`${a}x + ${b}`,`x + ${a*b}`,`${a}x + ${a+b}`,`${a+b}x`],()=>`${a}x + ${ri(2,60)}`),
      hint:`Multiply ${a} by everything inside the brackets.`,explain:`${a} × x = ${a}x and ${a} × ${b} = ${a*b}, so ${ans}.`};
  },
  pythag(L){
    const [a0,b0,c0]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=a0===3?ri(1,4):1,a=a0*k,b=b0*k,c=c0*k;
    if(L===1)return{prompt:'Find the longest side (hypotenuse)',text:`legs ${a} and ${b}`,ans:c,choices:mc(c,[a+b,c+1,c-1,a*a+b*b],()=>c+ri(-4,4)),hint:'a² + b² = c². Then take the square root.',
      explain:`${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}. √${c*c} = ${c}.`};
    if(L===2)return{prompt:'Find the missing leg',text:`hypotenuse ${c}, one leg ${a}`,ans:b,choices:mc(b,[c-a,c+a,b+1,c*c-a*a],()=>b+ri(-4,4)),hint:'b² = c² − a².',
      explain:`${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b}. √${b*b} = ${b}.`};
    const right=Math.random()<.5,cc=right?c:c+1,ans=right?'Yes':'No';
    return{prompt:'Is this a right triangle?',text:`sides ${a}, ${b}, ${cc}`,ans,choices:['Yes','No'],hint:'Check if the two short sides squared add up to the long side squared.',
      explain:`${a}² + ${b}² = ${a*a+b*b}, and ${cc}² = ${cc*cc}. ${right?'They match, so yes!':'They don\'t match, so no.'}`};
  },
  slope(L){
    const P=n=>n<0?`(${n})`:String(n);
    if(L===1){const m=pick([-3,-2,-1,1,2,3,4]),x1=ri(-5,5),y1=ri(-5,5),dx=ri(1,4),x2=x1+dx,y2=y1+m*dx;
      return{prompt:'Find the slope between the points',text:`(${x1}, ${y1}) and (${x2}, ${y2})`,ans:m,choices:mc(m,[-m,dx,m*dx,(x2-x1)/(y2-y1)].map(v=>Number.isInteger(v)?v:f3(v)),()=>ri(-5,5),true),
        hint:'Slope = change in y ÷ change in x.',explain:`(${y2} − ${P(y1)}) ÷ (${x2} − ${P(x1)}) = ${y2-y1} ÷ ${dx} = ${m}.`}}
    const m=pick([-3,-2,2,3,4,5]),b=ri(-6,8),x=ri(-4,6);
    if(L===2){const ans=m*x+b;return{prompt:`Find y when x = ${x}`,text:`y = ${m}x ${b<0?'−':'+'} ${Math.abs(b)}`,ans,choices:mc(ans,[m+x+b,m*x-b,m*(x+b)],()=>ans+ri(-6,6),true),
      hint:`Put ${x} in place of x.`,explain:`y = ${m} × ${P(x)} ${b<0?'−':'+'} ${Math.abs(b)} = ${m*x} ${b<0?'−':'+'} ${Math.abs(b)} = ${ans}.`}}
    const y=m*x+b;return{prompt:`Find x when y = ${y}`,text:`y = ${m}x ${b<0?'−':'+'} ${Math.abs(b)}`,ans:x,choices:mc(x,[y-b,(y+b)/m,-x,x+1].map(v=>Number.isInteger(v)?v:f3(v)),()=>x+ri(-5,5),true),
      hint:'Undo the + b first, then divide by the slope.',explain:`${y} ${b<0?'+':'−'} ${Math.abs(b)} = ${y-b}. Then ÷ ${m}: x = ${x}.`};
  },
  place(L){
    const fmtN=n=>n.toLocaleString('en-US');
    if(L===1){let n,p,d;do{n=ri(102,987);p=ri(0,2);d=Math.floor(n/10**p)%10}while(d===0||new Set(String(n)).size<3);
      const ans=d*10**p,names=['ones','tens','hundreds'];
      return{prompt:`What is the value of the ${d} in this number?`,text:String(n),ans,choices:mc(ans,[d,d*10**((p+1)%3),d*10**((p+2)%3),n],()=>d*10**ri(0,3)),
        hint:'Count the places from the right: ones, tens, hundreds.',explain:`The ${d} is in the ${names[p]} place, so it is worth ${d} × ${10**p} = ${ans}.`}}
    if(L===2){const h=ri(1,9),t=ri(0,9),o=ri(1,9),ans=h*100+t*10+o;const parts=[h*100,t*10,o].filter(Boolean);
      return{prompt:'Write it as one number',text:parts.join(' + '),ans,choices:mc(ans,[h*100+o*10+t,h*1000+t*10+o,t*100+h*10+o,ans+100],()=>ans+ri(-20,20)*10),
        hint:'Hundreds go first, then tens, then ones.',explain:`${h} hundreds, ${t} tens and ${o} ones make ${ans}.${t===0?' (Use a 0 to hold the empty tens place.)':''}`}}
    if(L===3){let n;do{n=ri(101,999)}while(n%10===0);const fl=n-n%10,ans=Math.round(n/10)*10,o=n%10;
      return{prompt:'Round to the nearest 10',text:String(n),ans,choices:mc(ans,[ans===fl?fl+10:fl,Math.round(n/100)*100,ans+10,ans-10],()=>ans+ri(-5,5)*10),
        hint:'Look at the ones digit. 5 or more rounds up.',explain:`The ones digit is ${o}. ${o>=5?'5 or more, so round up':'Less than 5, so round down'} to ${ans}.`}}
    if(L===4){const which=pick([100,1000]),n=ri(1001,9999),dg=Math.floor(n/(which/10))%10,ansN=Math.round(n/which)*which,fl=Math.floor(n/which)*which;
      const other=which===100?1000:100,ans=fmtN(ansN);
      return{prompt:`Round to the nearest ${which===100?'hundred':'thousand'}`,text:fmtN(n),ans,
        choices:mc(ans,[fmtN(ansN===fl?fl+which:fl),fmtN(Math.round(n/other)*other),fmtN(Math.round(n/10)*10),fmtN(ansN+which)],()=>fmtN(ansN+ri(-4,4)*which)),
        hint:`Look at the ${which===100?'tens':'hundreds'} digit.`,explain:`The ${which===100?'tens':'hundreds'} digit is ${dg}. ${dg>=5?'5 or more, so round up':'Less than 5, so round down'}: ${ans}.`}}
    const k=ri(1001,9989),x=String(k/1000),hund=Math.floor(k/10)%10,t10=Math.round(k/100),ans=(t10/10).toFixed(1),fl=Math.floor(k/100);
    return{prompt:'Round to the nearest tenth',text:x,ans,choices:mc(ans,[((t10===fl?fl+1:fl)/10).toFixed(1),(Math.round(k/10)/100).toFixed(2),String(Math.round(k/1000)),(t10/10+1).toFixed(1)],()=>((t10+ri(-3,3))/10).toFixed(1)),
      hint:'Look at the second digit after the point.',explain:`The hundredths digit (2nd after the point) is ${hund}. ${hund>=5?'5 or more, so round up':'Less than 5, so round down'}: ${ans}.`};
  },
  measure(L){
    const pad=m=>String(m).padStart(2,'0'),T=(h,m)=>`${((h-1)%12)+1}:${pad(m)}`;
    if(L===1){const [u1,u2,f]=pick([['hours','minutes',60],['minutes','seconds',60],['weeks','days',7],['days','hours',24]]),n=ri(2,5),ans=n*f;
      return{prompt:'Convert',text:`${n} ${u1} = ? ${u2}`,ans,choices:mc(ans,[n*100,n*10,ans+f,ans-f,n+f],()=>ans+ri(-3,3)*5),
        hint:`1 ${u1.slice(0,-1)} = ${f} ${u2}.`,explain:`1 ${u1.slice(0,-1)} = ${f} ${u2}, so ${n} ${u1} = ${n} × ${f} = ${ans} ${u2}.`}}
    if(L===2){const h=ri(1,11),m=ri(0,11)*5,add=pick([15,20,25,30,35,40,45,50]),tot=m+add,H=h+Math.floor(tot/60),M=tot%60,ans=T(H,M);
      return{prompt:`It is ${T(h,m)}. What time will it be in ${add} minutes?`,text:'🕒',ans,
        choices:mc(ans,[tot>=60?`${T(h,0).split(':')[0]}:${tot}`:T(h+1,M),T(h,M),T(H,(M+10)%60),T(H+1,M)],()=>T(ri(1,12),ri(0,11)*5)),
        hint:'Count on in steps. Going past :00 means a new hour.',
        explain:tot>=60?`From ${T(h,m)}, ${60-m} minutes takes you to ${T(h+1,0)}. ${add-(60-m)} more minutes makes ${ans}.`:`${m} + ${add} = ${tot} minutes past the hour, so it's ${ans}.`}}
    if(L===3){const [u1,u2,f]=pick([['m','cm',100],['km','m',1000],['cm','mm',10]]),n=ri(2,9),ans=n*f;
      return{prompt:'Convert',text:`${n} ${u1} = ? ${u2}`,ans,choices:mc(ans,[n*f/10,n*f*10,n,ans+f],()=>ans+ri(-3,3)*f),
        hint:`1 ${u1} = ${f} ${u2}.`,explain:`1 ${u1} = ${f} ${u2}, so ${n} ${u1} = ${n} × ${f} = ${ans} ${u2}.`}}
    if(L===4){const [u1,u2]=pick([['kg','g'],['L','mL'],['km','m']]),k=ri(11,49),x=String(k/10),ans=k*100;
      return{prompt:'Convert',text:`${x} ${u1} = ? ${u2}`,ans,choices:mc(ans,[k*10,k*1000,k,ans+100],()=>ans+ri(-4,4)*100),
        hint:`1 ${u1} = 1000 ${u2}. Multiplying by 1000 moves the point 3 places right.`,explain:`1 ${u1} = 1000 ${u2}, so ${x} × 1000 = ${ans} ${u2}.`}}
    const h=ri(7,10),m=ri(1,11)*5,dur=ri(10,34)*5,tot=m+dur,H=h+Math.floor(tot/60),M=tot%60,to=60-m;
    return{prompt:`How many minutes is it from ${T(h,m)} to ${T(H,M)}?`,text:'⏱️',ans:dur,choices:mc(dur,[dur+40,dur-40,dur+60,dur-10],()=>dur+ri(-6,6)*5),
      hint:'Jump to the next whole hour first.',explain:`${T(h,m)} → ${T(h+1,0)} is ${to} min${H>h+1?`, then ${T(h+1,0)} → ${T(H,0)} is ${(H-h-1)*60} min`:''}, then ${T(H,0)} → ${T(H,M)} is ${M} min. Total: ${dur} minutes. (Careful: an hour has 60 minutes, not 100!)`};
  },
  geo(L){
    const rect=(a,b)=>{const w=60+a*12,h=40+b*7;return`<svg viewBox="0 0 ${w+80} ${h+50}" width="${w+80}" height="${h+50}"><rect x="40" y="10" width="${w}" height="${h}" rx="4" fill="#efe9ff" stroke="#7b5cff" stroke-width="3"/>
      <text x="${40+w/2}" y="${h+36}" text-anchor="middle" font-size="16" fill="#2b2350">${a} cm</text><text x="${w+46}" y="${10+h/2+5}" font-size="16" fill="#2b2350">${b} cm</text></svg>`};
    if(L===1){const [nm,n,e]=pick([['triangle',3,'🔺'],['square',4,'🟦'],['pentagon',5,'⬠'],['hexagon',6,'⬡'],['octagon',8,'🛑']]);
      return{prompt:`How many sides does a ${nm} have?`,text:e,ans:n,choices:mc(n,[3,4,5,6,8].filter(x=>x!==n),()=>ri(3,10)),
        hint:'tri = 3, quad = 4, penta = 5, hexa = 6, octa = 8.',explain:`A ${nm} has ${n} sides. The start of the name tells you: tri = 3, penta = 5, hexa = 6, octa = 8 (a square has 4 equal sides).`}}
    let a=ri(2,12),b=ri(2,12);if(a===b)b=a%12+1;
    if(L===2){const ans=2*(a+b);
      return{prompt:'What is the perimeter of the rectangle? (cm)',text:'',svg:rect(a,b),ans,choices:mc(ans,[a*b,a+b,2*a+b,ans+2],()=>ans+ri(-5,5)*2),
        hint:'Perimeter = add up ALL four sides.',explain:`Go all the way around: ${a} + ${b} + ${a} + ${b} = ${ans} cm.`}}
    if(L===3){const ans=a*b;
      return{prompt:'What is the area of the rectangle? (square cm)',text:'',svg:rect(a,b),ans,choices:mc(ans,[2*(a+b),a+b,ans+a,(a+1)*b],()=>ans+ri(-6,6)),
        hint:'Area = length × width.',explain:`Area = length × width = ${a} × ${b} = ${ans} square cm.`}}
    if(L===4){const x=ri(30,90),y=ri(20,150-x),ans=180-x-y;
      return{prompt:'Find the missing angle in the triangle (degrees)',text:`${x}°, ${y}°, ?`,ans,choices:mc(ans,[360-x-y,x+y,ans+10,ans-10,90-Math.min(x,y)],()=>ans+ri(-4,4)*5),
        hint:'The 3 angles of a triangle add up to 180°.',explain:`Angles in a triangle add to 180°: 180 − ${x} − ${y} = ${ans}°.`}}
    let base=ri(3,14),ht=ri(2,12);if(base*ht%2)ht++;const ans=base*ht/2,w=40+base*14,h=30+ht*9;
    const svg=`<svg viewBox="0 0 ${w+80} ${h+40}" width="${w+80}" height="${h+40}"><polygon points="40,${h+10} ${40+w},${h+10} ${40+w*.35},10" fill="#efe9ff" stroke="#7b5cff" stroke-width="3"/>
      <line x1="${40+w*.35}" y1="10" x2="${40+w*.35}" y2="${h+10}" stroke="#ff7ac3" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${40+w/2}" y="${h+32}" text-anchor="middle" font-size="16" fill="#2b2350">base ${base} cm</text><text x="${46+w*.35}" y="${h/2+15}" font-size="16" fill="#c2185b">height ${ht} cm</text></svg>`;
    return{prompt:'What is the area of the triangle? (square cm)',text:'',svg,ans,choices:mc(ans,[base*ht,base+ht,ans+base,ans/2],()=>ans+ri(-6,6)),
      hint:'Triangle area = base × height ÷ 2.',explain:`A triangle is half of a rectangle: ${base} × ${ht} = ${base*ht}, then ÷ 2 = ${ans} square cm.`};
  },
  word(L){
    const n=pick(['Ana','Kai','Mia','Leo','Sam','Zoe','Omar','Lily','Raj','Noa','Ivy','Ben']);
    if(L===1){const a=ri(3,15),b=ri(2,12),it=pick(['apples','shells','marbles','stickers','cookies']),ans=a+b;
      return{prompt:'Word problem',text:'',story:`${n} has ${a} ${it}. A friend gives ${n} ${b} more. How many ${it} does ${n} have now?`,ans,
        choices:mc(ans,[Math.abs(a-b),ans+1,ans-1,a*b],()=>ans+ri(-5,5)),hint:'"More" means the amount goes up: add.',explain:`${n} gets more, so add: ${a} + ${b} = ${ans} ${it}.`}}
    if(L===2){const a=ri(20,60),b=ri(5,a-5),ans=a-b;
      return{prompt:'Word problem',text:'',story:`${n} had ${a} stickers and gave ${b} of them to friends. How many stickers does ${n} have left?`,ans,
        choices:mc(ans,[a+b,ans+10,ans-1,ans+1],()=>ans+ri(-6,6)),hint:'"Left" means some were taken away: subtract.',explain:`Giving away makes it smaller: ${a} − ${b} = ${ans} stickers left.`}}
    if(L===3){const g=ri(3,9),e=ri(3,12),it=pick(['crayons','eggs','pencils','cupcakes']),ans=g*e;
      return{prompt:'Word problem',text:'',story:`There are ${g} boxes with ${e} ${it} in each box. How many ${it} are there altogether?`,ans,
        choices:mc(ans,[g+e,ans+e,ans-g,g*10],()=>ans+ri(-6,6)),hint:'Equal groups → multiply.',explain:`${g} groups of ${e}: ${g} × ${e} = ${ans} ${it}.`}}
    if(L===4){const p=ri(2,9),q=ri(2,5),cost=p*q,pay=[10,20,50].find(v=>v>cost),ans=pay-cost;
      const ds=[cost,pay-p,ans+p,ans-p].filter(v=>v>0).map(v=>'$'+v);
      return{prompt:'Word problem (2 steps)',text:'',story:`Pens cost $${p} each. ${n} buys ${q} pens and pays with a $${pay} bill. How much change does ${n} get?`,ans:'$'+ans,
        choices:mc('$'+ans,ds,()=>'$'+Math.max(1,ans+ri(-5,5))),hint:'Step 1: find the total cost. Step 2: subtract it from what was paid.',
        explain:`Step 1: ${q} × $${p} = $${cost}. Step 2: $${pay} − $${cost} = $${ans} change.`}}
    let tot,per;do{tot=ri(20,60);per=ri(3,8)}while(tot%per===0);const fl=Math.floor(tot/per),r=tot%per;
    if(Math.random()<.5)return{prompt:'Word problem (think about the remainder!)',text:'',story:`${tot} students are going on a trip. Each car holds ${per} students. How many cars are needed so everyone can go?`,ans:fl+1,
      choices:mc(fl+1,[fl,fl+2,r,(tot/per).toFixed(1)],()=>fl+ri(-2,3)),hint:'Divide, then ask: what happens to the leftover students?',
      explain:`${tot} ÷ ${per} = ${fl} remainder ${r}. Those ${r} students still need a ride, so you need ${fl+1} cars.`};
    return{prompt:'Word problem (think about the remainder!)',text:'',story:`${n} packs ${tot} apples into bags of ${per}. How many FULL bags can ${n} make?`,ans:fl,
      choices:mc(fl,[fl+1,r,fl-1,(tot/per).toFixed(1)],()=>fl+ri(-2,3)),hint:'Divide. Leftover apples are not a full bag.',
      explain:`${tot} ÷ ${per} = ${fl} remainder ${r}. The ${r} leftover apples don't fill a bag, so ${fl} full bags.`};
  },
  ratio(L){
    if(L===1){let a=ri(1,4),b=ri(2,6);if(a===b)b++;const k=ri(2,5),ans=b*k;
      return{prompt:'Ratio',text:'',story:`For every ${a} cat${a>1?'s':''} there ${b>1?'are':'is'} ${b} dogs. If there are ${a*k} cats, how many dogs are there?`,ans,
        choices:mc(ans,[b+a*k-a,a*k,ans+b,b*(k+1)],()=>ans+ri(-4,4)),hint:`How many times bigger is ${a*k} than ${a}?`,
        explain:`${a} → ${a*k} is ×${k}, so do the same to the dogs: ${b} × ${k} = ${ans}. (Adding the same amount instead is a common trap!)`}}
    if(L===2){const n=ri(2,8),u=ri(2,9),tot=n*u;
      return{prompt:'Unit rate',text:'',story:`${n} notebooks cost $${tot} in total. How much does 1 notebook cost?`,ans:'$'+u,
        choices:mc('$'+u,['$'+n,'$'+(u+1),'$'+(u*2),'$'+(tot-n)],()=>'$'+ri(1,12)),hint:'Share the total cost equally: divide.',explain:`$${tot} ÷ ${n} = $${u} for one notebook.`}}
    if(L===3){let a=ri(2,7),b=ri(2,9);if(a===b)b++;const k=ri(2,6),ans=b*k;
      return{prompt:'Find the missing number',text:`${a} : ${b} = ${a*k} : ?`,ans,choices:mc(ans,[b+a*k-a,ans+k,b*(k-1),a*k*b],()=>ans+ri(-5,5)),
        hint:`What do you multiply ${a} by to get ${a*k}?`,explain:`${a} × ${k} = ${a*k}, so multiply the other side by ${k} too: ${b} × ${k} = ${ans}.`}}
    if(L===4){const s=ri(4,12)*5,t=ri(2,6);
      if(Math.random()<.5)return{prompt:'Speed',text:'',story:`A train travels ${s*t} km in ${t} hours at a steady speed. How many km does it travel in 1 hour?`,ans:s,
        choices:mc(s,[s*t-t,s+10,s*2,s*t*t],()=>s+ri(-4,4)*5),hint:'Distance ÷ time = speed.',explain:`${s*t} km ÷ ${t} hours = ${s} km per hour.`};
      return{prompt:'Speed',text:'',story:`A cyclist rides at ${s} km per hour for ${t} hours. How far does the cyclist go?`,ans:s*t,
        choices:mc(s*t,[s+t,s*t+s,s*(t-1),s*t*2],()=>s*t+ri(-4,4)*5),hint:'Speed × time = distance.',explain:`${s} km each hour for ${t} hours: ${s} × ${t} = ${s*t} km.`};}
    let a=ri(1,5),b=ri(2,7);if(a===b)b++;const u=ri(2,9),tot=(a+b)*u,ans=b*u;
    return{prompt:'Share in a ratio',text:'',story:`Share ${tot} sweets between Ana and Kai in the ratio ${a} : ${b}. How many sweets does Kai get?`,ans,
      choices:mc(ans,[a*u,tot-b,ans+u,Math.round(tot/2)],()=>ans+ri(-5,5)),hint:`There are ${a} + ${b} = ${a+b} parts in total.`,
      explain:`${a} + ${b} = ${a+b} parts. One part = ${tot} ÷ ${a+b} = ${u}. Kai gets ${b} parts: ${b} × ${u} = ${ans}.`};
  },
  addsub(L){
    const max=[10,20,100,200,1000][L-1];
    const sub=L===1?Math.random()<.3:Math.random()<.5;
    let a=ri(1,max),b=ri(1,max);if(sub&&a<b)[a,b]=[b,a];
    const ans=sub?a-b:a+b,op=sub?'−':'+',t=b-b%10,o=b%10;
    const explain=(t&&o)?`Split ${b} into ${t} and ${o}. ${a} ${op} ${t} = ${sub?a-t:a+t}, then ${op} ${o} = ${ans}.`
      :`${a} ${op} ${b} = ${ans}. Try counting ${sub?'back':'on'} from ${a}.`;
    return{prompt:'Work it out',text:`${a} ${op} ${b} = ?`,ans,choices:mc(ans,[ans+1,ans-1,ans+10,ans-10,sub?a+b:Math.abs(a-b)],()=>ans+ri(-6,6)),
      hint:sub?'Take away the tens first, then the ones.':'Add the tens first, then the ones.',explain};
  },
  muldiv(L){
    let a,b,ans,text,explain,hint,ds;
    if(L!==3&&L!==5){
      if(L===1){a=pick([2,5,10]);b=ri(2,10)}else if(L===2){a=ri(3,10);b=ri(2,10)}else{a=ri(12,49);b=ri(2,9)}
      ans=a*b;text=`${a} × ${b} = ?`;
      if(L===4){const t=a-a%10,o=a%10;explain=`Split ${a} into ${t} + ${o}. ${t} × ${b} = ${t*b} and ${o} × ${b} = ${o*b}. ${t*b} + ${o*b} = ${ans}.`;hint='Split the big number into tens and ones.'}
      else{explain=`${a} × ${b} means ${b} groups of ${a}. ${a} × ${b-1} = ${a*(b-1)}, and one more ${a} makes ${ans}.`;hint=`Count up in ${a}s, ${b} times.`}
      ds=[ans+a,ans-a,ans+b,a+b,ans+10];
    }else{
      const d=L===3?ri(2,10):ri(3,9),q=L===3?ri(2,10):ri(11,40),n=d*q;ans=q;text=`${n} ÷ ${d} = ?`;
      explain=`${n} ÷ ${d} = ${q}, because ${q} × ${d} = ${n}.`;hint=`What number times ${d} makes ${n}?`;ds=[q+1,q-1,q+2,d,q+10];
    }
    return{prompt:'Work it out',text,ans,choices:mc(ans,ds,()=>ans+ri(-6,6)),hint,explain};
  },
  frac(L){
    if(L===1){const d=ri(2,8),n=ri(1,d-1),ans=`${n}/${d}`;
      return{prompt:'What fraction of the bar is coloured?',text:'',visual:{n,d},ans,choices:mc(ans,[`${d-n}/${d}`,`${n}/${d+1}`,`${d}/${n}`,`${n+1}/${d}`],()=>`${ri(1,7)}/${ri(2,9)}`),
        hint:'Count the coloured parts, then count ALL the parts.',explain:`${n} of the ${d} equal parts are coloured, so it's ${n}/${d}.`}}
    if(L===2){const d=ri(2,6),n=ri(1,d-1),k=ri(2,4),ans=`${n*k}/${d*k}`;
      return{prompt:`Which fraction is equal to ${n}/${d}?`,text:`${n}/${d} = ?`,ans,choices:mc(ans,[`${n+k}/${d+k}`,`${n*k}/${d+k}`,`${n}/${d*k}`,`${n*k}/${d*k+1}`],()=>`${ri(1,9)}/${ri(2,12)}`),
        hint:'Multiply the top AND the bottom by the same number.',explain:`Multiply the top and bottom by ${k}: ${n} × ${k} = ${n*k} and ${d} × ${k} = ${d*k}. So ${n}/${d} = ${ans}.`}}
    if(L===3){const d=ri(3,12),a=ri(1,d-2),b=ri(1,d-1-a),ans=`${a+b}/${d}`;
      return{prompt:'Add the fractions',text:`${a}/${d} + ${b}/${d}`,ans,choices:mc(ans,[`${a+b}/${2*d}`,`${a*b}/${d}`,`${a+b+1}/${d}`,`${a+b-1}/${d}`],()=>`${ri(1,d)}/${d}`),
        hint:'The bottoms match? Keep the bottom and just add the tops!',explain:`The bottoms are both ${d}, so keep ${d} and add the tops: ${a} + ${b} = ${a+b}. Answer: ${ans}.`}}
    if(L===4){const d=ri(2,5),k=ri(2,3),D=d*k,a=ri(1,d-1),b=ri(1,D-1),ans=`${a*k+b}/${D}`;
      return{prompt:'Add the fractions',text:`${a}/${d} + ${b}/${D}`,ans,choices:mc(ans,[`${a+b}/${d+D}`,`${a+b}/${D}`,`${a*k+b}/${d+D}`,`${a*k+b+1}/${D}`],()=>`${ri(1,D+3)}/${D}`),
        hint:`Turn ${a}/${d} into ${D}ths first.`,explain:`Make the bottoms match: ${a}/${d} = ${a*k}/${D} (×${k} top and bottom). Then ${a*k}/${D} + ${b}/${D} = ${ans}.`}}
    const b=ri(2,6),d=ri(2,6),a=ri(1,b-1),c=ri(1,d-1),ans=`${a*c}/${b*d}`;
    return{prompt:'Multiply the fractions',text:`${a}/${b} × ${c}/${d}`,ans,choices:mc(ans,[`${a+c}/${b+d}`,`${a*c}/${b+d}`,`${a*d}/${b*c}`,`${a*c+1}/${b*d}`],()=>`${ri(1,9)}/${ri(4,36)}`),
      hint:'Tops times tops, bottoms times bottoms.',explain:`Multiply the tops: ${a} × ${c} = ${a*c}. Multiply the bottoms: ${b} × ${d} = ${b*d}. Answer: ${ans}.`};
  },
  dec(L){
    if(L===1){const t=ri(3,9),x1=f3(t/10+ri(0,9)/100),trap=f3((t-1)/10+ri(50,99)/1000),x3=f3((t-1)/10),x4=f3(ri(1,9)/100);
      return{prompt:'Which number is the BIGGEST?',text:'',ans:x1,choices:shuffle([x1,trap,x3,x4]),hint:'Compare the first digit after the decimal point.',
        explain:`Look at the tenths (first digit after the point). ${x1} has ${t} tenths, more than the others. More digits doesn't mean bigger!`}}
    if(L===2){const a=ri(11,99)/10,b=ri(11,99)/10,ans=f3(a+b);
      return{prompt:'Add the decimals',text:`${a} + ${b}`,ans,choices:mc(ans,[f3(a+b+1),f3(a+b-.1),f3(a+b+.1),f3((a*10+b*10)/100)],()=>f3(a+b+ri(-20,20)/10)),
        hint:'Line up the decimal points, then add like normal.',explain:`Line up the points and add: ${a} + ${b} = ${ans}. (Same as ${Math.round(a*10)} + ${Math.round(b*10)} = ${Math.round((a+b)*10)} tenths.)`}}
    if(L===3){const N=ri(2,30)*10,ans=N/10;
      return{prompt:'Percents',text:`10% of ${N} = ?`,ans,choices:mc(ans,[f3(N/100),N/5,N/2,ans+10],()=>ans+ri(-5,5)),hint:'10% means 1 out of every 10.',
        explain:`10% is one tenth, so divide by 10: ${N} ÷ 10 = ${ans}.`}}
    if(L===4){const P=pick([20,25,50,75]),N=P===50?ri(2,40)*2:P===20?ri(2,25)*5:ri(2,25)*4,ans=N*P/100;
      const words={20:'a fifth (÷5)',25:'a quarter (÷4)',50:'half (÷2)',75:'three quarters (÷4, then ×3)'};
      return{prompt:'Percents',text:`${P}% of ${N} = ?`,ans,choices:mc(ans,[N/10,N-ans,ans+P/5,f3(N*P/1000)],()=>ans+ri(-6,6)),hint:`${P}% is ${words[P]}.`,
        explain:`${P}% is ${words[P]}. ${N} → ${ans}.`}}
    const [n,d]=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[3,10],[7,10],[9,10]]),ans=f3(n/d);
    return{prompt:'Turn the fraction into a decimal',text:`${n}/${d} = ?`,ans,choices:mc(ans,[`${n}.${d}`,`0.${n}`,f3(n/d/10),f3(n/d+.1)],()=>f3(ri(1,99)/100)),
      hint:'Make the bottom 10 or 100.',explain:`${n}/${d} = ${n} ÷ ${d} = ${ans}. Tip: make the bottom 10 or 100 (${d===2?'1/2 = 5/10':d===4?'1/4 = 25/100':d===5?'1/5 = 2/10':'it already is!'}).`};
  },
  alg(L){
    const x=ri(2,12);let text,ans=x,ds,explain,hint;
    if(L===1){const a=ri(1,20),b=x+a;text=`x + ${a} = ${b}`;ds=[b+a,x+1,x-1,b];explain=`Take ${a} away from both sides: x = ${b} − ${a} = ${x}.`;hint='Undo the + by subtracting.'}
    else if(L===2){const a=ri(2,9),b=a*x;text=`${a}x = ${b}`;ds=[b-a,x+1,x-1,b+a];explain=`${a}x means ${a} × x. Divide both sides by ${a}: x = ${b} ÷ ${a} = ${x}.`;hint=`What times ${a} makes ${b}?`}
    else if(L===3){const a=ri(2,6),b=ri(1,15),c=a*x+b;text=`${a}x + ${b} = ${c}`;ds=[c-b,x+1,x-1,Math.round(c/a)];explain=`First take ${b} from both sides: ${a}x = ${c-b}. Then divide by ${a}: x = ${x}.`;hint=`Get rid of the + ${b} first.`}
    else if(L===4){const a=ri(2,5),b=ri(1,9),c=a*(x+b);text=`${a}(x + ${b}) = ${c}`;ds=[c/a,c/a+b,x+1,c-b];explain=`Divide both sides by ${a}: x + ${b} = ${c/a}. Then take away ${b}: x = ${x}.`;hint=`Divide by ${a} first.`}
    else{const a=ri(2,5),k=ri(2,9),b=ri(1,9),c=k+b;ans=a*k;text=`x ÷ ${a} + ${b} = ${c}`;ds=[k,(c+b)*a,ans+a,ans-a];explain=`Take ${b} from both sides: x ÷ ${a} = ${k}. Multiply by ${a}: x = ${ans}.`;hint=`Undo the + ${b}, then undo the ÷ ${a}.`}
    return{prompt:'Solve for x',text,ans,choices:mc(ans,ds,()=>ans+ri(-5,5)),hint,explain};
  },
};
