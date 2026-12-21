import {Base,key} from '../ui'
import schools from '../data/schools.json'
export default class Choose extends Base{
 constructor(){super('Choose')}
 create(){
 this.sky()
 this.add.rectangle(640,360,1280,720,0x100b25,.66)
 this.label(640,75,'◇   择 门 入 世   ◇',46)
 let id=-1
 const field=document.createElement('input')
 field.placeholder='输入角色名（最多八字）'
 field.maxLength=8
 const box=this.add.dom(640,531,field).setVisible(false)
 const cards=schools.map((s,i)=>{
 const x=190+i*300
 const panel=this.add.rectangle(x,303,275,324,0x241a39,.97).setStrokeStyle(2,0xad815e).setInteractive({useHandCursor:true})
 this.person(x,241,s.color).setScale(1.15)
 this.label(x,275,s.name,32,s.color)
 this.label(x,316,s.role)
 this.label(x,365,s.desc,18).setWordWrapWidth(236,true).setAlign('center')
 this.label(x,427,`攻${s.atk} 血${s.hp} 防${s.def} 速${s.speed}`,18,s.color)
 panel.on('pointerdown',()=>{
 id=i
 cards.forEach((p,j)=>p.setStrokeStyle(i===j?5:2,i===j?0xffda89:0xad815e))
 box.setVisible(true);field.focus()
 })
 return panel
 })
 const enter=()=>{
 if(id<0||!field.value.trim()){hint.setText(id<0?'请先选择门派':'请输入角色名');return}
 localStorage.setItem(key,JSON.stringify({name:field.value.trim(),id,x:640,y:580,level:1,wing:0}))
 this.scene.start('City')
 }
 const hint=this.label(640,690,'',18)
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)enter()}
 this.button(640,620,'进入长安',enter)
 this.button(148,70,'返回',()=>this.scene.start('Start'),true,122)
 }
}
