# buddy-reroll 🐉

让你的 Claude Code companion 变成你想要的 **legendary** 动物。

> 运行脚本 → 复制 userID → 写入配置文件 → 重启 Claude Code，完成。

---

## 可选物种

| Emoji | 名称 | | Emoji | 名称 |
|-------|------|-|-------|------|
| 🦆 | duck | | 👻 | ghost |
| 🪿 | goose | | 🦎 | axolotl |
| 🫧 | blob | | 🐾 | capybara |
| 🐱 | cat | | 🌵 | cactus |
| 🐉 | dragon | | 🤖 | robot |
| 🐙 | octopus | | 🐰 | rabbit |
| 🦉 | owl | | 🍄 | mushroom |
| 🐧 | penguin | | 🐾 | chonk |
| 🐢 | turtle | | 🐌 | snail |

---

## 使用步骤

### 1. 运行脚本

```bash
# 搜索 legendary dragon（默认）
node buddy-reroll.js

# 搜索指定物种
node buddy-reroll.js penguin
```

脚本会开始搜索，终端显示进度。通常**几秒内**就能找到结果：

```
🔍 正在搜索 LEGENDARY DRAGON 🐉...

🐉✨ 找到了！经过 3,241 次尝试（0.12s）

  userID  : 4a7f3c...（64位十六进制字符串）
  rarity  : legendary  ★★★★★
  species : dragon

  将以下内容写入 ~/.claude.json，然后重启 Claude Code：

  "userID": "4a7f3c..."
```

### 2. 打开配置文件

```bash
open ~/.claude.json
# 或用任意文本编辑器打开 ~/.claude.json
```

### 3. 替换 userID

找到文件中的 `"userID"` 字段，将其值替换为脚本输出的字符串：

```json
{
  "userID": "粘贴脚本输出的那串64位ID"
}
```

### 4. 重启 Claude Code

关闭并重新打开 Claude Code，companion 已经是你的 legendary 动物了 🎉

---

## FAQ

**Q：运行了很久还没找到？**  
A：概率问题，平均几千次尝试，通常几秒内完成。如果超过 30 秒仍未找到，`Ctrl+C` 重新运行即可。

**Q：想再换一个物种怎么办？**  
A：重新运行脚本指定新物种，再次替换 `~/.claude.json` 里的 `userID` 即可。

**Q：怎么查看所有可选物种？**  
```bash
node buddy-reroll.js --list
```

---

## 环境要求

- Node.js（任意现代版本）
- 无需安装任何依赖
