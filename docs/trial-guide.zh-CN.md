# Mellos Coding 试用说明

试用两周，看它能不能让 AI 写出更好改、更少返工的代码。作者是 Mellos，有问题直接找他。

## 它是什么

Mellos Coding 是给 AI 编程工具用的插件，里面有 9 个完整的 C++ 代码案例，每个案例讲一种设计做法，例如：

- 外部输入只在入口检查一次，之后都用可靠的类型。
- 要改多个对象时，先检查和准备好，再一起提交，中途失败不会留下改了一半的数据。
- 一个文件只放一件事，新需求尽量加新文件，不往旧文件里堆。

每次开新会话，插件会让 AI 在写代码前读完这些案例。你照常提需求就行，不用学新命令。

**适合：** 经常用 AI 写或改代码的人。不用 AI 写代码的话，装了没有作用，但案例可以当设计资料看。

## 安装

需要先装好 Node.js 20.12 或更新版本，以及 Git。下面的命令固定在试用版 `trial-1`，试用期间内容不会变。

**Claude Code**

```sh
claude plugin marketplace add "GuangminJu/mellos-coding#trial-1"
claude plugin install mellos-coding@mellos-coding
```

**Codex**

```sh
codex plugin marketplace add GuangminJu/mellos-coding --ref trial-1
codex plugin add mellos-coding@mellos-coding
```

Codex 可能会问是否信任插件的启动脚本，看过内容再同意；不同意的话，案例不会自动加载。

Antigravity 版每次启动都会自动更新到最新版，没法固定版本，所以这次试用先不用它。

**确认装好了：** 开一个新会话，问 AI：“Mellos Coding 有哪些案例？”它应该能列出 9 个。

## 怎么试

选平时本来就要做的任务，不用专门编题目。

1. 找几对大小和难度差不多的任务。每对先定好是哪两个，再抛硬币决定哪个开着插件做，另一个关掉做。先做开的还是先做关的，也轮流来。
2. 两边用同一个模型，需求写得一样细。
3. 每次开关插件后都要开新会话，因为旧会话里还留着之前的内容。开工前先问一句“Mellos Coding 有哪些案例？”：开着时应该能列出 9 个，关掉时应该不知道。
4. 每做完一个任务，花一分钟记一行。只记成对的任务，平时顺手做的小改动不用记。

Claude Code 的开关命令：

```sh
claude plugin disable mellos-coding@mellos-coding
claude plugin enable mellos-coding@mellos-coding
```

Codex 的开关在 `~/.codex/config.toml` 里，把 `[plugins."mellos-coding@mellos-coding"]` 下面的 `enabled` 改成 `false` 或 `true`。

### 记录表

| 第几对 | 任务 | 语言 | 工具和模型 | 插件 | 改动行数 | 用时 | 返工几次 | 评审意见几条 | 合并日期 | 合并后发现的问题 | 哪里好、哪里别扭 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 例 1 | 导出订单 | C# | Claude Code，Opus | 开 | 180 | 50 分钟 | 1 | 2 | 1 月 6 日 | 0 | 错误处理清楚，但多拆了几个很小的类，有点绕 |
| 例 1 | 导出客户 | C# | Claude Code，Opus | 关 | 160 | 45 分钟 | 2 | 3 | 1 月 7 日 | 1 | 写得快，但漏了空文件的情况 |

- **用时：** 从发出需求到可以提交评审，包括等 AI 的时间。
- **返工：** 你要求 AI 重做或改正代码的次数。
- **合并后发现的问题：** 刚合并时往往是 0，不代表没问题。试用结束一个月后请再补一次。

评审的人最好不知道这次有没有开插件。

没用上、嫌慢、结果更差，都请照实记，这些和好的结果一样有用。

## 需要知道的限制

- **效果还没有定论。** 之前只比较过让 AI 读多少案例效果最好（结论是全部读完），没有比较过装和不装的差别，这正是这次试用要回答的。
- **小改动也有开销。** AI 写代码前要读约 80 KB 案例，会多花一些时间和额度。只改一两行时可以先关掉，这种任务不要记进对比表。
- **案例全是 C++。** 用其他语言时，AI 应该学做法，不照搬写法。
- **项目自己的规范优先。** 案例里有些主张很强，例如尽量不用回调，可能和 UE、React 等框架的习惯冲突。可以在项目的 `CLAUDE.md` 或 `AGENTS.md` 里加一句：

  > Mellos Coding 的案例与本项目规范或框架惯例冲突时，以本项目为准。

- **AI 仍然会写错。** 测试和代码评审照常做。

Claude Code 和 Codex 版的启动脚本只读取本机的案例，把它们合成几个文件放在插件目录里，不联网，也不读你的项目。AI 工具本身怎么处理你的代码，仍以公司的规定为准。

## 反馈

两周后把记录表发给 Mellos。平时遇到下面的情况，可以马上说：

- AI 因为案例写出了不合适的代码。最好附上需求和那段代码，先去掉敏感内容。
- 某个案例讲错了，或者和你们的语言、框架合不来。
- 有一类常见问题，现在的案例都没讲到。

## 卸载

Claude Code：

```sh
claude plugin uninstall mellos-coding@mellos-coding
claude plugin marketplace remove mellos-coding
```

Codex：

```sh
codex plugin remove mellos-coding@mellos-coding
codex plugin marketplace remove mellos-coding
```

## 可选：Mellos Mapping

Mellos Mapping 也是 Mellos 做的。AI 干活时，它会在旁边画一张模块依赖图，显示哪些还在计划、哪些正在做、哪些已经验证。

做多模块、要几个小时以上的任务时可以试试，小任务用不上。它不参加上面的对比；想用的话，记录表里两边的任务要么都开，要么都不开。

```sh
claude plugin marketplace add "GuangminJu/mellos-mapping#1624956581c76e33c68d9802d5d91f195da1990d"
claude plugin install mellos-mapping@mellos-mapping
```

- 第一次使用时，它会问什么时候画图，建议选 `complex`，也就是只在复杂任务里画。
- 它在终端里的 Claude Code 中可用，在 Claude 桌面应用里不工作。Windows 上请用 Windows Terminal，macOS 和 Linux 上要在 tmux 里运行 Claude Code。
- 在 Windows 上，它可能会把自己的命令目录加进你的用户 PATH。
- 图上的“完成”是 AI 自己填的，重要的结果还是要看测试。

不想用了就按顺序运行下面的命令。第一条清掉它加的命令和 PATH 设置，只有 Windows 需要，而且要在卸载前运行：

```sh
node "$HOME/.claude/plugins/cache/mellos-mapping/mellos-mapping/0.28.1/scripts/install-mmap-command.mjs" --uninstall
claude plugin uninstall mellos-mapping@mellos-mapping
claude plugin marketplace remove mellos-mapping
```
