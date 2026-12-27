import {spawnSync} from 'node:child_process';import {mkdirSync} from 'node:fs';import {dirname} from 'node:path';
export const hex=s=>{s=s.replace('#','');return [parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16),s.length===8?parseInt(s.slice(6,8),16):255]};
export class Pic{
 constructor(w,h){this.w=w;this.h=h;this.b=Buffer.alloc(w*h*4)}
 p(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||x>=this.w||y<0||y>=this.h)return; if(typeof c==='string')c=hex(c);this.b.set(c,(y*this.w+x)*4)}
 get(x,y){return [...this.b.subarray((y*this.w+x)*4,(y*this.w+x)*4+4)]}
 rect(x,y,w,h,c){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)this.p(xx,yy,c)}
 poly(pts,c){let mn=Math.floor(Math.min(...pts.map(p=>p[1]))),mx=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=mn;y<=mx;y++){let a=[];for(let i=0;i<pts.length;i++){let [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if(y1===y2)continue;if(y>=Math.min(y1,y2)&&y<Math.max(y1,y2))a.push(x1+(y-y1)*(x2-x1)/(y2-y1));}a.sort((x,y)=>x-y);for(let i=0;i+1<a.length;i+=2)for(let x=Math.ceil(a[i]);x<=Math.floor(a[i+1]);x++)this.p(x,y,c)}}
 el(cx,cy,rx,ry,c){if(rx<=0||ry<=0)return;for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)this.p(x,y,c)}
 line(x1,y1,x2,y2,c,t=1){let n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);for(let i=0;i<=n;i++){let x=Math.round(x1+(x2-x1)*i/n),y=Math.round(y1+(y2-y1)*i/n);this.rect(x-Math.floor(t/2),y-Math.floor(t/2),t,t,c)}}
 blit(a,x0,y0){for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){let c=a.get(x,y);if(c[3])this.p(x+x0,y+y0,c)}}
}
export function write(p,file){mkdirSync(dirname(file),{recursive:true});let r=spawnSync('magick',['-size',p.w+'x'+p.h,'-depth','8','rgba:-','-define','png:color-type=6',file],{input:p.b,maxBuffer:20e6});if(r.status!==0)throw Error(r.stderr)}
export function load(file){let r=spawnSync('magick',['identify','-format','%w %h',file],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);let [w,h]=r.stdout.trim().split(' ').map(Number),p=new Pic(w,h);let b=spawnSync('magick',[file,'-alpha','on','-depth','8','rgba:-'],{maxBuffer:100e6});if(b.status!==0)throw Error(b.stderr);p.b=b.stdout;return p}
export function crop(a,x,y,w,h){let p=new Pic(w,h);for(let i=0;i<h;i++)a.b.copy(p.b,i*w*4,((y+i)*a.w+x)*4,((y+i)*a.w+x+w)*4);return p}
export function resize(a,w,h){let p=new Pic(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)p.p(x,y,a.get(Math.min(a.w-1,Math.floor((x+.5)*a.w/w)),Math.min(a.h-1,Math.floor((y+.5)*a.h/h))));return p}
export function strip(frames,w,h){let p=new Pic(w*frames.length,h);frames.forEach((f,i)=>p.blit(f,w*i,0));return p}
export function star(p,x,y,r,c){p.poly([[x,y-r],[x+1,y-1],[x+r,y],[x+1,y+1],[x,y+r],[x-1,y+1],[x-r,y],[x-1,y-1]],c)}
export function rnd(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
