import Phaser from 'phaser'
import {Base,key,read} from '../ui'
import schools from '../data/schools.json'
import npcs from '../data/npcs.json'
export default class City extends Base{
 constructor(){super('City')}

 update(_:number,dt:number){this.move(dt)}
 move:(dt:number)=>void=()=>{}
 create(){
 this.sky()
 const p=read()!,s=schools[p.id],save=()=>localStorage.setItem(key,JSON.stringify(p))
 const hero=this.add.container(p.x,p.y)
 let wings=this.wings(0,-43,p.wing)
 const body=this.person(0,0,s.color)
 hero.add([wings,body,this.label(0,-135,p.name,23)])
 const swap=()=>{p.wing=(p.wing+1)%3;wings.destroy();wings=this.wings(0,-43,p.wing);hero.addAt(wings,0);save()}
 const kb=this.input.keyboard!
 const keys=kb.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,E,TAB') as Record<string,Phaser.Input.Keyboard.Key>
 this.add.rectangle(640,44,1280,88,0x17132d,.94)
 this.label(120,44,s.name+'  Lv.'+p.level)
 ;[['气血',s.hp,0xe45965],['法力',100,0x54a6ef],['经验',0,0xffc557]].forEach(([title,v,col],i)=>{
 const x=343+i*210
 this.label(x,26,title+'  '+v+'/'+(v||100),18)
 this.add.rectangle(x,56,180,14,0x483b57)
 if(v)this.add.rectangle(x,56,180,14,Number(col))
 })
 this.label(934,44,'金币  120',23,'#ffd16b')
 this.button(1147,44,'换羽 · Tab',swap,true,204)
 this.add.rectangle(640,696,1280,48,0x18132e,.9)
 this.label(640,696,'长安 · 朱雀街      ｜      方向键 / WASD 或点击移动      ｜      靠近按 E 或点击人物交谈',20)
 const bubble=this.label(640,300,'',20).setBackgroundColor('#281937').setPadding(16,12).setVisible(false).setDepth(999)
 let target: {x:number,y:number}|null=null
 const talk=(n:typeof npcs[number])=>{
 target=null
 bubble.setText(n.name+'  ·  '+n.line).setPosition(Phaser.Math.Clamp(n.x,270,1010),n.y-152).setVisible(true)
 }
 npcs.forEach((n,i)=>{
 this.person(n.x,n.y,['#ff9771','#799afa','#ffd46b','#99e8ad','#b6a0ff'][i]).setDepth(n.y)
 this.label(n.x,n.y-94,n.name,20,'#ffda82').setDepth(n.y)
 this.add.zone(n.x,n.y-55,105,120).setInteractive({useHandCursor:true}).on('pointerdown',()=>talk(n))
 })
 this.input.on('pointerdown',(ptr:Phaser.Input.Pointer,hits:unknown[])=>{
 if(!hits.length&&ptr.y>90){bubble.setVisible(false);target={x:ptr.x,y:ptr.y}}
 })
 this.move=dt=>{
 if(Phaser.Input.Keyboard.JustDown(keys.TAB))swap()
 if(Phaser.Input.Keyboard.JustDown(keys.E)){
 const n=npcs.find(n=>Math.hypot(n.x-p.x,n.y-p.y)<135)
 if(bubble.visible)bubble.setVisible(false);else if(n)talk(n)
 }
 const down=(a:string,b:string)=>Number(keys[a].isDown||keys[b].isDown)
 let dx=down('RIGHT','D')-down('LEFT','A'),dy=down('DOWN','S')-down('UP','W')
 if(dx||dy)target=null
 if(target){dx=target.x-p.x;dy=target.y-p.y}
 const len=Math.hypot(dx,dy),step=Math.min(len&&target?len:Infinity,Math.min(dt,60)*.25)
 if(len){
 bubble.setVisible(false)
 const x=Phaser.Math.Clamp(p.x+dx/len*step,80,1200),y=Phaser.Math.Clamp(p.y+dy/len*step,442,655)
 if(step>=len&&target||x===p.x&&y===p.y)target=null
 p.x=x;p.y=y;save()
 }
 hero.setPosition(p.x,p.y).setDepth(p.y+1)
 wings.scaleY=1+.09*Math.sin(this.time.now/210)
 body.y=len?Math.sin(this.time.now/55)*3:0
 }
 }
}
