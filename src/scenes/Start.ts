import {Base,read} from '../ui'
export default class Start extends Base{
 constructor(){super('Start')}
 create(){
 this.sky()
 this.add.rectangle(640,360,1280,720,0x160e32,.18)
 this.wings(640,146,0,1.85)
 this.label(640,136,'◆',48,'#ffda88')
 this.label(640,249,'羽 翼 长 安',108,'#ffc16c')
 this.label(640,241,'羽 翼 长 安',108).setFontStyle('bold')
 this.button(640,441,'✦   新 游 戏   ✦',()=>this.scene.start('Choose'))
 this.button(640,531,'继 续 游 戏',()=>this.scene.start('City'),!!read())
 }
}
