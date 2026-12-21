import { Base, read } from "../ui";
import { town } from "../map";
export default class Start extends Base {
  constructor() {
    super("Start");
  }
  create() {
    town(this);
    this.cameras.main.setScroll(160, 680);
    this.add
      .rectangle(800, 947, 514, 144, 0x16574f)
      .setStrokeStyle(6, 0xffdb64);
    this.label(800, 944, "羽翼长安", 86, "#ffdf56").setFontStyle("bold");
    this.button(800, 1120, "新游戏", () => this.scene.start("Choose"));
    this.button(
      800,
      1220,
      "继续游戏",
      () => this.scene.start("City"),
      !!read(),
    );
  }
}
