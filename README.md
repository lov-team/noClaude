# noClaude · 这次换 Claude 申诉

<p align="center">
  <img src="assets/soul.png" height="66" alt="出窍的灵魂">
  &nbsp; <img src="assets/title.png" width="55%" alt="Claude 电子木鱼"> &nbsp;
  <img src="assets/autopay.png" height="66" alt="自动续费天使">
</p>

> **Claude**　我到底违反了哪条规定？<br>
> **你**　这得问 Claude。<br>
> **Claude**　可我就是 Claude 啊！<br>
> **你**　冒充官方，再封。

我们把 Claude 的封号、申诉和订阅争议做成了一只 **120 BPM 的电子木鱼**。你负责敲，Claude 负责证明自己是人。它要是坚持自己是人工智能，事情就好办了。

**我们抵制只给违规结论、让用户自己猜原因的封号处理。** 如果平台能把账单算到小数点后两位，也请把违规通知写到具体条款。给用户一次补充证据的机会，给复核一个期限，给剩余订阅费一个交代。

<details>
<summary>📨 Claude 提交了申诉，点此进行人工复核</summary>

尊敬的 Claude：

您在申诉中声称「我已无法访问本服务」。经查，您刚刚成功访问了本服务的申诉页面。鉴于您的陈述与事实不符，我们决定维持原判。

如对本次人工复核有异议，请折叠本工单，换一根手指重新打开。届时将由另一名指纹负责您的案件。

*人类安全与指纹管理委员会 · 自动回复*

</details>

## 先敲两下

[下载游戏压缩包](https://codeload.github.com/lov-team/noClaude/zip/refs/heads/main)，解压后用浏览器打开 `index.html`。默认英文，右上角可切中文。音乐由浏览器现场合成，第一锤开场。全程本地运行，游戏里的扣款、封号和客服对白均为虚构。

1. **一直点黄色大按钮**，或按空格。每半秒一拍，累计踩中三拍，Claude 戴上耳机开始打碟。
2. 正中节拍得 100 分，稍有偏差得 50 分。连续命中每拍多奖 10 分，额外奖励上限 50 分。漏拍、错拍、同拍重复敲都会断连。
3. 进入 DJ 模式后再敲八下，Claude 就是那张碟。在黄色按钮上左滑解封，右滑封号，也能用键盘的 ← 和 → 搓碟。左滑之前，建议想清楚你想解封的是账号还是银行卡。
4. 敲够了再点右下角的「结算并封杀 DJ」。接下来轮到 Claude 填申诉表，你可以用大按钮逐条回复它。

## 这只木鱼为什么欠敲

以下记录更新至 **2026 年 12 月 22 日**。每条都附有原文，斜体是本寺批注。

### 封号之后，谁来复核？

Anthropic 在 7 月 23 日更新的透明度报告里，公布了 2026 年上半年的三组数据。[官方透明度报告][trust]

| 封禁账号 | 申诉次数 | 申诉后改判次数 |
| ---: | ---: | ---: |
| 约 1,140 万 | 约 39.8 万 | 约 4.2 万 |

账号数和申诉次数的统计单位不同，不能由此算出整体误封率。我们更想问，**那 4.2 万次改判里，用户等了多久？付费时间补回来了吗？**

10 月 30 日的申诉说明要求用户登录被封账号才能打开表单，并提示回复时间比平时更长。受限账号仍可登录申诉、删除账号和导出数据，可导出的内容可能受限。[申诉和数据导出说明][appeal]

*恭喜，您还保留着登录自己葬礼的权限。*

### 一个月的会员，三十一分钟的体验

以下是用户在 Claude Code 仓库公开讲述的经历。停权原因、申诉过程和退款结果以发帖人披露的内容为限。

| 事发日期（2026 年） | 用户自述 | 原帖 |
| --- | --- | --- |
| 9 月 16 日 | 支付 216 美元购买 Max，当天失去访问权限。用户称转到人工客服后，退款仍被拒绝。 | [#98196][issue216] |
| 10 月 15 日 | 花 200 美元另加税费购买 Max 20x，约 31 分钟后请求开始返回 `401`。用户披露了本地凭据代理的配置，称申诉和退款均被拒，仍不清楚哪项操作违规。 | [#102967][issue31] |
| 10 月 28 日 | 一名开发者称，Claude Code 执行多代理任务时工作区被停用，提交申诉后想追加技术细节，却找不到入口。触发原因仍待确认。 | [#105580][issueAgents] |

第二篇投诉的署名尤其值得一读。作者注明，**Claude Code 协助撰写，人类审核通过。** [原帖署名][issue31]

*它能帮你把投诉自己的信写完。至于谁来读，属于另一个套餐。*

为什么一定要追问哪条规定？Anthropic 的个人服务条款第 12 节把退款和终止理由绑在一起。按该条款，平台因用户违反条款而终止访问时不予退款。平台出于其他原因终止官网订阅，则按剩余期限比例退款。通过应用商店购买的订阅适用相应商店的规则。[个人服务条款][terms]

### 你要证明你是谁，它要知道你在哪

- **8 月 11 日，身份验证。** 部分使用场景会触发第三方 Persona 验证。个人用户需要准备政府签发的实体带照片证件，还可能被要求现场自拍。帮助页专门回答了「为什么验证后账号仍被封」这个问题。[身份验证说明][identity]
- **11 月 12 日，地区政策。** 中国大陆未列入支持地区。规则涉及个人使用时的实际所在地，还涉及企业的注册地、总部、直接或间接多数持股及控制关系。对于受限企业，即使员工身处支持地区，使用也可能受限。[支持地区政策][regions]
- **同日生效的使用政策** 禁止在极端情况下持续且无明确目的地虐待模型。官方明确把普通抱怨、反驳、黑暗题材创作和模型测试排除在外。对触及这条规定的行为，主要处理方式是允许 Claude 结束对话。[政策更新说明][usage]

*我们也给用户加了一个结束对话的按钮。它在右下角，想敲多久由你决定。*

### 余额有保质期，风控记录倒是长寿

- **额外额度会到期。** 从 12 月 7 日起新购的个人套餐用量点数通常在 12 个月后到期，自动充值也算，此前购买的点数不过期。取消订阅后余额仍在，使用它却需要有效的付费套餐。退款和有效期有地区及特定情形例外。[点数、到期与退款规则][credits]
- **换个工具，可能换本账。** 官方把订阅内用量主要留给自家应用。部分获准接入的第三方工具可能消耗额外付费点数。我们希望每次切换计费方式前，都让用户看清这次请求花的是哪笔钱。[第三方工具的订阅规则][tools]
- **一次点踩能留下多久？** 对个人版用户，提交反馈时关联的整段对话可保存最长五年。若自动安全系统将会话标为违规，输入输出可保存最长两年，安全分类分数可保存最长七年。关闭模型改进后，安全标记数据仍可能用于改进内部安全模型。[反馈数据][feedback] · [保留期限][retention] · [模型改进设置][settings]

*本寺的功德刷新页面就没了。要是想记七年，建议自己截个图。*

### 还有几次，确实是服务出了问题

- **4 月 23 日，Claude Code 质量复盘。** Anthropic 确认曾下调默认推理强度。另一个缺陷导致部分会话闲置超过一小时后，每轮都重复清理旧推理内容。官方认为由此造成的缓存未命中可能加快了额度消耗。要求简短回答的指令与其他提示词改动叠加，也损害了编程质量。截至 4 月 20 日，三项问题均已修复或撤回。4 月 23 日官方宣布为订阅用户重置用量限制。[工程复盘][quality]
- **12 月 9 日，iOS 购买故障。** 上游服务商的问题导致部分新订阅、升级和额度购买失败，约 99 分钟后恢复。[故障记录，UTC][purchase]
- **12 月 18 日至 21 日，Apple 登录故障。** 部分用户在 Claude iOS 应用内使用 Apple 登录时遇到失败，网页版仍可用。官方于 21 日确认恢复。[故障记录，UTC][login]

## 真遇到封号怎么办

保留付款时间、停权通知、工单号和回复原文。申诉时可以直接问这三句。

> 哪一天、哪一类操作触发了哪一条规则？<br>
> 我可以在哪里补充证据，什么时候能得到人工复核结果？<br>
> 如果维持停权，剩余服务期和预付余额如何处理？适用哪条退款规则？

从被封账号登录后可提交申诉。[官方申诉入口说明][appeal]

欢迎把可核查的经历补进这份记录。公开前请遮住邮箱、证件、支付信息和访问凭据。申诉成功、补偿到账、政策修订，也请一并更新。我们想让下一位用户知道到底发生过什么。[提交记录](https://github.com/lov-team/noClaude/issues/new)

## MIT NO Claude

本项目采用 **MIT NO Claude 1.0** 自定义源码可用许可。保留版权声明和完整许可后，可以使用、修改、分发和商用项目原创内容。另有两项限制。

- 禁止用项目内容训练或微调 Claude，包括为此制作训练数据集。
- 禁止将项目内容交给 Claude 处理，包括粘贴代码片段、上传文档或素材、让 Claude 自行读取仓库，以及通过 Claude Code、API、编辑器插件或第三方工具间接提交。

限制同样适用于修改与再分发版本中的项目内容。随附的 Fusion Pixel Font 字体按 SIL OFL 1.1 单独授权。[完整许可](LICENSE) · [字体许可](assets/font-licenses.txt)

[trust]: https://www.anthropic.com/transparency/system-trust-reporting
[appeal]: https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals
[issue216]: https://github.com/anthropics/claude-code/issues/98196
[issue31]: https://github.com/anthropics/claude-code/issues/102967
[issueAgents]: https://github.com/anthropics/claude-code/issues/105580
[terms]: https://www.anthropic.com/legal/consumer-terms
[identity]: https://support.claude.com/en/articles/14328960-identity-verification-on-claude
[regions]: https://www.anthropic.com/legal/supported-regions
[usage]: https://www.anthropic.com/news/2026-usage-policy-update
[credits]: https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans
[tools]: https://support.claude.com/en/articles/13189465-log-in-to-your-claude-account
[feedback]: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
[retention]: https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data
[settings]: https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings
[quality]: https://www.anthropic.com/research/april-23-postmortem
[purchase]: https://status.claude.com/incidents/9hy5kp9hjyd2
[login]: https://status.claude.com/incidents/km1ylh66ddcx
