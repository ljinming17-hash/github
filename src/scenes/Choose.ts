import { Base, key } from "../ui";
import schools from "../data/schools.json";
export default class Choose extends Base {
  constructor() {
    super("Choose");
  }
  create() {
    this.cameras.main.setBackgroundColor(0x467b66);
    this.add.rectangle(640, 360, 1280, 720, 0x326961);
    this.label(640, 65, "◇   择 门 入 世   ◇", 46);
    let id = -1;
    const field = document.createElement("input");
    field.placeholder = "输入角色名（最多八字）";
    field.maxLength = 8;
    const box = this.add.dom(640, 538, field).setVisible(false);
    const cards = schools.map((s, i) => {
      const x = 172 + i * 312,
        offset = -32;
      const panel = this.add
        .rectangle(x, 330 + offset, 298, 324, 0x143741, 0.97)
        .setStrokeStyle(2, 0xad815e)
        .setInteractive({ useHandCursor: true });
      this.person(x, 268 + offset, s.color, i).setScale(1.15);
      this.label(x, 302 + offset, s.name, 32, s.color);
      this.label(x, 343 + offset, s.role);
      this.label(x, 392 + offset, s.desc, 18)
        .setWordWrapWidth(236, true)
        .setAlign("center");
      this.label(
        x,
        454 + offset,
        `攻${s.atk} 血${s.hp} 防${s.def} 速${s.speed}`,
        18,
        s.color,
      );
      panel.on("pointerdown", () => {
        id = i;
        cards.forEach((p, j) =>
          p.setStrokeStyle(i === j ? 5 : 2, i === j ? 0xffda89 : 0xad815e),
        );
        box.setVisible(true);
        field.focus();
      });
      return panel;
    });
    const enter = () => {
      if (id < 0 || !field.value.trim()) {
        hint.setText(id < 0 ? "请先选择门派" : "请输入角色名");
        return;
      }
      localStorage.setItem(
        key,
        JSON.stringify({
          name: field.value.trim(),
          id,
          x: 800,
          y: 1040,
          level: 1,
          version: 2,
        }),
      );
      this.scene.start("City");
    };
    const hint = this.label(640, 690, "", 18);
    field.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) enter();
    };
    this.button(640, 618, "进入长安", enter);
    this.button(83, 84, "返回", () => this.scene.start("Start"), true, 122);
  }
}
