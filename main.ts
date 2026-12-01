import{readdirSync as E,mkdirSync as G,readFileSync as H,writeFileSync as L}from'node:fs';
const V='#VALUE!',D='#DIV/0!',F='#REF!',J='#N/A',W='#NUM!',X='#NAME?',Z='#CIRC!';
const I=v=>typeof v=='string'&&v[0]=='#';
const T=/(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2})(?![A-Za-z0-9_.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),:]))/y;
const N=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const C=(v,k)=>{
 if(I(v))return v;
 if(typeof v=='string'){
  if(k==1)return v;
  if(k==0){const m=N.exec(v);return m?+m[1]/(m[2]?100:1):V}
  return v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:V;
 }
 if(k==0)return+v;
 if(k==1)return v===null?'':{true:'TRUE',false:'FALSE'}[v]??''+ +v.toPrecision(15);
 return!!v;
};
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const K=w=>typeof w=='number'?0:typeof w=='string'?'':false;
const O=(a,b)=>{
 if(a===b)return 0;
 if(a===null)a=K(b);else if(b===null)b=K(a);
 const x=R(a),y=R(b);
 if(x!=y)return x<y?-1:1;
 if(x==1){a=a.toLowerCase();b=b.toLowerCase()}
 return a<b?-1:a>b?1:0;
};
function B(o,a,b){
 if(o=='&'){const s=C(a,1),t=C(b,1);return I(s)?s:I(t)?t:s+t}
 if('<=>'.includes(o[0])){
  if(I(a))return a;if(I(b))return b;
  const x=O(a,b);
  return{'=':x==0,'<>':x!=0,'<':x<0,'>':x>0,'<=':x<=0,'>=':x>=0}[o];
 }
 const x=C(a,0),y=C(b,0);
 if(I(x))return x;if(I(y))return y;
 if(o=='+')return x+y;
 if(o=='-')return x-y;
 if(o=='*')return x*y;
 if(o=='/')return y==0?D:x/y;
 if(x==0)return y==0?W:y<0?D:0;
 const p=x**y;
 return p!==p?W:p;
}
const P=s=>{
 const t=[];let m,i=0;T.lastIndex=0;
 while(T.lastIndex<s.length&&(m=T.exec(s)))t.push([m[1]?0:m[2]?1:m[3]?2:m[4]?3:4,m[1]||m[2]||m[3]||m[4]||m[5]]);
 const o=v=>t[i]&&t[i][0]==4&&t[i][1]==v;
 const x=v=>{if(!o(v))throw 0;i++};
 const Q={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
 const ex=p=>{
  let a=pc();
  for(;;){
   const z=t[i],q=z&&Q[z[1]];
   if(!(q>=p))break;
   i++;a=['b',z[1],a,ex(q+1)];
  }
  return a;
 };
 const pr=()=>{
  const z=t[i++];
  if(z[0]==0)return['l',+z[1]];
  if(z[0]==1)return['l',z[1].slice(1,-1).replaceAll('""','"')];
  if(z[0]==2){
   const v=z[1].replaceAll('$','');
   if(o(':')){
    i++;const w=t[i++][1].replaceAll('$',''),a=A(v),b=A(w);
    return['g',a[0],a[1],b[0],b[1]];
   }
   const[c,r]=A(v);return['r',c,r,c,r];
  }
  if(z[0]==3){
   const w=z[1].toUpperCase();
   if(o('(')){
    i++;const a=[];
    if(!o(')')){a.push(ex(0));while(o(',')){i++;a.push(ex(0))}}
    x(')');return['f',w,a];
   }
   if(w=='TRUE')return['l',true];
   if(w=='FALSE')return['l',false];
   return['x',w];
  }
  const e=ex(0);x(')');return e;
 };
 const un=()=>o('-')||o('+')?['n',t[i++][1],un()]:pr();
 const pc=()=>{let a=un();for(;o('%');i++)a=['p',a];return a};
 const y=ex(0);
 if(t[i]!==void 0)throw 0;
 return y;
}
const wb=s=>{
 const M=new Map(),o=[];
 for(const l of s.split('\n')){
  if(!l)continue;
  const w=l.split('\t'),[a,b]=A(w[0]),x=w[1],y={c:a,r:b};
  if(x[0]=='='){y.a=P(x.slice(1));o.push(w[0])}
  else y.v=x[0]=="'"?x.slice(1):x=='TRUE'?true:x=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(x)?+x:x;
  M.set(b*32+a,y);
 }
 const Fs=[...M.values()].filter(x=>x.a);
 const dp=new Map();
 let u;
 const Wd=n=>{
  const k=n[0];
  if(k=='r'){const g=M.get(n[2]*32+n[1]);if(g&&g.a)u.add(g)}
  else if(k=='g'){for(const g of Fs)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])u.add(g)}
  else if(k=='b'){Wd(n[2]);Wd(n[3])}
  else if(k=='n')Wd(n[2]);
  else if(k=='p')Wd(n[1]);
  else if(k=='f')for(const a of n[2])Wd(a);
 };
 for(const f of Fs){u=new Set();Wd(f.a);dp.set(f,[...u])}
 const z=new Set();
 for(const f of Fs){
  const q=[...dp.get(f)],s=new Set();
  let h=false;
  while(q.length&&!h){
   const w=q.pop();
   if(w===f)h=true;
   else if(!s.has(w)){s.add(w);q.push(...dp.get(w))}
  }
  if(h)z.add(f);
 }
 const val=(c,r)=>{
  const x=M.get(r*32+c);
  return!x?null:!x.a?x.v:z.has(x)?Z:x.v??(x.v=ev(x.a)??0);
 };
 const rect=q=>q[0]=='g'||q[0]=='r'?q.slice(1):null;
 const cls=q=>{const a=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)a.push(val(c,r));return a};
 const look=(v,l,t)=>{
  let f=-1;
  for(let k=0;k<l.length;k++){
   const x=l[k];
   if(x===null||I(x)||R(x)!=R(v))continue;
   const w=O(x,v);
   if(t==0){if(w==0)return k}
   else if(t==1?w<=0:w>=0)f=k;
   else break;
  }
  return f;
 };
 const Y2=x=>{const v=C(ev(x),0);return I(v)?v:Math.trunc(v)};
 const agg=(a,k)=>{
  const x=[];
  for(const n of a){
   const q=rect(n);
   if(q)for(const v of cls(q)){if(I(v))return v;if(typeof v=='number')x.push(v)}
   else{const v=C(ev(n),0);if(I(v))return v;x.push(v)}
  }
  if(k<2){const s=x.reduce((s,v)=>s+v,0);return k==1?(x.length?s/x.length:D):s}
  return x.length?(k==2?Math.min(...x):Math.max(...x)):0;
 };
 const side=(a,l)=>{
  const t=C(ev(a[0]),1);if(I(t))return t;
  const n=a.length==2?Y2(a[1]):1;if(I(n))return n;
  if(n<0)return V;
  return l?t.slice(0,n):n?t.slice(-n):'';
 };
 const part=(a,k)=>{
  let n=Y2(a[0]);if(I(n))return n;
  if(n<61||n>2958465)return W;
  const d=new Date((n-25569)*864e5);
  return d['getUTC'+['FullYear','Month','Date'][k]]()+(k==1);
 };
 const U={
  SUM:a=>agg(a,0),AVERAGE:a=>agg(a,1),MIN:a=>agg(a,2),MAX:a=>agg(a,3),
  COUNT:a=>{let n=0;for(const x of a){const q=rect(x);for(const v of q?cls(q):[ev(x)]){if(typeof v=='number')n++;else if(!q&&(typeof v=='boolean'||typeof v=='string'&&!I(C(v,0))))n++}}return n},
  IF:a=>{const c=C(ev(a[0]),2);if(I(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false},
  VLOOKUP:a=>{
   const v=ev(a[0]);if(I(v))return v;if(v===null)return J;
   const q=rect(a[1]);if(!q)return V;
   const col=Y2(a[2]);if(I(col))return col;
   const ap=a.length==4?C(ev(a[3]),2):true;if(I(ap))return ap;
   if(col<1||col>q[2]-q[0]+1)return col<1?V:F;
   const k=look(v,cls([q[0],q[1],q[0],q[3]]),ap?1:0);
   if(k<0)return J;
   return val(q[0]+col-1,q[1]+k);
  },
  INDEX:a=>{
   const q=rect(a[0]);if(!q)return V;
   let row=Y2(a[1]);if(I(row))return row;
   let col=1;
   if(a.length==3&&(col=Y2(a[2]),I(col)))return col;
   else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1}
   if(row<1||col<1||row>q[3]-q[1]+1||col>q[2]-q[0]+1)return row<1||col<1?V:F;
   return val(q[0]+col-1,q[1]+row-1);
  },
  MATCH:a=>{
   const v=ev(a[0]);if(I(v))return v;if(v===null)return J;
   const q=rect(a[1]);if(!q)return V;
   let t=a.length==3?Y2(a[2]):1;if(I(t))return t;t=Math.sign(t);
   if(q[1]!=q[3]&&q[0]!=q[2])return J;
   const k=look(v,cls(q),t);
   return k<0?J:k+1;
  },
  CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cls(q):[ev(x)]){const t=C(v,1);if(I(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{const t=C(ev(a[0]),1);return I(t)?t:t.length},
  DATE:a=>{
   const p=[];
   for(const x of a){const v=Y2(x);if(I(v))return v;p.push(v)}
   if(p[0]<1900||p[0]>9999)return W;
   const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;
   return s===s&&s>=61&&s<=2958465?s:W;
  },
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 const ev=n=>{
  const k=n[0];
  if(k=='l')return n[1];
  if(k=='r')return val(n[1],n[2]);
  if(k=='g')return V;
  if(k=='x')return X;
  if(k=='n'){const v=ev(n[2]);if(n[1]=='+')return v;const x=C(v,0);return I(x)?x:-x||0}
  if(k=='p'){const x=C(ev(n[1]),0);return I(x)?x:x/100}
  if(k=='f'){const f=U[n[1]];return f?f(n[2]):X}
  return B(n[1],ev(n[2]),ev(n[3]));
 }
 return o.map(f=>{const[c,r]=A(f),v=val(c,r);return f+'\t'+(I(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':''+v)+'\n'}).join('');
}
for(const i of E('/input')){
 const p='/input/'+i,q='/output/'+i;
 G(q,{recursive:true});
 const t=H(p+'/workbook.txt','utf8');
 let o;
 try{o=wb(t)}catch(e){o='';for(const l of t.split('\n'))if(l.includes('\t='))o+=l.slice(0,l.indexOf('\t'))+'\t#VALUE!\n'}
 L(q+'/values.txt',o);
}
