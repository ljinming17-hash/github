import Phaser from 'phaser'
import schools from './data/schools.json'
export const key='yuyi-changan-1'
export type Save={name:string,id:number,level:number,wing:number,x:number,y:number}
export function read():Save|null{
 try{const p=JSON.parse(localStorage.getItem(key)||'null')
 return p?.name && schools[p.id] && Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null}catch{return null}
}
export class Base extends Phaser.Scene{
 label(x:number,y:number,t:string,size=24,color='#fff0c8'){
 return this.add.text(x,y,t,{fontFamily:'KaiTi,STKaiti,serif',fontSize:size,color,stroke:'#24152e',strokeThickness:4}).setOrigin(.5)
 }
 button(x:number,y:number,t:string,fn:()=>void,on=true,w=286){
 const b=this.label(x,y,t,26).setFixedSize(w,60).setAlign('center').setPadding(0,12).setBackgroundColor('#412343')
 const rim=this.add.rectangle(x,y,w+8,68).setStrokeStyle(3,0xfbc581)
 if(!on){b.setAlpha(.5);rim.setAlpha(.4);return}
 b.setInteractive({useHandCursor:true}).on('pointerover',()=>b.setBackgroundColor('#974454')).on('pointerout',()=>b.setBackgroundColor('#412343')).on('pointerdown',fn)
 }
 sky(){
 if(!this.textures.exists('street')){
 const tex=this.textures.createCanvas('street',320,180)!,c=tex.context
 function r(x:number,y:number,w:number,h:number,col:string){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 let seed=17
 const rand=(n:number)=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 const g=c.createLinearGradient(0,0,0,108)
 ;['#191943','#623b88','#e77089','#ffbf7d'].forEach((v,i)=>g.addColorStop(i/3,v))
 c.fillStyle=g;c.fillRect(0,0,320,110)
 for(let i=0;i<110;i++)r(rand(320),rand(57),1,1,'#ffe4bf')
 for(let j=25;j>0;j-=3)for(let y=-j;y<=j;y++){
 const a=Math.round(Math.sqrt(j*j-y*y));r(228-a,37+y,a*2+1,1,j>19?'#ffba8d38':'#fff1bc')}
 for(let i=0;i<40;i++)r(rand(320),42+rand(35),rand(43)+5,1,'#ffc29965')
 for(let k=0;k<2;k++)for(let x=0;x<320;x++)r(x,71+k*13+Math.sin(x/13+k)*6+Math.cos(x/7)*3+rand(3),1,40,k?'#593462':'#995075')
 function roof(x:number,y:number,w:number){
 for(let i=-w;i<=w;i++){
 const h=Math.floor(9*(1-Math.abs(i)/w)**2+5*(i/w)**10)
 r(x+i,y-h,1,h+2,'#211937');r(x+i,y-h,1,1,'#ffae72');r(x+i,y-h+1,1,2,i%3?'#524475':'#7e6191')
 }}
 for(const [x,y] of [[21,16],[288,27],[91,56],[209,62]]){
 r(x,y-11,1,16,'#261937')
 for(let i=0;i<7;i++){
 const w=6+i*2,b=y+i*12
 r(x-w,b,w*2,12,'#48203c')
 for(let j=-w+2;j<w;j+=4)r(x+j,b+3,2,5,'#ffac56')
 roof(x,b,w+6)
 }}
 for(let i=0;i<10;i++){
 const x=i*36,y=87+rand(9)
 r(x-18,y,36,22,'#2b1a38')
 for(let j=-16;j<17;j+=4){r(x+j,y+3,3,11,j%8?'#ff9750':'#ffc776');r(x+j,y+8,3,1,'#793037')}
 roof(x,y,21)
 }
 for(const x of [32,288]){
 r(x-32,68,64,40,'#581f35')
 for(let i=-30;i<=30;i+=6){r(x+i,74,5,24,'#ffad58');r(x+i,82,5,2,'#972e34');r(x+i,94,5,2,'#972e34')}
 r(x-8,75,16,32,'#26172e');roof(x,68,39)
 for(const a of [x-24,x+24]){
 r(a,69,1,23,'#ffbf57');r(a-3,73,7,10,'#ef3935');r(a-2,74,5,8,'#ff923a');r(a,74,1,8,'#ffe679')
 }}
 for(let y=106;y<180;y+=9)for(let x=-(y%2)*19;x<320;x+=38){
 r(x,y,38,9,'#362747');r(x,y,37,8,['#624365','#684567','#574063'][rand(3)]);r(x,y,37,1,'#90607a')}
 for(let i=0;i<300;i++)r(rand(320),107+rand(72),rand(5)+1,1,'#fda17c55')
 tex.refresh()
 }
 this.add.image(640,360,'street').setScale(4)
 for(let i=0;i<32;i++){
 const p=this.add.rectangle(Phaser.Math.Between(0,1280),Math.random()*690,6,4,0xffda96)
 this.tweens.add({targets:p,y:'-=130',x:'+=60',alpha:0,duration:3000+Math.random()*5000,repeat:-1})}
 }
 wings(x:number,y:number,id:number,s=1){
 const pair=this.add.container(x,y)
 const [dark,mid,light]=[[0x6933cd,0xc07aff,0xffeaff],[0xc05317,0xffb529,0xfff7b4],[0x047a99,0x2defde,0xdfffff]][id]
 for(const d of [-1,1])for(let k=0;k<4;k++)for(let i=0;i<14-k*2;i++){
 const h=Math.floor(i*i/16)
 for(const [j,col] of [dark,mid,light].entries())pair.add(this.add.rectangle(d*(i+2)*5,(k*3-h+j-2)*5,5,10,col))}
 return pair.setScale(s)
 }
 person(x:number,y:number,color:string){
 const a=this.add.container(x,y)
 const pal:Record<string,number>={h:0x21152e,f:0xffcd99,c:parseInt(color.slice(1),16),g:0xffc65d,w:0xfff2dd}
 ;['   hhh   ','   ggg   ','  hhhhh  ',' hhhhhhh ',' hhfffhh ',' hfhfhfh ',' hfffffh ',' hhfwfhh ',' ccwcwcc ','cccgwgccc','fcgggggcf',' cccwccc ',' ccwwwcc ','hhh   hhh'].forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])a.add(this.add.rectangle((i-4)*5,j*5-68,5,5,pal[v]))}))
 return a
 }
}
