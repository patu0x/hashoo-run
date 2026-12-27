import {Pic,write,strip,crop,resize,load} from './pixel.mjs';import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';import {spawnSync} from 'node:child_process';
const R='./', S=R+'assets/source/', M=JSON.parse(readFileSync(R+'design/ASSET_MANIFEST.json')),notes=[];
const get=id=>M.assets.find(a=>a.id===id);
const save=(id,p)=>{let a=get(id);if(p.w!==a.width||p.h!==a.height)throw Error(id+' size');write(p,R+a.path);return R+a.path};
function norm(a,thr=178,multi=false){
 const w=a.w,h=a.h,n=w*h,mask=new Uint8Array(n),seen=new Uint8Array(n),stack=new Int32Array(n),groups=[];
 for(let i=0;i<n;i++)mask[i]=a.b[i*4+3]>=thr?1:0;
 for(let i=0;i<n;i++){if(!mask[i]||seen[i])continue;let end=0,start=0;seen[i]=1;stack[end++]=i;while(start<end){let k=stack[start++],x=k%w,y=Math.floor(k/w);for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){let j=yy*w+xx;if(mask[j]&&!seen[j]){seen[j]=1;stack[end++]=j}}}groups.push(Int32Array.from(stack.subarray(0,end)))}
 groups.sort((a,b)=>b.length-a.length);if(!groups.length)throw Error('empty alpha');
 let keep=groups.filter((g,i)=>i===0||(multi&&g.length>groups[0].length*.025));let x0=w,y0=h,x1=-1,y1=-1;let p=new Pic(w,h);
 for(const g of keep)for(const j of g){let x=j%w,y=Math.floor(j/w);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);let k=j*4;p.b[k]=a.b[k];p.b[k+1]=a.b[k+1];p.b[k+2]=a.b[k+2];p.b[k+3]=255}
 return crop(p,x0,y0,x1-x0+1,y1-y0+1);
}
function grid(file,nx,ny,bx,by,th=178){let a=load(file),bxs=bx??Array.from({length:nx+1},(_,i)=>Math.round(i*a.w/nx)),bys=by??Array.from({length:ny+1},(_,i)=>Math.round(i*a.h/ny));let rows=[];for(let y=0;y<ny;y++){let row=[];for(let x=0;x<nx;x++){let raw=crop(a,bxs[x],bys[y],bxs[x+1]-bxs[x],bys[y+1]-bys[y]);let p;try{p=norm(raw,th)}catch{p=norm(raw,Math.floor(th*.55));notes.push('Lower alpha threshold: '+file+' '+y+','+x)}row.push(p)}rows.push(row)}return rows}
const fit=(p,w,h,scale,baseline=h-6,center=true)=>{let q=new Pic(w,h);let ww=Math.max(1,Math.round(p.w*scale)),hh=Math.max(1,Math.round(p.h*scale));let x=Math.floor((w-ww)/2),y=center?baseline-hh+1:Math.floor((h-hh)/2);q.blit(resize(p,ww,hh),x,y);return q};
function scaleFamily(frames,w,h){return Math.min(w/Math.max(...frames.map(p=>p.w)),h/Math.max(...frames.map(p=>p.h)))}
function quantize(file,colors=64){let t=file+'.tmp.png';let r=spawnSync('magick',[file,'+dither','-colors',String(colors),'-define','png:color-type=6',t]);if(r.status!==0)throw Error(String(r.stderr));let p=load(t);for(let i=3;i<p.b.length;i+=4){p.b[i]=p.b[i]>=128?255:0;if(!p.b[i])p.b.fill(0,i-3,i)}write(p,file);spawnSync('rm',['-f',t]);}
function seq(id,ps,scale,baseline,colors=64){let a=get(id);let frames=ps.map(p=>fit(p,a.frame_width,a.frame_height,scale,baseline));let file=save(id,strip(frames,a.frame_width,a.frame_height));quantize(file,colors)}
let old=grid(S+'hashoo-explorer-poses-source.png',8,4,undefined,undefined,205),newh=grid(S+'mvp-hashoo-actions-source.png',6,4,undefined,[0,280,535,775,1024],178);
let hs=scaleFamily(newh.flat(),55,48),os=scaleFamily(old.flat(),55,48);
const run=load(R+'assets/review/hashoo-run-candidate.png');save('hashoo-run',run);quantize(R+get('hashoo-run').path,72);
seq('hashoo-idle',old[1].slice(0,4),os,58,72);
seq('hashoo-jump',newh[0],hs,58,64);
seq('hashoo-duck',newh[1].slice(1,5),hs,58);
seq('hashoo-land',[newh[1][3],newh[1][4],newh[1][5],newh[1][0]],hs,58);
seq('hashoo-cast-run',newh[2],hs,58);
seq('hashoo-ultimate',[...newh[3].slice(0,4),newh[2][3],newh[3][4],newh[2][4],newh[3][5]],hs,58);
seq('hashoo-hit',old[3].slice(0,4),os,58,72);
let airPath=S+'mvp-hashoo-air-defeat-source.png';if(existsSync(airPath)){let air=grid(airPath,6,2),as=scaleFamily(air.flat(),55,48);seq('hashoo-cast-air',air[0],as,58);seq('hashoo-defeat',air[1],as,58)}else{seq('hashoo-cast-air',[newh[0][1],newh[0][2],newh[2][2],newh[2][3],newh[0][4],newh[2][5]],hs,58);seq('hashoo-defeat',[old[3][2],old[3][3],...old[3].slice(4)],os,58,72);notes.push('Cast-air and defeat are mixed-pose candidates pending dedicated art.')}
let menu=old[1].slice(0,4),ms=scaleFamily(menu,166,158);seq('hero-idle',menu,ms,178,112);
let avSrc=old[1][0],avHead=crop(avSrc,Math.floor(avSrc.w*.24),0,Math.ceil(avSrc.w*.72),Math.ceil(avSrc.h*.62));let av=fit(avHead,48,48,Math.min(42/avHead.w,42/avHead.h),43);let f=save('avatar',av);quantize(f,56);
let en=grid(S+'mvp-enemy-actions-source.png',6,6,[0,300,535,775,1010,1245,1536],[0,177,348,508,672,830,1024],165);
let mush=scaleFamily([...en[0],...en[1]],42,37),slime=scaleFamily([...en[2],...en[3]],42,35),bat=scaleFamily([...en[4],...en[5]],55,49);
seq('mushroom-move',en[0],mush,42,48);seq('mushroom-hit',en[1].slice(0,3),mush,42,48);seq('mushroom-death',en[1].slice(1),mush,42,48);
seq('slime-move',en[2],slime,42,48);seq('slime-hit',en[3].slice(0,3),slime,42,48);seq('slime-death',en[3].slice(1),slime,42,48);
seq('void-eye-move',en[4],bat,57,64);
let batPath=S+'mvp-bat-attack-death-source.png';if(existsSync(batPath)){let v=grid(batPath,6,2),vs=scaleFamily(v.flat(),55,49);seq('void-eye-attack',v[0],vs,57);seq('void-eye-hit',v[1].slice(0,3),vs,57);seq('void-eye-death',v[1].slice(1),vs,57)}else{seq('void-eye-attack',[en[4][0],en[4][2],en[5][0],en[5][1],en[4][3],en[4][5]],bat,57);seq('void-eye-hit',en[5].slice(2,5),bat,57);seq('void-eye-death',en[5].slice(1),bat,57);notes.push('Void-eye attack assembled from separate charge/lunge and hover poses; review timing.')}
function cover(p,w,h){let s=Math.max(w/p.w,h/p.h),ww=Math.round(p.w*s),hh=Math.round(p.h*s);return crop(resize(p,ww,hh),Math.floor((ww-w)/2),Math.floor((hh-h)/2),w,h)}
save('menu-world',cover(load(S+'mvp-menu-world-source.png'),960,540));
// Choose two adjacent sections of the wide source, preserving native aspect ratio. Mirror
// each layer at its midpoint so the left/right boundary matches exactly, including alpha.
let forest=load(S+'mvp-forest-layers-source.png');
function chroma(p){for(let i=0;i<p.b.length;i+=4){let r=p.b[i],g=p.b[i+1],b=p.b[i+2];if(g>125&&g>r*1.45&&g>b*1.45&&g-r>65){p.b.fill(0,i,i+4)}else{p.b[i+3]=255;if(g>r+30&&g>b+30)p.b[i+1]=Math.max(r,b)+6}}return p}
function mirroredLayer(a,x,y,w,h,outh,opaque=false){let window=crop(a,x,y,w,h);if(!opaque)chroma(window);let half=resize(window,240,outh),p=new Pic(480,270);if(opaque){p.blit(half,0,0);for(let yy=0;yy<270;yy++)for(let xx=0;xx<240;xx++)p.p(240+xx,yy,half.get(239-xx,yy));}else{let y0=270-outh;p.blit(half,0,y0);for(let yy=0;yy<outh;yy++)for(let xx=0;xx<240;xx++)p.p(240+xx,y0+yy,half.get(239-xx,yy));}return p}
save('forest-far',mirroredLayer(forest,208,0,209,237,270,true));
save('forest-middle',mirroredLayer(forest,440,239,350,243,166,false));
save('forest-near',mirroredLayer(forest,230,486,340,236,166,false));
// Source storyboard is intentionally separate original art, NOT the UI concept. Each independent
// scene is framed to 16:9 without stretching. These are animatic shot bases, not layer-complete.
let st=load(S+'intro-storyboard-source.png'),ids=['intro-flight','intro-cockpit','intro-storm','intro-hsk-scatter','intro-landing','intro-forest-discovery'];let boxes=[[3,51],[560,89],[1117,26],[3,517],[560,531],[1117,522]];
for(let i=0;i<6;i++){let [x,y]=boxes[i];save(ids[i],resize(crop(st,x,y,550,310),960,540))}
let props=load(S+'mvp-intro-props-source.png');let layers=[['plane',0,45,650,410,360,170,false],['propeller',680,0,245,480,96,192,false],['clouds',970,35,566,430,320,160,true],['storm',0,505,510,519,256,256,true],['hsk-scatter',510,516,482,508,256,256,true],['hashoo',1010,515,526,509,192,192,false]];
let layerMeta=[];for(const [id,x,y,w,h,ow,oh,multi] of layers){let p=norm(crop(props,x,y,w,h),id==='storm'||id==='clouds'?120:170,multi),sc=Math.min((ow-4)/p.w,(oh-4)/p.h),out=fit(p,ow,oh,sc,oh-3,false),file=R+'assets/intro/layers/'+id+'.png';write(out,file);quantize(file,96);layerMeta.push({id,path:'assets/intro/layers/'+id+'.png',width:ow,height:oh,origin:[.5,.5],note:id==='propeller'?'Rotate around center hub; confirm pivot visually.':'Independent cutscene prop; placement and motion in IntroScene pending.'})}
writeFileSync(R+'assets/intro/layers/layers.json',JSON.stringify({status:'candidate',notes:'Extra layer art outside 62 MVP manifest; static shot bases still need scene integration.',layers:layerMeta},null,2)+'\n');
writeFileSync(R+'assets/review/assembly-notes.json',JSON.stringify({notes,sources:'Original project sources and integrated generated source sheets; technical assembly only. No runtime approval.'},null,2)+'\n');console.log('Assembly complete',notes)
