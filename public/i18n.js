// English lives in the page. zh / ko / ja are native dictionaries; no other language ships.
const ZH = {
  'nav.stage': '舞台', 'nav.test': '测一张卡', 'nav.panel': '坐一个席位', 'nav.receipt': 'Monday Receipt', 'nav.contracts': '合约', 'nav.download': '桌面版', 'nav.docs': '文档', 'nav.menu': '菜单',
  close: '关闭', copy: '复制', copied: '已复制', 'copy.fail': '请手动选中复制', loading: '正在读取登记册…', 'loading.short': '稍等…',
  'foot.line': '陌生人在五秒里看到的东西。', skip: '跳到内容', noscript: '五秒演示需要 JavaScript。文档里有每一步的说明，不用脚本也能看。',
  cue: '向下滚动', 'hero.title': '陌生人在五秒内就下了判断。', 'hero.sub': '在发布之前，先看看他们判断出了什么。', 'hero.play': '让我看五秒', 'hero.test': '测我自己的卡',
  'recall.lead': '已经消失了。写下你记住的。', 'recall.what': '刚才那是什么？', 'recall.who': '是给谁的？', 'recall.stuck': '什么留在了你脑子里？', 'recall.send': '这就是我看到的',
  'verdict.you': '你看到的', 'verdict.truth': '它其实是', 'verdict.decider': '起决定作用的是：', 'verdict.examples': '它可能被误读成', 'verdict.label': '这些例子是我们团队写的，用来展示结果的样子。它们不是席位上的回答。', 'verdict.again': '换一张卡试试',
  'read.hit': '你抓住了：{list}。', 'read.miss': '五秒不够看清：{list}。', 'read.what': '它是什么', 'read.who': '它是给谁的', 'read.stuck': '起决定作用的元素',
  'beat.1.h': '一闪而过', 'beat.1.p': '在信息流里，你的卡只是两个模糊影子之间的一个模糊影子。还没人答应要看它。',
  'beat.2.h': '定格五秒', 'beat.2.p': '陌生人得到一次手机大小的清晰注视，没有说明文字，也没有任何提示它本该是什么。',
  'beat.3.h': '然后消失', 'beat.3.p': '屏幕熄灭，他们凭记忆打字。留在他们脑子里的，就是你发布出去的东西。',
  'lines.h': '你本意是给交易者的下单工具。他们可能会这样写。', 'lines.label': '这是对我们自己演示卡的示例回答，由团队撰写。真实结果是十五句这样的话，来自你圈子之外的人，而且永远不是一个分数。',
  'lines.q1': '“给孩子玩的接水果游戏。”', 'lines.q2': '“某种买菜配送应用。”', 'lines.q3': '“一家鸡尾酒吧要开业了。”', 'lines.q4': '“农场直送樱桃，可能是订阅制。”',
  'now.h': '此刻的房间', 'now.seating': '正在等陌生人的卡', 'now.queued': '排队中的卡', 'now.sealed': '已封存的卡', 'now.receipts': '已打开的 Monday Receipt',
  'door.test.h': '我有一张卡', 'door.test.p': '上传它，封存它到底是什么。陌生人陆续坐上十五个席位后，你就能读他们各自以为它是什么。', 'door.panel.h': '我是陌生人', 'door.panel.p': '给一张卡五秒和三行真话。十五个被接受的回答，能把你自己的卡送到队首。',
  'test.h': '把你的卡放到陌生人面前', 'test.p': '他们只看到图片。你在下面写的一切都会封存，直到十五个席位全部坐满。',
  'test.drop': '拖放、粘贴或选择一张图片', 'test.limits': 'PNG、JPEG 或 WebP。至少 300×150 像素，最大 3 MB。', 'test.choose': '选择图片', 'test.kind': '这是什么类型的卡？', 'cat.launch': '发布卡或横幅', 'cat.thumbnail': '视频缩略图', 'cat.listing': '产品列表图',
  'test.what': '它到底是什么？', 'test.who': '它是给谁的？', 'test.decider': '你觉得哪个元素起决定作用？', 'test.rights': '我有权展示这张图片。', 'test.shown': '陌生人可以在人工检查后看它五秒。', 'test.send': '封存并提交',
  'test.noimage': '先添加一张图片。', 'test.unreadable': '这张图片打不开。试试 PNG、JPEG 或 WebP。', 'test.preview': '封存预览。点击以陌生人的视角查看。',
  'mine.h': '你的卡', 'mine.empty': '你从这个浏览器提交的卡会出现在这里。', 'mine.key': '保存这个私人链接。它是你在其他浏览器找回这张卡的唯一途径。',
  'st.screening': '等待人工检查', 'st.queued': '排队第 {n} 位', 'st.seating': '已接受 {n} / 15 个席位', 'st.sealed': '已封存，十五个回答齐了', 'st.refused': '未被接受：{reason}',
  'mine.redeem': '用 15 分钟跳到队首', 'mine.front': '已在队首', 'mine.sealed': '封存的背景说明', 'mine.decider': '你猜的决定性元素', 'mine.salt': '盐值', 'mine.hash': '卡的哈希',
  'ans.for': '给谁：{who}。留下的印象：{stuck}。', 'ans.rubric': '回答可用性 {n} / 100', 'ans.accept': '接受', 'ans.replace': '替换', 'ans.accepted': '已接受', 'ans.why': '为什么替换？', 'ans.offcard': '与这张卡无关', 'ans.unsafe': '不安全或涉及隐私', 'ans.empty': '太单薄',
  'mk.h': '印制 Misread Card', 'mk.p': '选三个回答印上去。标出所有把你的卡认成别的东西的回答。', 'mk.pick': '印这个', 'mk.wrong': '认成了别的东西', 'mk.consent': '把这张卡模糊后，连同这三个回答一起发布。', 'mk.go': '发布 Misread Card', 'mk.save': '下载图片', 'mk.open': '打开 Misread Card', 'mk.knocks': '敲门的人里有 {a} / {b} 参与了',
  'panel.h': '做那个陌生人', 'panel.p': '你得到一张卡和五秒。然后写三行，写你以为自己看到了什么。', 'panel.ready': '席位是你的。你按下时，卡才开始。', 'panel.look': '开始这五秒', 'panel.next': '再坐一个席位', 'panel.six': '需要同意的六件事',
  'consent.adult': '我已年满 18 岁。', 'consent.stranger': '我不知道即将看到的卡是谁做的。如果我认出来，我会离开席位。', 'consent.once': '我只有一次注视。我不会截图、录屏或分享它。', 'consent.memory': '我在卡消失之后凭记忆、用自己的话打字。', 'consent.credit': '一个被接受的回答给一分钟额度。它不是钱，在这里也不能提现。', 'consent.privacy': '我的话会不带身份地展示给卡的主人，也可能印在 Misread Card 上。',
  'teach.q': '现在请你复述一遍。你什么时候打字回答？', 'teach.during': '卡还在屏幕上时', 'teach.memory': '它消失之后，凭记忆', 'teach.replay': '反复播放几次之后', 'panel.sit': '坐下', 'panel.agreed': '你已同意这六条规则。', 'panel.find': '给我找一张卡',
  'purse.h': '你的分钟', 'purse.p': '一个被接受的回答等于一分钟。十五分钟能把你自己的卡送到队首。', 'purse.left': '本周还可赚 {n} 分钟。',
  'gl.submitted': '等待主人决定', 'gl.accepted': '已接受，1 分钟', 'gl.rejected': '已替换', 'gl.lapsed': '已过期',
  'out.pass': '你的回答已提交。', 'out.thin': '你的回答已提交，但有点单薄。', 'out.note': '可用性评分 {n} / 100。主人有 48 小时决定。', 'out.note2': '评分 {n} / 100，低于所需的 70，所以很可能会被替换。',
  'receipt.h': '每个周一，这一周被封存', 'receipt.p': '当一周有卡封存时，它的 receipt 包含那一周每张封存卡的哈希、隐藏的背景说明和回答，以及上一张 receipt 的哈希。在第一张卡封存之前，这个登记册是空的，并会如实显示。', 'receipt.next': '下一张 receipt 将在以下时间后打开', 'receipt.sealing': '已有 {n} 张卡为这张 receipt 封存。', 'receipt.none': '还没有 receipt 打开。第一张会在第一张卡封存后的那个周一出现。',
  'rc.hash': 'Receipt 哈希', 'rc.prev': '上一张 receipt', 'rc.head': '账本链头', 'rc.card': '卡', 'rc.context': '背景说明', 'rc.answers': '回答',
  'verify.h': '自己检查分钟账本', 'verify.p': '你的浏览器会下载每一条记录并重新计算整条链。我们不会问服务器它是否正确。', 'verify.go': '重新计算这条链', 'verify.ok': '对得上。共 {n} 条，链尾是 {h}。', 'verify.empty': '账本还是空的，还没有什么可算的。', 'verify.bad': '链在第 {n} 条断了。不要相信这个账本。',
  'contracts.h': '两个合约，实时读取', 'contracts.p': 'GLANCARA 使用主网上已有的轨道。它没有部署任何新东西，这个网站只从它们那里读取。', 'role.SliceClaim': '持有支撑分钟的 ETH。通过 claim 和 redeem 记入分钟。没有提款函数。', 'role.AnswerEscrow': '只转发给 SliceClaim。不向用户付款，也不退款。',
  'rails.balance': '余额', 'rails.code': '合约代码', 'rails.ok': '在区块 {b} 读取。', 'rails.nobacking': '无法从合约读取每分钟的支撑量。', 'rails.fail': '现在读不到 4663 链，所以不显示任何数字。', 'rails.wrong': '端点回答的是另一条链，所以它的数字被丢弃了。', bytes: '{n} 字节',
  'minutes.h': '一分钟是什么', 'minutes.p1': '一分钟是一个被接受回答的额度。它写进这个网站的哈希链账本，可以把你自己的卡在队列里往前推。', 'minutes.p2': '在主网上，SliceClaim 可以记入运营者纳入已发布根中的分钟。这个网站不发布根，也不发送交易，所以账本里的分钟本身不在链上。', 'minutes.each': '一个被接受的回答', 'minutes.bundle': '跳到队首的打包量', 'minutes.cap': '一个席位参与者最多持有', 'minutes.chaincap': '主网每个钱包、每个 slice 的上限', 'minutes.root': '今天的主网根', 'minutes.noroot': '尚未发布', 'minutes.backed': '共享池支撑的分钟数',
  'reh.h': '演练一次 claim', 'reh.p': '用你的数字跑一遍 claim 规则，并检查测试网 46630 是否有回应。它不调用任何合约，不移动任何分钟，与主网无关。', 'reh.minutes': '要 claim 的分钟数', 'reh.go': '运行演练', 'reh.pass': '这次 claim 通过规则。', 'reh.fail': '这次 claim 会被拒绝。', 'reh.yes': '通过', 'reh.no': '不通过', 'reh.block': '测试网区块 {b}。没有发送任何交易。', 'reh.noblock': '测试网没有回应。没有发送任何交易。',
  'official.h': '不在这个页面上的，就不是我们的', 'official.p': '仿冒很容易做。官方 ticker 和合约地址出现在这里，不会更早出现在别处。我们永远不会通过消息发给你地址。', 'official.empty': '发布时揭晓', 'official.ticker': 'Ticker', 'official.ca': '合约地址',
  'docs.h': '它如何运作，完整版', 'misread.label': '回答来自席位。卡的主人标出了哪些猜错了。', 'misread.sit': '你也坐一个席位', 'misread.copy': '复制 knock 链接', 'misread.knocks': '敲门后参与进来的人。', 'misread.h': '{seats} 人里有 {wrong} 人以为它是别的东西',
  '404.h': '还没看清就消失了', '404.p': '这个地址上什么都没有。', '404.go': '回到舞台',
  'ask.open': '问 GLANCARA', 'ask.label': '你的问题', 'ask.send': '问', 'ask.wait': '正在查找…', 'ask.more': '看它在哪里说明',
  'ask.ex1': '这五秒里会发生什么？', 'ask.ex2': '为什么是十五个陌生人，而不是一个分数？', 'ask.ex3': '我能拿回什么，你们不承诺什么？', 'ask.ex4': '席位参与者的分钟在主网上怎么运作？', 'ask.ex5': 'Monday Receipt 是什么？', 'ask.ex6': '我能在发布前测一张发布卡吗？',
  'err.network': '联系不上服务器。检查连接后再试。', 'err.server': '我们这边出了问题。再试一次。',
  'err.generic': '这个请求没能完成。再试一次。', 'err.answer': '三行都要填。猜也可以。', 'err.consent': '需要先勾选同意框。', 'err.teachback': '不对。再看第四条：你打字时，卡已经消失了。', 'err.no-cards': '现在没有卡在等陌生人。', 'err.circle': '打开的卡离你太近了：你自己的、看过的，或来自你的网络。必须由陌生人来坐这些席位。', 'err.allocation': '本周的分钟已经用完了。席位在周一 00:00 UTC 重新开放。', 'err.cap': '你持有的分钟已达上限。先兑换一个打包量。', 'err.in-progress': '你已经看过一张卡了。先写下你记住的，再坐下一个席位。', 'err.gone': '你只有一次注视。', 'err.lapsed': '这个席位已过期。', 'err.too-early': '卡还在屏幕上。', 'err.duplicate': '这张一模一样的图片已经在队列或登记册里了。', 'err.too-many': '你已经有三张卡在进行中了。', 'err.slow-down': '请求太多了。等一分钟再试。', 'err.maintenance': '网站正在维护关闭中。', 'err.not-found': '这里没有这个。', 'err.image-type': '请使用 PNG、JPEG 或 WebP 图片。', 'err.image-size': '图片超过 3 MB。', 'err.image-small': '图片至少需要 300×150 像素。', 'err.image-large': '图片每边最多 6000 像素。',
  'wallet.connect': '连接钱包', 'wallet.title': '钱包', 'wallet.browser': '浏览器钱包', 'wallet.wrong': '网络不对', 'wallet.declined': '你在钱包里拒绝了。什么都没有连接。', 'wallet.failed': '钱包没有回应。打开它再试一次。', 'wallet.noswitch': '网络没有切换。', 'wallet.noadd': '网络没有添加。', 'wallet.nosign': '什么都没有签，所以什么都没有关联。', 'wallet.none': '这个浏览器里没有找到钱包。', 'wallet.none2': '试演示、测卡或坐席位都不需要钱包。钱包只是把你的分钟关联到一个地址。', 'wallet.why': '连接意味着把你的地址展示给我们。它不发送任何交易。', 'wallet.main': '你在主网 4663 上。', 'wallet.test': '你在测试网 46630 上。这个网络只用于演练。', 'wallet.other': '你的钱包在另一个网络上。切换到主网 4663 继续。', 'wallet.tomain': '切换到主网 4663', 'wallet.totest': '使用测试网 46630（REHEARSAL-TESTNET）', 'wallet.linked': '这个钱包已关联到你的分钟。', 'wallet.link': '关联到我的分钟', 'wallet.sig': '关联需要一次签名。它不发送交易，也不授予任何授权。',
  'docs.nav.look': '注视', 'docs.nav.context': '封存的背景说明', 'docs.nav.refused': '我们拒绝什么', 'docs.nav.circle': '谁算陌生人', 'docs.nav.rubric': '评分与审核', 'docs.nav.minutes': '分钟', 'docs.nav.receipt': 'Monday Receipt', 'docs.nav.misread': 'Misread Card', 'docs.nav.promises': '承诺', 'docs.nav.api': 'API',
  'docs.look.h': '注视', 'docs.look.p1': '席位参与者看一张卡 5 秒。服务器只交出一次图片，第二次请求会被拒绝。然后屏幕变暗，他们打三行：它是什么、给谁的、什么留了下来。', 'docs.look.p2': '如果他们在注视时切换标签页，注视就结束。回答必须在两分半钟内到达，否则席位归别人。',
  'docs.context.h': '封存的背景说明', 'docs.context.p': '提交卡时，你也写下它是什么、给谁的、你觉得哪个元素起决定作用。席位参与者永远收不到这些。我们在接收时固定它的哈希，形式为 sha256(salt + context)。卡封存时你会得到盐值，所以你能证明背景说明事后没有被改写。',
  'docs.refused.h': '我们拒绝什么', 'docs.refused.p': '每张卡在陌生人看到之前都由人检查。我们拒绝承诺收益的卡、成人内容、赌博推广、武器销售、医疗宣称、冒充，以及任何索要密钥或助记词的东西。',
  'docs.circle.h': '谁算陌生人', 'docs.circle.p': '你不能坐在自己的卡上。我们也拒绝给主人网络上的人、通过主人 knock 链接来的人、以及已经看过这张卡的人。网络以带密钥的哈希比较，我们不存储原始地址。这些检查挡住容易的情况。一个有第二台设备和连接的坚定的人，仍然可能绕过去。',
  'docs.rubric.h': '评分与审核', 'docs.rubric.p1': '评分衡量一个回答有多可用，从 0 到 100，它永远不给你的卡打分。三行具体内容最高 60 分，彼此不同的行 15 分，细节 15 分，合理的打字时间 10 分。结果在回答到达的那一刻锁定。', 'docs.rubric.p2': '你有两个按钮。接受从 70 分起可用。替换需要一个理由，并把席位开放给新的陌生人。如果你 48 小时什么都不做，70 分及以上的回答会被接受，其余被替换。',
  'docs.minutes.h': '分钟', 'docs.minutes.p': '一个被接受的回答赚一分钟。分钟存在一个只追加的账本里，每条记录都带着上一条的哈希。15 分钟把你自己的卡送到队首。一个席位参与者最多持有 60 分钟。每周的分钟数固定，所以用完时席位关闭，周一重新开放。',
  'docs.receipt.h': 'Monday Receipt', 'docs.receipt.p1': '每个周一 00:00 UTC，上一周关闭。如果有卡被封存，一张 receipt 会以这个哈希打开：', 'docs.receipt.p2': '每条记录包含 card、context 和 answers 的哈希，以及封存时间。',
  'docs.misread.h': 'Misread Card', 'docs.misread.p': '十五个回答全部被接受后，你可以印制 Misread Card：你的卡被模糊、你选的三个回答，以及十五人里有多少人被你标为认成了别的东西。模糊图片由你的浏览器生成，所以原图永远不会发布。它需要单独的同意。它的 knock 代码统计有多少人到达、多少人随后参与。',
  'docs.promises.h': '承诺', 'docs.promises.p': '我们承诺软件所做的事：十五个席位、封存的背景说明，卡片封存时还有一个公开哈希。回答来自坐上这些席位的陌生人；软件无法承诺他们来得多快。我们不承诺点击、销售、关注或价格。分钟是额度，没有付款，也没有退款。',
  'docs.api.h': 'API', 'docs.api.p': '这些只读端点是公开的，返回 JSON。',
  'docs.api.health': '网站模式，以及账本链是否完整。', 'docs.api.register': 'Receipt、队列计数和账本链头。', 'docs.api.ledger': '账本记录，每次 100 条。', 'docs.api.rails': '主网实时读取，以及单独的测试网检查。', 'docs.api.ask': '发送 {"question": "…"}，得到一到三句的回答。每分钟限 12 次。',
  'maint.h': '舞台暗下来了', 'maint.p': '我们正在维护网站。请稍后再来。',
  'dl.h': '桌面应用', 'dl.p': '离线运行五秒席位、在本地校验卡片文件，并在你的设备上验证 Monday Receipt 哈希链。',
  'dl.win.sub': 'Windows x64 · NSIS 安装包 ({size})', 'dl.win.note': '离线桌面工作台与本地校验器。可在 Windows 10 与 11 上直接安装。', 'dl.win.missing': '此服务器上尚未放置 Windows 安装包。', 'dl.win.cta': '下载安装程序',
  'dl.mac.sub': 'macOS 通用版 · Apple Silicon 与 Intel', 'dl.mac.note': '这里尚未构建 macOS 安装包。请在 macOS 设备上从源码构建。',
  'dl.linux.sub': 'Linux x64 · AppImage 与 deb', 'dl.linux.sub.ready': 'Linux x64 · deb 安装包 ({size})', 'dl.linux.note': '这里尚未构建 Linux 安装包。请在 Ubuntu 或 Debian 上从源码构建。',
  'dl.linux.ready': '离线桌面工作台与本地验证器。可在 Ubuntu 与 Debian 上安装。', 'dl.linux.cta': '下载 deb 安装包', 'dl.unavail': '尚未构建',
};
const KO = {
  'nav.stage': '무대', 'nav.test': '카드 테스트', 'nav.panel': '자리 앉기', 'nav.receipt': 'Monday Receipt', 'nav.contracts': '컨트랙트', 'nav.download': '데스크톱', 'nav.docs': '문서', 'nav.menu': '메뉴',
  close: '닫기', copy: '복사', copied: '복사됨', 'copy.fail': '직접 선택해 복사하세요', loading: '등록부를 읽는 중…', 'loading.short': '잠시만요…',
  'foot.line': '낯선 사람이 5초 안에 보는 것.', skip: '본문으로 건너뛰기', noscript: '5초 데모에는 JavaScript가 필요합니다. 문서에는 모든 단계가 스크립트 없이 설명되어 있습니다.',
  cue: '스크롤', 'hero.title': '낯선 사람은 5초 안에 결정합니다.', 'hero.sub': '공개하기 전에, 그들이 무엇을 결정했는지 보세요.', 'hero.play': '5초 보여주세요', 'hero.test': '내 카드 테스트하기',
  'recall.lead': '사라졌습니다. 기억나는 것을 적으세요.', 'recall.what': '그게 뭐였나요?', 'recall.who': '누구를 위한 것이었나요?', 'recall.stuck': '무엇이 머릿속에 남았나요?', 'recall.send': '제가 본 건 이겁니다',
  'verdict.you': '당신이 본 것', 'verdict.truth': '실제로는', 'verdict.decider': '결정한 것은:', 'verdict.examples': '이렇게 오해될 수 있습니다', 'verdict.label': '이 예시는 결과의 형태를 보여주려고 저희 팀이 쓴 것입니다. 패널 답변이 아닙니다.', 'verdict.again': '다른 카드로 해보기',
  'read.hit': '잡아낸 것: {list}.', 'read.miss': '5초로는 부족했던 것: {list}.', 'read.what': '그것이 무엇인지', 'read.who': '누구를 위한 것인지', 'read.stuck': '결정적인 요소',
  'beat.1.h': '그냥 지나갑니다', 'beat.1.p': '피드에서 당신의 카드는 다른 두 흐릿함 사이의 흐릿함일 뿐입니다. 아직 아무도 보겠다고 동의하지 않았습니다.',
  'beat.2.h': '5초간 멈춥니다', 'beat.2.p': '낯선 사람은 휴대폰 크기로 한 번 선명하게 봅니다. 설명도, 원래 무엇이어야 하는지에 대한 힌트도 없습니다.',
  'beat.3.h': '그리고 사라집니다', 'beat.3.p': '화면이 꺼지고 그들은 기억으로 입력합니다. 머릿속에 남은 것이 당신이 공개한 것입니다.',
  'lines.h': '당신은 트레이더용 주문 도구를 뜻했습니다. 그들은 이렇게 쓸 수 있습니다.', 'lines.label': '저희 데모 카드에 대한 예시 답변으로, 팀이 썼습니다. 실제 결과는 당신 주변 밖의 사람들이 쓴 이런 문장 열다섯 개이며, 점수는 결코 아닙니다.',
  'lines.q1': '“아이들용 과일 받기 게임.”', 'lines.q2': '“어떤 장보기 배달 앱.”', 'lines.q3': '“칵테일 바 오픈.”', 'lines.q4': '“농장에서 바로 오는 체리, 구독제인 듯.”',
  'now.h': '지금 이 방', 'now.seating': '낯선 사람을 기다리는 카드', 'now.queued': '대기 중인 카드', 'now.sealed': '봉인된 카드', 'now.receipts': '열린 Monday Receipt',
  'door.test.h': '카드가 있어요', 'door.test.p': '업로드하고 실제로 무엇인지 봉인하세요. 낯선 사람들이 열다섯 좌석에 앉을 때마다 그들이 무엇으로 봤는지 읽을 수 있습니다.', 'door.panel.h': '저는 낯선 사람이에요', 'door.panel.p': '카드에 5초와 솔직한 세 줄을 주세요. 받아들여진 답변 열다섯 개가 당신 카드를 맨 앞으로 보냅니다.',
  'test.h': '카드를 낯선 사람 앞에 놓으세요', 'test.p': '그들은 이미지만 봅니다. 아래에 쓰는 모든 것은 열다섯 자리가 다 찰 때까지 봉인됩니다.',
  'test.drop': '이미지를 끌어다 놓거나, 붙여넣거나, 고르세요', 'test.limits': 'PNG, JPEG 또는 WebP. 최소 300×150픽셀, 최대 3MB.', 'test.choose': '이미지 고르기', 'test.kind': '어떤 종류의 카드인가요?', 'cat.launch': '런칭 카드 또는 배너', 'cat.thumbnail': '동영상 썸네일', 'cat.listing': '상품 리스팅',
  'test.what': '실제로는 무엇인가요?', 'test.who': '누구를 위한 건가요?', 'test.decider': '어떤 요소가 결정한다고 생각하나요?', 'test.rights': '이 이미지를 보여줄 권리가 있습니다.', 'test.shown': '사람이 확인한 뒤 낯선 사람이 5초간 봐도 됩니다.', 'test.send': '봉인하고 제출',
  'test.noimage': '먼저 이미지를 추가하세요.', 'test.unreadable': '그 이미지는 열 수 없습니다. PNG, JPEG, WebP로 해보세요.', 'test.preview': '봉인 미리보기. 눌러서 낯선 사람처럼 보세요.',
  'mine.h': '당신의 카드', 'mine.empty': '이 브라우저에서 제출한 카드가 여기에 나타납니다.', 'mine.key': '이 개인 링크를 저장하세요. 다른 브라우저에서 카드로 돌아가는 유일한 길입니다.',
  'st.screening': '사람 확인 대기 중', 'st.queued': '대기열 {n}번', 'st.seating': '15자리 중 {n}자리 수락됨', 'st.sealed': '봉인됨, 답변 열다섯 개 도착', 'st.refused': '받아들여지지 않음: {reason}',
  'mine.redeem': '15분으로 맨 앞으로 가기', 'mine.front': '맨 앞', 'mine.sealed': '봉인된 맥락', 'mine.decider': '결정 요소에 대한 당신의 추측', 'mine.salt': '솔트', 'mine.hash': '카드 해시',
  'ans.for': '대상: {who}. 남은 것: {stuck}.', 'ans.rubric': '답변 쓸모 {n}/100', 'ans.accept': '수락', 'ans.replace': '교체', 'ans.accepted': '수락됨', 'ans.why': '왜 교체하나요?', 'ans.offcard': '이 카드와 무관함', 'ans.unsafe': '안전하지 않거나 개인적임', 'ans.empty': '너무 얕음',
  'mk.h': 'Misread Card 인쇄', 'mk.p': '인쇄할 답변 세 개를 고르세요. 카드를 다른 것으로 본 답변을 모두 표시하세요.', 'mk.pick': '이것 인쇄', 'mk.wrong': '다른 것으로 봄', 'mk.consent': '이 카드를 흐리게 해서 이 답변 세 개와 함께 공개합니다.', 'mk.go': 'Misread Card 공개', 'mk.save': '이미지 다운로드', 'mk.open': 'Misread Card 열기', 'mk.knocks': '노크한 사람 중 {a}/{b} 참여',
  'panel.h': '낯선 사람이 되세요', 'panel.p': '카드 한 장과 5초를 받습니다. 그다음 무엇을 봤다고 생각하는지 세 줄로 쓰세요.', 'panel.ready': '자리는 당신 것입니다. 누르면 카드가 시작됩니다.', 'panel.look': '5초 시작', 'panel.next': '다른 자리 앉기', 'panel.six': '동의해야 할 여섯 가지',
  'consent.adult': '만 18세 이상입니다.', 'consent.stranger': '곧 볼 카드를 누가 만들었는지 모릅니다. 알아보면 자리를 떠납니다.', 'consent.once': '한 번만 봅니다. 스크린샷, 녹화, 공유하지 않습니다.', 'consent.memory': '카드가 사라진 뒤 기억으로, 제 말로 입력합니다.', 'consent.credit': '수락된 답변 하나는 1분 크레딧을 줍니다. 돈이 아니며 여기서 현금화할 수 없습니다.', 'consent.privacy': '제 말은 신원 없이 카드 주인에게 보여지고, Misread Card에 인쇄될 수 있습니다.',
  'teach.q': '이제 거꾸로 설명해 보세요. 언제 답변을 입력하나요?', 'teach.during': '카드가 화면에 있을 때', 'teach.memory': '사라진 뒤, 기억으로', 'teach.replay': '몇 번 다시 본 뒤', 'panel.sit': '앉기', 'panel.agreed': '여섯 규칙에 동의했습니다.', 'panel.find': '카드 찾아주세요',
  'purse.h': '당신의 분', 'purse.p': '수락된 답변 하나가 1분입니다. 15분이 당신 카드를 대기열 맨 앞으로 보냅니다.', 'purse.left': '이번 주 {n}분 더 벌 수 있습니다.',
  'gl.submitted': '주인의 결정 대기 중', 'gl.accepted': '수락됨, 1분', 'gl.rejected': '교체됨', 'gl.lapsed': '만료됨',
  'out.pass': '답변이 들어갔습니다.', 'out.thin': '답변은 들어갔지만 얕습니다.', 'out.note': '쓸모 점수 {n}/100. 주인에게 48시간이 있습니다.', 'out.note2': '점수 {n}/100으로 필요한 70에 못 미쳐 교체될 가능성이 큽니다.',
  'receipt.h': '매주 월요일, 한 주가 봉인됩니다', 'receipt.p': '한 주에 카드가 봉인되면 그 receipt에는 그 주에 봉인된 모든 카드의 해시, 숨겨진 맥락, 답변, 그리고 이전 receipt의 해시가 들어갑니다. 첫 카드가 봉인되기 전까지 이 등록부는 비어 있으며 그렇게 표시됩니다.', 'receipt.next': '다음 receipt가 열리기까지', 'receipt.sealing': '이 receipt를 위해 이미 {n}장이 봉인됐습니다.', 'receipt.none': '아직 열린 receipt가 없습니다. 첫 번째는 첫 카드가 봉인된 뒤의 월요일에 나타납니다.',
  'rc.hash': 'Receipt 해시', 'rc.prev': '이전 receipt', 'rc.head': '원장 헤드', 'rc.card': '카드', 'rc.context': '맥락', 'rc.answers': '답변',
  'verify.h': '분 원장을 직접 확인하세요', 'verify.p': '브라우저가 모든 항목을 내려받아 전체 체인을 다시 계산합니다. 서버에게 맞는지 묻지 않습니다.', 'verify.go': '체인 다시 계산', 'verify.ok': '맞습니다. {n}개 항목, 끝은 {h}.', 'verify.empty': '원장이 비어 있어 아직 계산할 것이 없습니다.', 'verify.bad': '체인이 {n}번 항목에서 끊겼습니다. 이 원장을 믿지 마세요.',
  'contracts.h': '컨트랙트 두 개, 실시간으로 읽습니다', 'contracts.p': 'GLANCARA는 메인넷에 이미 있는 레일을 씁니다. 새로 배포한 것은 없고, 이 사이트는 읽기만 합니다.', 'role.SliceClaim': '분을 뒷받침하는 ETH를 보유합니다. claim과 redeem으로 분을 적립합니다. 출금 함수는 없습니다.', 'role.AnswerEscrow': 'SliceClaim으로 전달만 합니다. 사용자에게 지급하거나 환불하지 않습니다.',
  'rails.balance': '잔액', 'rails.code': '컨트랙트 코드', 'rails.ok': '블록 {b}에서 읽음.', 'rails.nobacking': '분당 뒷받침을 컨트랙트에서 읽을 수 없습니다.', 'rails.fail': '지금 4663 체인을 읽을 수 없어 숫자를 보여주지 않습니다.', 'rails.wrong': '엔드포인트가 다른 체인으로 답해 숫자를 버렸습니다.', bytes: '{n}바이트',
  'minutes.h': '1분이란 무엇인가', 'minutes.p1': '1분은 수락된 답변 하나의 크레딧입니다. 이 사이트의 해시 체인 원장에 기록되고 당신 카드를 대기열에서 앞으로 보낼 수 있습니다.', 'minutes.p2': '메인넷에서 SliceClaim은 운영자가 공개된 루트에 포함한 분을 적립할 수 있습니다. 이 사이트는 루트를 공개하거나 트랜잭션을 보내지 않으므로, 원장의 분 자체는 온체인이 아닙니다.', 'minutes.each': '수락된 답변 하나', 'minutes.bundle': '대기열을 건너뛰는 묶음', 'minutes.cap': '패널 한 명이 보유할 수 있는 최대', 'minutes.chaincap': '메인넷 지갑당, slice당 한도', 'minutes.root': '오늘의 메인넷 루트', 'minutes.noroot': '아직 공개 안 됨', 'minutes.backed': '공유 풀이 뒷받침하는 분',
  'reh.h': 'claim 리허설', 'reh.p': '당신 숫자로 claim 규칙을 돌리고 테스트넷 46630이 답하는지 확인합니다. 컨트랙트를 호출하지 않고, 분을 옮기지 않으며, 메인넷과는 무관합니다.', 'reh.minutes': 'claim할 분', 'reh.go': '리허설 실행', 'reh.pass': '이 claim은 규칙을 통과합니다.', 'reh.fail': '이 claim은 거절될 것입니다.', 'reh.yes': '통과', 'reh.no': '실패', 'reh.block': '테스트넷 블록 {b}. 트랜잭션은 보내지 않았습니다.', 'reh.noblock': '테스트넷이 답하지 않았습니다. 트랜잭션은 보내지 않았습니다.',
  'official.h': '이 페이지에 없으면 우리 것이 아닙니다', 'official.p': '복제품은 만들기 쉽습니다. 공식 ticker와 컨트랙트 주소는 여기에 나타나며, 그보다 먼저 다른 곳에 나타나지 않습니다. 메시지로 주소를 보내는 일은 결코 없습니다.', 'official.empty': '런칭 때 공개', 'official.ticker': 'Ticker', 'official.ca': '컨트랙트 주소',
  'docs.h': '작동 방식, 전부', 'misread.label': '답변은 패널에서 왔습니다. 카드 주인이 빗나간 것을 표시했습니다.', 'misread.sit': '당신도 자리 앉기', 'misread.copy': 'knock 링크 복사', 'misread.knocks': '노크한 뒤 참여한 사람들.', 'misread.h': '{seats}명 중 {wrong}명이 다른 것으로 봤습니다',
  '404.h': '보기 전에 사라졌습니다', '404.p': '이 주소에는 아무것도 없습니다.', '404.go': '무대로 돌아가기',
  'ask.open': 'GLANCARA에게 묻기', 'ask.label': '당신의 질문', 'ask.send': '묻기', 'ask.wait': '찾는 중…', 'ask.more': '설명 있는 곳 보기',
  'ask.ex1': '5초 동안 무슨 일이 일어나나요?', 'ask.ex2': '왜 점수가 아니라 낯선 사람 열다섯 명인가요?', 'ask.ex3': '무엇을 돌려받고, 무엇을 약속하지 않나요?', 'ask.ex4': '패널의 분은 메인넷에서 어떻게 작동하나요?', 'ask.ex5': 'Monday Receipt란 무엇인가요?', 'ask.ex6': '공개 전에 런칭 카드를 테스트할 수 있나요?',
  'err.network': '서버에 닿을 수 없습니다. 연결을 확인하고 다시 해보세요.', 'err.server': '저희 쪽에서 문제가 생겼습니다. 다시 해보세요.',
  'err.generic': '요청을 마칠 수 없었습니다. 다시 해보세요.', 'err.answer': '세 줄 모두 채우세요. 추측도 괜찮습니다.', 'err.consent': '동의 상자에 먼저 체크해야 합니다.', 'err.teachback': '아닙니다. 네 번째 상자를 다시 읽으세요. 입력할 때쯤 카드는 사라져 있습니다.', 'err.no-cards': '지금 낯선 사람을 기다리는 카드가 없습니다.', 'err.circle': '열린 카드가 당신과 너무 가깝습니다. 당신 것, 이미 본 것, 당신 네트워크에서 온 것입니다. 낯선 사람이 그 자리에 앉아야 합니다.', 'err.allocation': '이번 주 분이 모두 소진됐습니다. 자리는 월요일 00:00 UTC에 다시 열립니다.', 'err.cap': '보유 한도에 도달했습니다. 먼저 묶음을 사용하세요.', 'err.in-progress': '이미 카드를 봤습니다. 다른 자리에 앉기 전에 기억나는 것을 적으세요.', 'err.gone': '한 번만 볼 수 있습니다.', 'err.lapsed': '이 자리는 만료됐습니다.', 'err.too-early': '카드가 아직 화면에 있습니다.', 'err.duplicate': '똑같은 이미지가 이미 대기열이나 등록부에 있습니다.', 'err.too-many': '이미 진행 중인 카드가 세 장 있습니다.', 'err.slow-down': '요청이 너무 많습니다. 1분 기다렸다 다시 하세요.', 'err.maintenance': '사이트가 유지보수로 닫혀 있습니다.', 'err.not-found': '여기에 없습니다.', 'err.image-type': 'PNG, JPEG 또는 WebP 이미지를 쓰세요.', 'err.image-size': '이미지가 3MB를 넘습니다.', 'err.image-small': '이미지는 최소 300×150픽셀이어야 합니다.', 'err.image-large': '이미지는 각 변 최대 6000픽셀입니다.',
  'wallet.connect': '지갑 연결', 'wallet.title': '지갑', 'wallet.browser': '브라우저 지갑', 'wallet.wrong': '잘못된 네트워크', 'wallet.declined': '지갑에서 거절했습니다. 연결된 것은 없습니다.', 'wallet.failed': '지갑이 답하지 않았습니다. 열고 다시 해보세요.', 'wallet.noswitch': '네트워크가 바뀌지 않았습니다.', 'wallet.noadd': '네트워크가 추가되지 않았습니다.', 'wallet.nosign': '아무것도 서명하지 않아 연결된 것도 없습니다.', 'wallet.none': '이 브라우저에서 지갑을 찾지 못했습니다.', 'wallet.none2': '데모 체험, 카드 테스트, 자리 앉기에는 지갑이 필요 없습니다. 지갑은 분을 주소에 연결할 뿐입니다.', 'wallet.why': '연결하면 주소가 저희에게 보입니다. 트랜잭션은 보내지 않습니다.', 'wallet.main': '메인넷 4663에 있습니다.', 'wallet.test': '테스트넷 46630에 있습니다. 이 네트워크는 리허설 전용입니다.', 'wallet.other': '지갑이 다른 네트워크에 있습니다. 계속하려면 메인넷 4663으로 바꾸세요.', 'wallet.tomain': '메인넷 4663으로 전환', 'wallet.totest': '테스트넷 46630 사용 (REHEARSAL-TESTNET)', 'wallet.linked': '이 지갑은 당신의 분에 연결되어 있습니다.', 'wallet.link': '내 분에 연결', 'wallet.sig': '연결에는 서명이 필요합니다. 트랜잭션을 보내지 않고 승인도 부여하지 않습니다.',
  'docs.nav.look': '보기', 'docs.nav.context': '봉인된 맥락', 'docs.nav.refused': '거절하는 것', 'docs.nav.circle': '누가 낯선 사람인가', 'docs.nav.rubric': '채점과 검토', 'docs.nav.minutes': '분', 'docs.nav.receipt': 'Monday Receipt', 'docs.nav.misread': 'Misread Card', 'docs.nav.promises': '약속', 'docs.nav.api': 'API',
  'docs.look.h': '보기', 'docs.look.p1': '패널은 카드 한 장을 5초 봅니다. 서버는 이미지를 한 번만 건네고, 두 번째 요청은 거절됩니다. 그다음 화면이 어두워지고 세 줄을 입력합니다. 무엇이었는지, 누구를 위한 것인지, 무엇이 남았는지.', 'docs.look.p2': '보는 동안 탭을 바꾸면 보기가 끝납니다. 답변은 2분 30초 안에 도착해야 하며, 그렇지 않으면 자리는 다른 사람에게 갑니다.',
  'docs.context.h': '봉인된 맥락', 'docs.context.p': '카드를 제출할 때 그것이 무엇인지, 누구를 위한 것인지, 어떤 요소가 결정한다고 생각하는지도 씁니다. 패널에게는 그중 어느 것도 보내지 않습니다. 접수 시 해시를 sha256(salt + context) 형태로 고정합니다. 카드가 봉인될 때 솔트를 받으므로 맥락이 나중에 다시 쓰이지 않았음을 증명할 수 있습니다.',
  'docs.refused.h': '거절하는 것', 'docs.refused.p': '모든 카드는 낯선 사람이 보기 전에 사람이 확인합니다. 수익을 약속하는 카드, 성인 콘텐츠, 도박 홍보, 무기 판매, 의료 주장, 사칭, 키나 시드 문구를 요구하는 것은 돌려보냅니다.',
  'docs.circle.h': '누가 낯선 사람인가', 'docs.circle.p': '자기 카드에는 앉을 수 없습니다. 주인 네트워크의 사람, 주인의 knock 링크로 온 사람, 이미 카드를 본 사람에게도 자리를 거절합니다. 네트워크는 키 해시로 비교하며 원본 주소를 저장하지 않습니다. 이 검사는 쉬운 경우를 막습니다. 두 번째 기기와 연결을 가진 단호한 사람은 여전히 통과할 수 있습니다.',
  'docs.rubric.h': '채점과 검토', 'docs.rubric.p1': '채점은 답변이 얼마나 쓸모 있는지 0에서 100으로 매기며, 카드를 채점하지는 않습니다. 구체적인 세 줄 최대 60점, 서로 다른 줄 15점, 세부 묘사 15점, 그럴듯한 입력 시간 10점. 결과는 답변이 도착하는 순간 고정됩니다.', 'docs.rubric.p2': '버튼은 두 개입니다. 수락은 70점부터 됩니다. 교체에는 이유가 필요하고 자리를 새 낯선 사람에게 엽니다. 48시간 아무것도 하지 않으면 70점 이상 답변은 수락되고 나머지는 교체됩니다.',
  'docs.minutes.h': '분', 'docs.minutes.p': '수락된 답변 하나가 1분을 법니다. 분은 각 항목이 이전 항목 해시를 지닌 추가 전용 원장에 삽니다. 15분이 당신 카드를 대기열 맨 앞으로 보냅니다. 패널 한 명은 최대 60분까지 보유할 수 있습니다. 매주 분 수가 고정되어 있어 다 쓰면 자리가 닫히고 월요일에 다시 열립니다.',
  'docs.receipt.h': 'Monday Receipt', 'docs.receipt.p1': '매주 월요일 00:00 UTC에 지난주가 닫힙니다. 봉인된 카드가 있으면 receipt가 이 해시로 열립니다:', 'docs.receipt.p2': '각 항목에는 card, context, answers 해시와 봉인 시각이 들어 있습니다.',
  'docs.misread.h': 'Misread Card', 'docs.misread.p': '열다섯 답변이 모두 수락되면 Misread Card를 인쇄할 수 있습니다. 흐려진 카드, 고른 답변 세 개, 열다섯 중 다른 것으로 봤다고 표시한 수입니다. 흐린 이미지는 브라우저가 만들어 원본은 공개되지 않습니다. 별도 동의가 필요합니다. knock 코드는 몇 명이 도착했고 몇 명이 이후 참여했는지 셉니다.',
  'docs.promises.h': '약속', 'docs.promises.p': '소프트웨어가 하는 일을 약속합니다. 좌석 열다섯 개, 봉인된 맥락, 카드가 봉인될 때의 공개 해시. 답변은 그 좌석에 앉은 낯선 사람들에게서 옵니다. 소프트웨어는 그들이 얼마나 빨리 오는지 약속할 수 없습니다. 클릭, 판매, 관심, 가격은 약속하지 않습니다. 분은 크레딧이며 지급도 환불도 없습니다.',
  'docs.api.h': 'API', 'docs.api.p': '이 읽기 전용 엔드포인트는 공개되어 있고 JSON을 반환합니다.',
  'docs.api.health': '사이트 모드와 원장 체인이 온전한지 여부.', 'docs.api.register': 'Receipt, 대기열 수, 원장 헤드.', 'docs.api.ledger': '원장 항목, 한 번에 100개.', 'docs.api.rails': '메인넷 실시간 읽기와 별도 테스트넷 확인.', 'docs.api.ask': '{"question": "…"}를 보내면 한두 문장 답변을 받습니다. 분당 12회 제한.',
  'maint.h': '무대가 어두워졌습니다', 'maint.p': '사이트를 손보고 있습니다. 나중에 다시 와주세요.',
  'dl.h': '데스크톱 앱', 'dl.p': '5초 패널을 오프라인으로 실행하고, 카드 파일을 로컬에서 검증하며, 내 기기에서 Monday Receipt 체인을 확인하세요.',
  'dl.win.sub': 'Windows x64 · NSIS 설치 파일 ({size})', 'dl.win.note': '오프라인 데스크톱 작업대와 로컬 검증기. Windows 10 및 11에 바로 설치할 수 있습니다.', 'dl.win.missing': '이 서버에는 아직 Windows 설치 파일이 없습니다.', 'dl.win.cta': '설치 파일 다운로드',
  'dl.mac.sub': 'macOS 유니버설 · Apple Silicon 및 Intel', 'dl.mac.note': '여기서는 아직 macOS 바이너리가 빌드되지 않았습니다. macOS에서 소스로 직접 빌드해야 합니다.',
  'dl.linux.sub': 'Linux x64 · AppImage 및 deb', 'dl.linux.sub.ready': 'Linux x64 · deb 패키지 ({size})', 'dl.linux.note': '여기서는 아직 Linux 바이너리가 빌드되지 않았습니다. Ubuntu 또는 Debian에서 직접 빌드해야 합니다.',
  'dl.linux.ready': '오프라인 데스크탑 벤치와 로컬 검증 도구. Ubuntu와 Debian에 설치할 수 있습니다.', 'dl.linux.cta': 'deb 설치 파일 다운로드', 'dl.unavail': '아직 빌드되지 않음',
};
const JA = {
  'nav.stage': 'ステージ', 'nav.test': 'カードをテスト', 'nav.panel': '席に座る', 'nav.receipt': 'Monday Receipt', 'nav.contracts': 'コントラクト', 'nav.download': 'デスクトップ', 'nav.docs': 'ドキュメント', 'nav.menu': 'メニュー',
  close: '閉じる', copy: 'コピー', copied: 'コピーしました', 'copy.fail': '手動で選択してコピーしてください', loading: '登録簿を読んでいます…', 'loading.short': '少しお待ちください…',
  'foot.line': '見知らぬ人が5秒で見るもの。', skip: '本文へスキップ', noscript: '5秒デモにはJavaScriptが必要です。ドキュメントには各手順がスクリプトなしで説明されています。',
  cue: 'スクロール', 'hero.title': '見知らぬ人は5秒で決めます。', 'hero.sub': '公開する前に、彼らが何を決めたかを見てください。', 'hero.play': '5秒見せて', 'hero.test': '自分のカードをテスト',
  'recall.lead': 'もう消えました。覚えていることを書いてください。', 'recall.what': 'あれは何でしたか？', 'recall.who': '誰のためでしたか？', 'recall.stuck': '何が頭に残りましたか？', 'recall.send': '私が見たのはこれです',
  'verdict.you': 'あなたが見たもの', 'verdict.truth': '実際は', 'verdict.decider': '決め手は：', 'verdict.examples': 'こう誤読され得ます', 'verdict.label': 'これらの例は結果の形を示すために私たちのチームが書きました。パネルの回答ではありません。', 'verdict.again': '別のカードで試す',
  'read.hit': '捉えたもの：{list}。', 'read.miss': '5秒では足りなかったもの：{list}。', 'read.what': 'それが何か', 'read.who': '誰のためか', 'read.stuck': '決め手の要素',
  'beat.1.h': 'ただ通り過ぎます', 'beat.1.p': 'フィードでは、あなたのカードは他の2つのぼやけの間にあるぼやけです。まだ誰も見ると同意していません。',
  'beat.2.h': '5秒止まります', 'beat.2.p': '見知らぬ人はスマホサイズで一度だけ鮮明に見ます。説明も、本来何であるべきかのヒントもありません。',
  'beat.3.h': 'そして消えます', 'beat.3.p': '画面が消え、彼らは記憶で入力します。頭に残ったものが、あなたが公開したものです。',
  'lines.h': 'あなたはトレーダー向け注文ツールのつもりでした。彼らはこう書くかもしれません。', 'lines.label': '私たちのデモカードへの例示回答で、チームが書きました。実際の結果は、あなたの輪の外の人々によるこうした文が15個で、スコアでは決してありません。',
  'lines.q1': '「子供向けの果物キャッチゲーム。」', 'lines.q2': '「何かの食料品配達アプリ。」', 'lines.q3': '「カクテルバーのオープン。」', 'lines.q4': '「農場直送チェリー、たぶん定期便。」',
  'now.h': '今の部屋', 'now.seating': '見知らぬ人を待つカード', 'now.queued': '待機中のカード', 'now.sealed': '封印されたカード', 'now.receipts': '開いたMonday Receipt',
  'door.test.h': 'カードを持っています', 'door.test.p': 'アップロードして、実際に何かを封印してください。見知らぬ人が15の席に着くたびに、それぞれ何だと思ったかを読めます。', 'door.panel.h': '私は見知らぬ人です', 'door.panel.p': 'カードに5秒と正直な3行をください。受け入れられた回答15個で、あなたのカードが先頭へ進みます。',
  'test.h': 'カードを見知らぬ人の前に置いてください', 'test.p': '彼らは画像だけを見ます。下に書くすべては、15席すべてが埋まるまで封印されます。',
  'test.drop': '画像をドロップ、貼り付け、または選択', 'test.limits': 'PNG、JPEG、またはWebP。最小300×150ピクセル、最大3MB。', 'test.choose': '画像を選ぶ', 'test.kind': 'どんな種類のカードですか？', 'cat.launch': 'ローンチカードまたはバナー', 'cat.thumbnail': '動画サムネイル', 'cat.listing': '商品リスティング',
  'test.what': '実際は何ですか？', 'test.who': '誰のためですか？', 'test.decider': 'どの要素が決め手だと思いますか？', 'test.rights': 'この画像を表示する権利があります。', 'test.shown': '人が確認した後、見知らぬ人が5秒見てもよいです。', 'test.send': '封印して送信',
  'test.noimage': 'まず画像を追加してください。', 'test.unreadable': 'その画像は開けません。PNG、JPEG、WebPを試してください。', 'test.preview': '封印プレビュー。押して見知らぬ人のように見てください。',
  'mine.h': 'あなたのカード', 'mine.empty': 'このブラウザから送信したカードがここに表示されます。', 'mine.key': 'このプライベートリンクを保存してください。別のブラウザからカードに戻る唯一の道です。',
  'st.screening': '人の確認待ち', 'st.queued': '待機列{n}番', 'st.seating': '15席中{n}席が受け入れ済み', 'st.sealed': '封印済み、回答15個が揃いました', 'st.refused': '受け入れられませんでした：{reason}',
  'mine.redeem': '15分で先頭へ', 'mine.front': '先頭', 'mine.sealed': '封印された文脈', 'mine.decider': '決め手要素のあなたの推測', 'mine.salt': 'ソルト', 'mine.hash': 'カードのハッシュ',
  'ans.for': '対象：{who}。残ったもの：{stuck}。', 'ans.rubric': '回答の有用性 {n}/100', 'ans.accept': '受け入れる', 'ans.replace': '差し替える', 'ans.accepted': '受け入れ済み', 'ans.why': 'なぜ差し替えますか？', 'ans.offcard': 'このカードと無関係', 'ans.unsafe': '安全でない、または個人的', 'ans.empty': '薄すぎる',
  'mk.h': 'Misread Cardを印刷', 'mk.p': '印刷する回答を3つ選んでください。カードを別のものだと思った回答をすべて印してください。', 'mk.pick': 'これを印刷', 'mk.wrong': '別のものだと思った', 'mk.consent': 'このカードをぼかして、この3つの回答とともに公開します。', 'mk.go': 'Misread Cardを公開', 'mk.save': '画像をダウンロード', 'mk.open': 'Misread Cardを開く', 'mk.knocks': 'ノックした人のうち{a}/{b}が参加',
  'panel.h': '見知らぬ人になってください', 'panel.p': 'カード1枚と5秒を受け取ります。その後、見たと思うことを3行で書いてください。', 'panel.ready': '席はあなたのものです。押すとカードが始まります。', 'panel.look': '5秒を開始', 'panel.next': '別の席に座る', 'panel.six': '同意すべき6つのこと',
  'consent.adult': '18歳以上です。', 'consent.stranger': 'これから見るカードを誰が作ったか知りません。気づいたら席を離れます。', 'consent.once': '見るのは一度だけです。スクリーンショット、録画、共有はしません。', 'consent.memory': 'カードが消えた後、記憶で自分の言葉で入力します。', 'consent.credit': '受け入れられた回答1つで1分のクレジットが得られます。お金ではなく、ここでは現金化できません。', 'consent.privacy': '私の言葉は身元なしでカードの所有者に示され、Misread Cardに印刷されることがあります。',
  'teach.q': 'では逆に説明してください。いつ回答を入力しますか？', 'teach.during': 'カードが画面にある間', 'teach.memory': '消えた後、記憶で', 'teach.replay': '何度か再生した後', 'panel.sit': '座る', 'panel.agreed': '6つのルールに同意しました。', 'panel.find': 'カードを探して',
  'purse.h': 'あなたの分', 'purse.p': '受け入れられた回答1つが1分です。15分であなたのカードが待機列の先頭へ進みます。', 'purse.left': '今週あと{n}分稼げます。',
  'gl.submitted': '所有者の決定待ち', 'gl.accepted': '受け入れ済み、1分', 'gl.rejected': '差し替え済み', 'gl.lapsed': '期限切れ',
  'out.pass': '回答が入りました。', 'out.thin': '回答は入りましたが、薄いです。', 'out.note': '有用性スコア{n}/100。所有者には48時間あります。', 'out.note2': 'スコア{n}/100で必要な70に届かないため、差し替えられる可能性が高いです。',
  'receipt.h': '毎週月曜日、その週が封印されます', 'receipt.p': 'その週にカードが封印された場合、receiptにはその週に封印されたすべてのカードのハッシュ、隠れた文脈、回答、そして前のreceiptのハッシュが含まれます。最初のカードが封印されるまで、この登録簿は空であり、そのことを明示します。', 'receipt.next': '次のreceiptが開くまで', 'receipt.sealing': 'このreceiptのためにすでに{n}枚が封印されています。', 'receipt.none': 'まだ開いたreceiptはありません。最初のものは、最初のカードが封印された後の月曜日に現れます。',
  'rc.hash': 'Receiptハッシュ', 'rc.prev': '前のreceipt', 'rc.head': '台帳ヘッド', 'rc.card': 'カード', 'rc.context': '文脈', 'rc.answers': '回答',
  'verify.h': '分の台帳を自分で確認してください', 'verify.p': 'ブラウザがすべての項目をダウンロードし、チェーン全体を再計算します。サーバーに正しいかは聞きません。', 'verify.go': 'チェーンを再計算', 'verify.ok': '一致しました。{n}項目、末尾は{h}。', 'verify.empty': '台帳は空なので、まだ計算するものがありません。', 'verify.bad': 'チェーンが項目{n}で切れています。この台帳を信じないでください。',
  'contracts.h': '2つのコントラクト、リアルタイムで読みます', 'contracts.p': 'GLANCARAはメインネットに既にあるレールを使います。新しいものはデプロイしておらず、このサイトは読むだけです。', 'role.SliceClaim': '分を裏付けるETHを保持します。claimとredeemで分を記録します。出金関数はありません。', 'role.AnswerEscrow': 'SliceClaimへ転送するだけです。ユーザーへ支払いも返金もしません。',
  'rails.balance': '残高', 'rails.code': 'コントラクトコード', 'rails.ok': 'ブロック{b}で読み取り。', 'rails.nobacking': '分あたりの裏付けをコントラクトから読めませんでした。', 'rails.fail': '今4663チェーンを読めないため、数字は表示しません。', 'rails.wrong': 'エンドポイントが別のチェーンで答えたため、その数字は破棄されました。', bytes: '{n}バイト',
  'minutes.h': '1分とは何か', 'minutes.p1': '1分は受け入れられた回答1つのクレジットです。このサイトのハッシュチェーン台帳に書かれ、あなたのカードを待機列で前に進めることができます。', 'minutes.p2': 'メインネットでは、SliceClaimは運営者が公開されたルートに含めた分を記録できます。このサイトはルートを公開せず取引も送らないため、台帳の分自体はオンチェーンではありません。', 'minutes.each': '受け入れられた回答1つ', 'minutes.bundle': '待機列を跳ぶ束', 'minutes.cap': 'パネル1人が保持できる最大', 'minutes.chaincap': 'メインネットのウォレットごと、sliceごとの上限', 'minutes.root': '今日のメインネットルート', 'minutes.noroot': 'まだ公開されていません', 'minutes.backed': '共有プールが裏付ける分',
  'reh.h': 'claimのリハーサル', 'reh.p': 'あなたの数字でclaimルールを実行し、テストネット46630が答えるか確認します。コントラクトを呼ばず、分を動かさず、メインネットとは無関係です。', 'reh.minutes': 'claimする分', 'reh.go': 'リハーサル実行', 'reh.pass': 'このclaimはルールを通過します。', 'reh.fail': 'このclaimは拒否されます。', 'reh.yes': '通過', 'reh.no': '不合格', 'reh.block': 'テストネットブロック{b}。取引は送信されていません。', 'reh.noblock': 'テストネットが答えませんでした。取引は送信されていません。',
  'official.h': 'このページにないものは、私たちのものではありません', 'official.p': 'コピーは簡単に作れます。公式tickerとコントラクトアドレスはここに現れ、それより前に他の場所には現れません。メッセージでアドレスを送ることは決してありません。', 'official.empty': 'ローンチ時に公開', 'official.ticker': 'Ticker', 'official.ca': 'コントラクトアドレス',
  'docs.h': '仕組み、すべて', 'misread.label': '回答はパネルからです。カードの所有者が外れたものを印しました。', 'misread.sit': 'あなたも席に座る', 'misread.copy': 'knockリンクをコピー', 'misread.knocks': 'ノックして参加した人々。', 'misread.h': '{seats}人中{wrong}人が別のものだと思いました',
  '404.h': '見る前に消えました', '404.p': 'このアドレスには何もありません。', '404.go': 'ステージへ戻る',
  'ask.open': 'GLANCARAに聞く', 'ask.label': 'あなたの質問', 'ask.send': '聞く', 'ask.wait': '探しています…', 'ask.more': '説明のある場所を見る',
  'ask.ex1': '5秒の間に何が起こりますか？', 'ask.ex2': 'なぜスコアではなく見知らぬ人15人なのですか？', 'ask.ex3': '何が返ってきて、何を約束しないのですか？', 'ask.ex4': 'パネルの分はメインネットでどう働きますか？', 'ask.ex5': 'Monday Receiptとは何ですか？', 'ask.ex6': '公開前にローンチカードをテストできますか？',
  'err.network': 'サーバーに届きません。接続を確認して再試行してください。', 'err.server': 'こちら側で何か壊れました。再試行してください。',
  'err.generic': 'リクエストを完了できませんでした。再試行してください。', 'err.answer': '3行すべて埋めてください。推測でも構いません。', 'err.consent': 'まず同意ボックスにチェックが必要です。', 'err.teachback': '違います。4番目のボックスを読み直してください。入力する頃にはカードは消えています。', 'err.no-cards': '今、見知らぬ人を待つカードはありません。', 'err.circle': '開いているカードはあなたに近すぎます。あなたのもの、すでに見たもの、あなたのネットワークからのものです。見知らぬ人がその席に座らなければなりません。', 'err.allocation': '今週の分はすべて使われました。席は月曜日00:00 UTCに再開します。', 'err.cap': '保持上限に達しました。まず束を使ってください。', 'err.in-progress': 'すでにカードを見ました。別の席に座る前に、覚えていることを書いてください。', 'err.gone': '見るのは一度だけです。', 'err.lapsed': 'この席は期限切れです。', 'err.too-early': 'カードはまだ画面にあります。', 'err.duplicate': 'まったく同じ画像がすでに待機列か登録簿にあります。', 'err.too-many': 'すでに進行中のカードが3枚あります。', 'err.slow-down': 'リクエストが多すぎます。1分待って再試行してください。', 'err.maintenance': 'サイトはメンテナンスで閉じています。', 'err.not-found': 'ここにはありません。', 'err.image-type': 'PNG、JPEG、またはWebP画像を使ってください。', 'err.image-size': '画像が3MBを超えています。', 'err.image-small': '画像は少なくとも300×150ピクセル必要です。', 'err.image-large': '画像は各辺最大6000ピクセルです。',
  'wallet.connect': 'ウォレット接続', 'wallet.title': 'ウォレット', 'wallet.browser': 'ブラウザウォレット', 'wallet.wrong': 'ネットワークが違います', 'wallet.declined': 'ウォレットで拒否しました。何も接続されていません。', 'wallet.failed': 'ウォレットが答えませんでした。開いて再試行してください。', 'wallet.noswitch': 'ネットワークは変更されませんでした。', 'wallet.noadd': 'ネットワークは追加されませんでした。', 'wallet.nosign': '何も署名していないため、何も連携されていません。', 'wallet.none': 'このブラウザでウォレットが見つかりませんでした。', 'wallet.none2': 'デモ体験、カードテスト、席に座るのにウォレットは不要です。ウォレットは分をアドレスに連携するだけです。', 'wallet.why': '接続するとアドレスが私たちに見えます。取引は送信しません。', 'wallet.main': 'メインネット4663にいます。', 'wallet.test': 'テストネット46630にいます。このネットワークはリハーサル専用です。', 'wallet.other': 'ウォレットは別のネットワークにあります。続けるにはメインネット4663へ切り替えてください。', 'wallet.tomain': 'メインネット4663へ切り替え', 'wallet.totest': 'テストネット46630を使う（REHEARSAL-TESTNET）', 'wallet.linked': 'このウォレットはあなたの分に連携されています。', 'wallet.link': '私の分に連携', 'wallet.sig': '連携には署名が必要です。取引を送信せず、承認も与えません。',
  'docs.nav.look': '注視', 'docs.nav.context': '封印された文脈', 'docs.nav.refused': '拒否するもの', 'docs.nav.circle': '誰が見知らぬ人か', 'docs.nav.rubric': '採点とレビュー', 'docs.nav.minutes': '分', 'docs.nav.receipt': 'Monday Receipt', 'docs.nav.misread': 'Misread Card', 'docs.nav.promises': '約束', 'docs.nav.api': 'API',
  'docs.look.h': '注視', 'docs.look.p1': 'パネルはカード1枚を5秒見ます。サーバーは画像を一度だけ渡し、2回目のリクエストは拒否されます。その後画面が暗くなり、3行入力します。何だったか、誰のためか、何が残ったか。', 'docs.look.p2': '注視中にタブを切り替えると注視は終わります。回答は2分30秒以内に届かなければならず、そうでなければ席は他の人へ行きます。',
  'docs.context.h': '封印された文脈', 'docs.context.p': 'カードを提出するとき、それが何か、誰のためか、どの要素が決め手だと思うかも書きます。パネルにはそのどれも送られません。受付時にハッシュをsha256(salt + context)の形で固定します。カードが封印されるとソルトを受け取るので、文脈が後で書き換えられていないことを証明できます。',
  'docs.refused.h': '拒否するもの', 'docs.refused.p': 'すべてのカードは見知らぬ人が見る前に人が確認します。リターンを約束するカード、成人向けコンテンツ、ギャンブル宣伝、武器販売、医療の主張、なりすまし、鍵やシードフレーズを求めるものは返します。',
  'docs.circle.h': '誰が見知らぬ人か', 'docs.circle.p': '自分のカードには座れません。所有者のネットワークの人、所有者のknockリンクから来た人、すでにカードを見た人にも席を拒否します。ネットワークは鍵付きハッシュで比較し、生のアドレスは保存しません。これらの確認は簡単な場合を止めます。2台目のデバイスと接続を持つ断固とした人は、それでも通り抜けられるかもしれません。',
  'docs.rubric.h': '採点とレビュー', 'docs.rubric.p1': '採点は回答がどれだけ有用かを0から100で評価し、カードを採点することは決してありません。具体的な3行に最大60点、互いに異なる行に15点、詳細に15点、もっともらしい入力時間に10点。結果は回答が届いた瞬間に固定されます。', 'docs.rubric.p2': 'ボタンは2つです。受け入れるは70点から使えます。差し替えるには理由が必要で、席を新しい見知らぬ人に開きます。48時間何もしなければ、70点以上の回答は受け入れられ、残りは差し替えられます。',
  'docs.minutes.h': '分', 'docs.minutes.p': '受け入れられた回答1つで1分稼げます。分は、各項目が前の項目のハッシュを持つ追記専用台帳にあります。15分であなたのカードが待機列の先頭へ進みます。パネル1人は最大60分まで保持できます。毎週の分数は固定されているため、使い切ると席が閉じ、月曜日に再開します。',
  'docs.receipt.h': 'Monday Receipt', 'docs.receipt.p1': '毎週月曜日00:00 UTCに前週が閉じます。封印されたカードがあれば、receiptはこのハッシュで開きます：', 'docs.receipt.p2': '各項目にはcard、context、answersのハッシュと封印時刻が含まれます。',
  'docs.misread.h': 'Misread Card', 'docs.misread.p': '15の回答すべてが受け入れられると、Misread Cardを印刷できます。ぼかしたカード、選んだ3つの回答、15人中何人を別のものだと思ったと印したかです。ぼけた画像はブラウザが作るため、原画は公開されません。別途同意が必要です。knockコードは、何人が到着し何人がその後参加したかを数えます。',
  'docs.promises.h': '約束', 'docs.promises.p': 'ソフトウェアが約束するのは、15の席、封印された文脈、そしてカードが封印されたときの公開ハッシュです。回答はその席に着いた見知らぬ人から来ます。彼らがどれだけ早く来るかはソフトウェアでは約束できません。クリック、販売、注目、価格は約束しません。分はクレジットで、支払いも返金もありません。',
  'docs.api.h': 'API', 'docs.api.p': 'これらの読み取り専用エンドポイントは公開されており、JSONを返します。',
  'docs.api.health': 'サイトモードと台帳チェーンが無傷かどうか。', 'docs.api.register': 'Receipt、待機列数、台帳ヘッド。', 'docs.api.ledger': '台帳項目、一度に100個。', 'docs.api.rails': 'メインネットのリアルタイム読み取りと、別のテストネット確認。', 'docs.api.ask': '{"question": "…"}を送ると1〜3文の回答が返ります。1分に12回まで。',
  'maint.h': 'ステージは暗くなりました', 'maint.p': 'サイトを手入れしています。後でまた来てください。',
  'dl.h': 'デスクトップアプリ', 'dl.p': '5秒パネルをオフラインで動かし、カードファイルをローカルで検証し、手元の端末で Monday Receipt チェーンを確認できます。',
  'dl.win.sub': 'Windows x64 · NSIS インストーラー ({size})', 'dl.win.note': 'オフラインデスクトップ環境とローカル検証ツール。Windows 10 / 11 にそのままインストールできます。', 'dl.win.missing': 'このサーバーにはまだ Windows インストーラーがありません。', 'dl.win.cta': 'インストーラーをダウンロード',
  'dl.mac.sub': 'macOS ユニバーサル · Apple Silicon / Intel', 'dl.mac.note': 'macOS 版バイナリはまだビルドされていません。macOS 実機でソースからビルドする必要があります。',
  'dl.linux.sub': 'Linux x64 · AppImage / deb', 'dl.linux.sub.ready': 'Linux x64 · deb パッケージ ({size})', 'dl.linux.note': 'Linux 版バイナリはまだビルドされていません。Ubuntu または Debian 実機でビルドする必要があります。',
  'dl.linux.ready': 'オフラインのデスクトップベンチとローカル検証ツール。Ubuntu と Debian にインストールできます。', 'dl.linux.cta': 'deb インストーラーをダウンロード', 'dl.unavail': '未ビルド',
};
const DICTS = { zh: ZH, ko: KO, ja: JA };
export const LANGS = ['en', 'zh', 'ko', 'ja'];
const TITLES = {
  '/': { zh: 'GLANCARA：陌生人在五秒里看到的', ko: 'GLANCARA: 낯선 사람이 5초 안에 보는 것', ja: 'GLANCARA：見知らぬ人が5秒で見るもの' },
  '/test': { zh: '测一张卡 | GLANCARA', ko: '카드 테스트 | GLANCARA', ja: 'カードをテスト | GLANCARA' },
  '/panel': { zh: '坐一个席位 | GLANCARA', ko: '자리 앉기 | GLANCARA', ja: '席に座る | GLANCARA' },
  '/receipt': { zh: 'Monday Receipt | GLANCARA', ko: 'Monday Receipt | GLANCARA', ja: 'Monday Receipt | GLANCARA' },
  '/contracts': { zh: '合约 | GLANCARA', ko: '컨트랙트 | GLANCARA', ja: 'コントラクト | GLANCARA' },
  '/docs': { zh: '文档 | GLANCARA', ko: '문서 | GLANCARA', ja: 'ドキュメント | GLANCARA' },
};
const english = new WeakMap();
let lang = 'en';
let englishTitle = '';
try {
  const saved = localStorage.getItem('glancara-lang');
  if (LANGS.includes(saved)) lang = saved;
} catch { /* storage blocked: stay in English */ }

export const language = () => lang;

export function setLanguage(next) {
  lang = LANGS.includes(next) ? next : 'en';
  try {
    localStorage.setItem('glancara-lang', lang);
  } catch { /* the choice lasts for this page only */ }
}

export function t(key, fallback, values = {}) {
  const text = DICTS[lang]?.[key] || fallback;
  return text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
}

// Relabels an element and records the English, so a later switch back does not keep the translated text.
export function relabel(node, key, fallback) {
  node.dataset.t = key;
  english.set(node, { key, text: fallback });
  node.textContent = t(key, fallback);
}

export function applyLanguage() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  if (!englishTitle) englishTitle = document.title;
  document.title = TITLES[location.pathname]?.[lang] || englishTitle;
  for (const node of document.querySelectorAll('[data-t]')) {
    const key = node.dataset.t;
    let source = english.get(node);
    if (!source || source.key !== key) {
      source = { key, text: node.textContent };
      english.set(node, source);
    }
    let vals = {}; try { vals = JSON.parse(node.dataset.vals || '{}'); } catch { vals = {}; }
    node.textContent = t(key, source.text, vals);
  }
  document.dispatchEvent(new CustomEvent('glancara:language'));
}
