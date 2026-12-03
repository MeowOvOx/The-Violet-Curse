// ─────────────────────────────────────────────────────────────
//  The Violet Curse — language support (English / 华文)
//  The game is written in English; T() turns any English line into
//  the chosen language. A DOM observer translates text the game writes
//  into panels/HUD, so puzzle UIs need no special handling.
// ─────────────────────────────────────────────────────────────
const LANG_KEY = 'violetCurse.lang';
let LANG = (() => { try { return localStorage.getItem(LANG_KEY) || 'en'; } catch (e) { return 'en'; } })();
const I18N_MISSES = new Set();

const ZH = {
  // ── Interface ──
  'The Violet Curse': '紫罗兰的诅咒',
  'A gothic adventure of seven sealed rooms and one forgotten past.': '一段哥特式冒险——七个被封印的房间，一段被遗忘的过去。',
  'Start Game': '开始游戏',
  'New Game': '新游戏',
  'The Curse is Broken': '诅咒已解除',
  'Evelyn faced her seven sins, remembered who she was, and chose who she will be.': '伊芙琳直面了她的七宗罪，想起了自己是谁，也选择了将来要成为怎样的人。',
  'Play Again': '再玩一次',
  'Loading the castle…': '城堡加载中……',
  'Cursed Seal obtained': '获得诅咒之印',
  'press E or click to remember…': '按 E 或点击，继续回忆……',
  'tap to remember…': '点击屏幕，继续回忆……',
  '↻ Turn your phone sideways for a bigger view': '↻ 将手机横过来，画面会更大',
  'Step away': '离开',
  'Step away  [Esc]': '离开  [Esc]',
  'empty': '空',
  'Evelyn': '伊芙琳', 'Note': '字条', 'Letter': '信', 'Inscription': '铭文', 'Mirror': '镜子', 'Tablet': '石碑', 'Diary': '日记', 'Frame': '画框',

  // ── Sins & rooms ──
  'Pride': '傲慢', 'Greed': '贪婪', 'Envy': '嫉妒', 'Gluttony': '暴食', 'Lust': '色欲', 'Wrath': '暴怒', 'Sloth': '怠惰',
  'The Hall of Vanity': '虚荣大厅', 'The Gilded Library': '镀金书库', 'The Gallery of Reflections': '倒影画廊',
  'The Endless Banquet': '无尽盛宴', 'The Violet Conservatory': '紫罗兰温室', 'The Crimson Forge': '赤红熔炉', 'The Sleeping Sanctuary': '沉睡圣所',
  'Pride — The Hall of Vanity': '傲慢 — 虚荣大厅', 'Greed — The Gilded Library': '贪婪 — 镀金书库',
  'Envy — The Gallery of Reflections': '嫉妒 — 倒影画廊', 'Gluttony — The Endless Banquet': '暴食 — 无尽盛宴',
  'Lust — The Violet Conservatory': '色欲 — 紫罗兰温室', 'Wrath — The Crimson Forge': '暴怒 — 赤红熔炉',
  'Sloth — The Sleeping Sanctuary': '怠惰 — 沉睡圣所',
  'The Castle Gates': '城堡大门', 'The Forgotten Passage': '被遗忘的通道', 'The Grand Hall': '大殿',
  'The Portrait Corridor': '肖像长廊', 'The Spiral Staircase': '螺旋楼梯', 'The Cursed Chapel': '诅咒礼拜堂',

  // ── Items ──
  'Ancient Golden Key': '古老的金钥匙', 'Magical Mechanism Component': '魔法机关零件', 'Torn Diary Page': '撕下的日记页',
  'Brass Gear': '黄铜齿轮', 'Silver Pendulum': '银色钟摆', 'Clock Hand': '时钟指针',

  // ── Opening ──
  'A lonely girl stands before an ancient castle drowned in violet light. She does not remember how she got here — only her name: Evelyn.': '一个孤单的女孩站在一座沉浸在紫色光芒中的古老城堡前。她不记得自己是怎么来到这里的——只记得自己的名字：伊芙琳。',
  'This castle… Something about it feels strangely familiar.': '这座城堡……不知为何，感觉异常熟悉。',

  // ── Forgotten Passage ──
  'Open the glowing box': '打开发光的盒子',
  'Inside the box, a lantern-stone glows beside a folded note.': '盒子里，一块灯石在一张折好的字条旁发着光。',
  '"If you are reading this, then you came back. Do not be afraid of the doors. Be afraid of what you will remember. — E."': '“如果你正在读这张字条，说明你回来了。不要害怕那些门。要害怕的，是你将会想起的东西。——E.”',
  'E…? That is my initial. But I have never been here. Have I?': 'E……？那是我名字的首字母。可我从没来过这里。……真的没有吗？',
  'The note still glows faintly. "Be afraid of what you will remember."': '字条仍在微微发光。“要害怕的，是你将会想起的东西。”',
  'I wrote this note. I know my own handwriting now.': '这张字条是我写的。我现在认得自己的笔迹了。',
  'I left this for myself, long ago… hoping I would come back.': '很久以前，我把它留给了自己……希望有一天我会回来。',
  'Look at the statue': '查看雕像',
  'A crumbling statue of a knight, its face worn smooth. It seems to be guarding the way in.': '一座摇摇欲坠的骑士雕像，脸已被磨平。它似乎在守护着入口。',
  'The castle guard. They kept the gate for me… until the curse turned them to stone.': '城堡的守卫。他们一直为我守着大门……直到诅咒把他们变成了石头。',
  'I am sorry. You guarded a queen who did not deserve it.': '对不起。你守护的是一个不值得守护的女王。',
  'Inspect the old cart': '查看旧推车',
  'A broken cart, still loaded with crates of wilted roses. Whoever was delivering them never left.': '一辆坏掉的推车，上面还堆满了一箱箱枯萎的玫瑰。送花的人，再也没有离开。',
  'Evelyn steps through the gate. The doors close behind her with a sound like a sigh.': '伊芙琳走进大门。门在她身后关上，发出一声像叹息般的声响。',
  "It's so dark… but there is light at the end of the passage.": '好黑……不过通道的尽头有光。',

  // ── Grand Hall ──
  'A wall of shelves and stone blocks the eastern arch. Something behind it whistles with cold air.': '一面书架与石墙挡住了东侧的拱门。后面有冷风呼呼地吹出来。',
  'Descend into the Cursed Chapel': '走下诅咒礼拜堂',
  'Examine the rose sigil': '查看玫瑰印记',
  'The seven petals blaze. Beneath the rose, a stairway of violet light spirals down into the dark.': '七片花瓣熊熊燃亮。玫瑰之下，一道紫色光芒形成的阶梯盘旋着通向黑暗深处。',
  'The Cursed Chapel… This is where it all began.': '诅咒礼拜堂……一切都是从这里开始的。',
  'Seven petals carved into the floor, all of them dark. Seven petals… seven doors.': '地上刻着七片花瓣，全都是暗的。七片花瓣……七扇门。',
  'Look at the angel': '查看天使像',
  'A stone angel, its head bowed. Its hands are pressed together as if pleading.': '一尊低着头的石天使，双手合十，像是在恳求。',
  'The angel is weeping. I never noticed that before… I never looked.': '天使在哭泣。我以前从没注意到……我从来没有好好看过。',
  'They carved these angels to watch over me. They are still waiting.': '他们雕刻这些天使来守护我。它们至今仍在等待。',
  'A purple rose… Why does it feel so familiar?': '一朵紫色的玫瑰……为什么感觉这么熟悉？',
  'There must be something hidden behind these doors.': '这些门后面一定藏着什么。',
  'The door marked with a crown glows faintly, as if waiting for her.': '刻着王冠的那扇门微微发光，仿佛在等待着她。',
  "This place… Why does it feel like I've been here before?": '这个地方……为什么感觉我以前来过？',
  'Seven sealed doors line the far wall, each marked with a symbol. A great purple rose is carved into the floor.': '远处的墙边排列着七扇被封印的门，每扇门上都刻着一个符号。地面上刻着一朵巨大的紫色玫瑰。',
  'The first petal of the rose flares with light.': '玫瑰的第一片花瓣亮了起来。',
  "One petal… for one memory I didn't want to see.": '一片花瓣……换来一段我不愿看见的回忆。',
  'A second petal awakens.': '第二片花瓣苏醒了。',
  "Each seal brings back a piece of me. I'm not sure I like who I was.": '每一枚封印都找回了一部分的我。我不确定自己喜欢过去的那个我。',
  'The third petal glows.': '第三片花瓣发出光芒。',
  'Three petals. The castle feels warmer… or maybe I am remembering its warmth.': '三片花瓣了。城堡好像变温暖了……又或许，是我想起了它曾经的温暖。',
  'The fourth petal ignites.': '第四片花瓣点亮了。',
  'More than half of me has come back. Whoever I was, I wanted everything.': '我已经找回了一大半的自己。不管从前的我是谁，我曾经想要一切。',
  'The fifth petal shines.': '第五片花瓣闪耀着。',
  'I can almost hear music in this hall. A ball… held in my honour.': '我几乎能听见大殿里的音乐。一场舞会……是为我而办的。',
  'The sixth petal blooms with light.': '第六片花瓣绽放出光芒。',
  'One more. I know which door is left… and I know why I fear it.': '只剩一扇了。我知道剩下的是哪扇门……也知道我为什么害怕它。',
  'The seventh petal blazes — and all seven burn as one.': '第七片花瓣燃起——七片花瓣一同闪耀。',
  'The floor trembles. Light pours from the heart of the rose as a hidden stair opens beneath it.': '地面在震动。光芒从玫瑰中心倾泻而出，一道隐藏的阶梯在下方打开。',
  'The final sealed entrance… The Cursed Chapel. I remember everything now — almost.': '最后的封印之门……诅咒礼拜堂。我想起了一切——几乎是一切。',
  'Somewhere to the east, stone grinds against stone. A hidden passage behind the bookshelves has opened.': '东边某处传来石头摩擦的声音。书架后面的一条密道打开了。',
  'The east arch… There was always a secret stair behind those shelves.': '东侧的拱门……那些书架后面一直都有一道秘密楼梯。',

  // ── Portrait Corridor ──
  'Study the great portrait': '细看巨幅肖像',
  'A woman in a violet gown, a crown of thorns and roses in her hair. The plaque is scratched away.': '一位身穿紫色长裙的女子，发间戴着荆棘与玫瑰编成的冠冕。名牌已被刮掉了。',
  "Her eyes… they're the same colour as mine.": '她的眼睛……和我的颜色一模一样。',
  'The woman in the portrait seems to look straight at Evelyn.': '画中的女子似乎正直直地看着伊芙琳。',
  'I remember sitting for this painting. I made the painter start over eleven times.': '我记得画这幅画的时候。我让画师重画了十一次。',
  '"Evelyn, Lady of the Violet Castle." The plaque is clear now.': '“伊芙琳，紫罗兰城堡的女主人。”名牌现在清晰可见了。',
  "It was never scratched. I just couldn't bear to read my own name.": '它从来没有被刮掉过。只是我不忍心读出自己的名字。',
  'That was me. Proud, greedy, envious… and so very alone.': '那就是我。傲慢、贪婪、善妒……而且非常孤独。',
  'Touch the crystal orb': '触碰水晶球',
  'The orb flickers. Shapes swirl inside it — a ballroom, a crown, a rose.': '水晶球闪烁着，里面的影像不停旋转——一座舞厅、一顶王冠、一朵玫瑰。',
  'Memory — The Coronation': '回忆 — 加冕礼',
  'Candles. Hundreds of them. A crowd of faces, all turned toward me.': '烛光。成百上千支蜡烛。一张张面孔，全都转向我。',
  'A crown is lowered onto my head. It is heavier than I expected.': '一顶王冠落在我的头上。比我想象的还要沉重。',
  '"Long live Lady Evelyn," they say. I smile. I do not thank them.': '“伊芙琳女士万岁。”他们说。我微笑着，却没有向他们道谢。',
  'Even then, I thought the world owed me this.': '即使在那时，我也觉得这是世界欠我的。',
  "A coronation… mine? No. That can't be right.": '加冕礼……是我的？不。这不可能。',
  'The orb is quiet now. Only a faint violet glow remains.': '水晶球安静了下来，只剩下一抹淡淡的紫光。',
  'Look at the portraits': '查看肖像',
  'Ladies of the castle, one after another. Every one of them is dressed in violet.': '一位又一位城堡的女主人，每个人都穿着紫色的衣裳。',
  'My mother. My grandmother. They ruled kindly. I did not.': '我的母亲。我的祖母。她们都以仁慈治理城堡。而我没有。',
  'They would have been ashamed of me. But maybe not anymore.': '她们本会为我感到羞耻。但也许，现在不会了。',
  'This one is smiling. The paint around her mouth has been touched up many times.': '这一位在微笑。她嘴角的颜料被反复修补过很多次。',
  "That's my sister, Lilian. I was jealous of her smile. I remember that now.": '那是我的妹妹，莉莉安。我曾经嫉妒她的笑容。我现在想起来了。',
  'Lilian… I hope you forgave me.': '莉莉安……希望你已经原谅了我。',
  'So many portraits… all of them women in violet.': '这么多肖像……全都是穿着紫衣的女子。',

  // ── Spiral Staircase ──
  'Gaze at the armillary sphere': '凝视浑天仪',
  'A golden sphere of rings, frozen mid-turn. The stars inside have stopped moving.': '一座由金环组成的球体，停在旋转的半途。里面的星辰也不再移动了。',
  "My father's armillary. He said it showed the path of every star. I broke it the night he died.": '这是父亲的浑天仪。他说它能显示每一颗星星的轨迹。他去世的那天晚上，我把它弄坏了。',
  'When the curse breaks, I think it will turn again.': '等诅咒解除，我想它会再次转动起来。',
  'Pick up the torn diary': '捡起撕破的日记',
  'Memory — The Diary of the Lady': '回忆 — 女主人的日记',
  '"Day 1,001 of my reign. They call me the Violet Queen behind my back."': '“我统治的第一千零一天。他们在背后叫我紫罗兰女王。”',
  '"I have shut the doors to the gardens and the forge. I don\'t need anyone."': '“我关上了通往花园和熔炉的门。我谁也不需要。”',
  '"The witch at the gate asked for a single rose. I set the hounds on her."': '“门口的女巫只向我讨一朵玫瑰。我放猎犬去追她。”',
  '"She laughed. She said: then keep everything, my lady — forever."': '“她笑了。她说：那就把一切都留着吧，我的女士——永远。”',
  'A witch… a curse… and it was my fault.': '女巫……诅咒……而这都是我的错。',
  'Only torn binding remains on the step.': '台阶上只剩下撕破的书脊。',
  'Look up the stairs': '抬头看楼梯',
  "The stairs curl up into darkness. The upper floors have collapsed — there's no way up.": '楼梯盘旋着没入黑暗。上面的楼层已经倒塌了——没有路可以上去。',
  'A hidden staircase… I used to run up these steps as a little girl. How do I know that?': '一道隐藏的楼梯……小时候，我常常沿着这些台阶跑上去。我怎么会知道这个？',

  // ── Pride ──
  'A stone queen with a crown upon her head. Her hands are empty. She faces the hall.': '一尊头戴王冠的石雕女王。她双手空空，面向大厅。',
  'A stone queen, crowned, a rose in her hand — but she has turned her back on the hall.': '一尊戴着王冠的石雕女王，手持玫瑰——但她背对着大厅。',
  'A stone queen, crowned, holding a rose close. She faces the hall, as if waiting for others to kneel.': '一尊戴着王冠的石雕女王，把玫瑰紧握在胸前。她面向大厅，仿佛在等待众人下跪。',
  'Examine the portrait': '查看肖像',
  'A queen in violet sits upon this very throne. A golden crown rests on her head, a purple rose is held close to her heart, and she gazes straight out at the viewer — as though everyone should kneel.': '一位身穿紫衣的女王就坐在这张王座上。她头戴金色王冠，紫色玫瑰贴在胸前，目光直视着看画的人——仿佛所有人都该向她下跪。',
  'She looks so proud. And she has… my face.': '她看起来好骄傲。而且她长着……我的脸。',
  'Examine the statue': '查看雕像',
  "Press the rune on this statue's pedestal?": '要按下这尊雕像底座上的符文吗？',
  'Press the rune': '按下符文',
  'Leave it': '不要动它',
  "The statue's eyes flicker with violet light. Across the hall, the tall glass of the western window begins to glow.": '雕像的双眼闪起紫光。大厅另一边，西侧窗户的高大玻璃开始发光。',
  'It matches the portrait… The mirror is calling to me.': '和肖像一模一样……那面镜子在呼唤我。',
  'The rune grinds but stays cold.': '符文转动了一下，却依然冰冷。',
  'Wrong one. The portrait showed a crown, a rose… and a queen who faces those who kneel.': '不是这一尊。肖像里有王冠、有玫瑰……而且女王面向那些下跪的人。',
  'Nothing. Maybe a portrait of the queen is hidden somewhere in this hall.': '没有反应。也许这座大厅里藏着一幅女王的肖像。',
  'Pull the banner aside': '拨开旗帜',
  'One royal banner hangs a little crooked, as if something behind it pushes it away from the wall.': '有一面王室旗帜挂得有点歪，好像后面有什么东西把它从墙上顶了出来。',
  'Evelyn draws the heavy banner aside. Behind it, a gilded portrait has been hidden against the stone.': '伊芙琳把沉重的旗帜拨到一旁。后面的石墙上，藏着一幅镶金的肖像。',
  'A queen in violet stares out of the gilded frame. A golden crown rests on her head, a purple rose is held close to her heart, and she gazes straight at the viewer — as though everyone should kneel.': '镶金画框里，一位身穿紫衣的女王凝视着前方。她头戴金色王冠，紫色玫瑰贴在胸前，目光直视着看画的人——仿佛所有人都该向她下跪。',
  'Look into the vanity glass': '看向虚荣之镜',
  'Just dark glass. My reflection is too faint to see.': '只是一面黑暗的玻璃。我的倒影太模糊了，看不清。',
  'The Vanity Glass': '虚荣之镜',
  'In the glowing glass, three symbols appear as if carved into the throne behind you:': '发光的玻璃中浮现出三个符号，就像刻在你身后的王座上一样：',
  'Mirrors show the world… backwards.': '镜子里的世界……是反过来的。',
  'A crown, a rose, a moon. The throne must use these symbols somehow.': '王冠、玫瑰、月亮。王座一定会用到这些符号。',
  'Inspect the throne': '查看王座',
  "The throne's armrests are carved with symbols, but they won't move.": '王座的扶手上刻着符号，但它们动不了。',
  'Something in this room has to wake up first.': '这个房间里得先有什么东西苏醒过来才行。',
  'Five symbols on the armrests. Which ones do I press? The glowing glass might show me.': '扶手上有五个符号。我该按哪几个？也许那面发光的玻璃会告诉我。',
  'The Throne Mechanism': '王座机关',
  'Press three symbols in the correct order.': '按正确的顺序按下三个符号。',
  'The throne shudders…': '王座震动了……',
  'Exactly as the mirror showed — and wrong. Mirrors show things backwards…': '和镜子里显示的一模一样——但错了。镜子里的东西是反过来的……',
  'The symbols sink back into the stone. Try again — remember the glass.': '符号又沉回了石头里。再试一次——记住那面玻璃。',
  'The throne splits open with a sigh of violet light. A seal rises from the velvet seat.': '王座随着一声紫光般的叹息裂开，一枚封印从天鹅绒座垫中缓缓升起。',
  'Memory — The Throne': '回忆 — 王座',
  'The hall is full of people. They bow as I pass. I do not look at them.': '大厅里挤满了人。我经过时，他们纷纷鞠躬。我看也不看他们一眼。',
  'I climb the steps and sit. The crown is cold. The throne is colder.': '我登上台阶坐下。王冠是冰冷的，王座更冷。',
  '"Everyone here exists to admire me," I tell my reflection.': '“这里的每个人，都是为了仰慕我而存在的。”我对着镜中的自己说。',
  '"I remember this throne… I used to sit here."': '“我记得这张王座……我以前就坐在这里。”',
  'Wait… Is that woman… me?': '等等……那个女人……是我吗？',
  'This room looks familiar… Have I been here before?': '这个房间看起来好熟悉……我以前来过这里吗？',
  'Three stone statues of the same crowned woman stand in the hall. Royal banners hang from the walls — one of them slightly crooked — and an empty throne waits at the top of the stairs.': '大厅里立着三尊同一位戴冠女子的石像。墙上挂着王室旗帜——其中一面有点歪——台阶顶端是一张空着的王座。',

  // ── Greed ──
  'Search the bookshelf': '搜查书架',
  'The Gilded Bookshelf': '镀金书架',
  'Dusty ledgers and gilded tomes. One spine catches your eye.': '满是灰尘的账簿与镀金的典籍。其中一本书的书脊吸引了你的目光。',
  'Accounts I': '账目一', 'Taxes': '税收', 'Debts Owed': '欠款', 'Rents': '租金', 'Tithes': '什一税', 'Rose': '玫瑰',
  'Jewels': '珠宝', 'Accounts II': '账目二', 'Gold': '黄金', 'Ledger': '账簿', 'Lady E.': 'E 女士',
  'You turn the book the right way up. It sits loosely… as if it wants to be pushed in.': '你把书正了过来。它松松地立着……好像在等你把它推进去。',
  'Click! Behind the shelf, a hidden compartment slides open.': '咔嗒！书架后面，一个暗格滑开了。',
  'Take the golden key': '拿起金钥匙',
  'Memory — The Locked Away': '回忆 — 锁起来的一切',
  'Chests of gold. Rooms of it. I counted every coin myself.': '一箱箱黄金，一屋屋黄金。每一枚金币都是我亲手数过的。',
  'A servant asks for bread for her children. I lock the cellar.': '一个女仆为她的孩子们讨一点面包。我把地窖锁上了。',
  '"What is mine stays mine," I say, and turn the key.': '“我的东西就是我的。”我说着，转动了钥匙。',
  '"I remember… I used to keep everything valuable locked away."': '“我想起来了……我总是把一切珍贵的东西都锁起来。”',
  'There must be a lock somewhere in this room that this key fits.': '这个房间里一定有一把锁，能用这把钥匙打开。',
  'Browse the shelves': '浏览书架',
  'Every book on this shelf is a ledger: debts, rents, taxes. Thousands of names, all owing her something.': '这个书架上每一本都是账簿：欠款、租金、税收。成千上万个名字，全都欠着她什么。',
  'Unlock the cabinet': '打开柜子',
  'Inspect the locked cabinet': '查看上锁的柜子',
  'A heavy cabinet of violet wood and gold. Its keyhole is shaped like an ornate golden key.': '一个由紫木与黄金打造的沉重柜子。它的锁孔形状像一把华丽的金钥匙。',
  'Locked tight. The key must be hidden somewhere nearby.': '锁得紧紧的。钥匙一定就藏在附近。',
  'The golden key turns with a heavy clunk. The cabinet doors swing open.': '金钥匙“咔”地一声沉沉转动，柜门打开了。',
  'Inside: an old diary bound in violet leather, and a strange golden mechanism humming with magic.': '里面有一本紫色皮革装订的旧日记，还有一个嗡嗡作响、充满魔力的奇怪金色机关。',
  '"I have hidden the key inside my favourite book so no one else may have it. Not even my sister. Not even my own heart."': '“我把钥匙藏在我最喜欢的书里，这样谁也拿不到。连我妹妹也不行。连我自己的心也不行。”',
  'My favourite book… "Lady E." That was my diary all along.': '我最喜欢的书……“E 女士”。原来那一直是我的日记。',
  'Memory — The Treasury': '回忆 — 宝库',
  'Gold spills across the floor. I wade through it like water.': '黄金洒满了地面。我像蹚水一样从中走过。',
  'Outside, the village is starving. I hear them at the gates.': '城外，村民们在挨饿。我听见他们聚集在城门口。',
  'I close the shutters so I cannot hear them anymore.': '我关上百叶窗，好让自己再也听不见他们。',
  'All this treasure, and I could not buy a single friend.': '拥有这么多财宝，我却连一个朋友都买不到。',
  'Look at the treasure': '查看财宝',
  'So much gold… but it feels cold, like it was never meant to be touched.': '这么多黄金……却感觉冰冷，好像本来就不该被触碰。',
  'All this gold, and none of it ever made me happy.': '这么多黄金，没有一块曾让我真正快乐。',
  'Gold. It was never what I was missing.': '黄金。我缺少的从来都不是它。',
  'This symbol… Why do I recognize it?': '这个符号……为什么我认得它？',
  'One book on the shelf bears a violet rose on its spine — and it has been shelved upside down.': '书架上有一本书的书脊上印着一朵紫玫瑰——而它被倒着放了。',
  "These books… I feel like I've read them before.": '这些书……我好像以前读过。',
  'Gold lies everywhere, heaped against chests and shelves.': '到处都是黄金，堆满了箱子和书架的四周。',

  // ── Envy ──
  'Read the letter in the frame': '阅读夹在画框里的信',
  '"Turn every glass until each reflection stands upright. Only then will the false faces show themselves."': '“转动每一面镜子，直到每个倒影都站正。只有那时，虚假的面孔才会现形。”',
  '"In the true reflection, the rose in my hair sits on the right. My eyes are violet, never red. And I wear no crown — only the proud one does."': '“真正的倒影里，我发间的玫瑰在右边。我的眼睛是紫色的，从不是红色。而且我没有戴王冠——只有傲慢的那个才会戴。”',
  'Written in my own hand… to myself?': '是我自己的笔迹……写给我自己的？',
  'Approach the great mirror': '走近巨大的镜子',
  'The Mirrors of Envy': '嫉妒之镜',
  'Click a mirror to rotate it. Set every reflection upright.': '点击镜子来旋转它，让每个倒影都站正。',
  'A hidden violet symbol shimmers between the glass. Now — which reflection is the real you?': '镜子之间闪现出一个隐藏的紫色符号。现在——哪一个倒影才是真正的你？',
  'All reflections stand upright. Choose the true one.': '所有倒影都站正了。选出真正的那一个。',
  'The glass sighs, and the false reflections crack away.': '镜子发出一声叹息，虚假的倒影纷纷碎裂。',
  'The false reflection laughs. The mirrors twist out of place again!': '虚假的倒影笑了起来。镜子又全部扭转回去了！',
  'The illusion shatters. Every mirror now shows the same quiet girl with violet eyes.': '幻象破碎了。现在每面镜子里都映着同一个安静的紫眸女孩。',
  'That one is me. Only me.': '那个是我。只有我。',
  'Memory — The Other Girl': '回忆 — 另一个女孩',
  'My sister Lilian laughs in the garden. Everyone loves her laugh.': '我的妹妹莉莉安在花园里笑着。每个人都喜欢她的笑声。',
  'I stand at the window and compare: her hair, her smile, her friends.': '我站在窗边比较着：她的头发、她的笑容、她的朋友。',
  'I order every mirror in the castle to show only me.': '我命令城堡里的每一面镜子只能映出我。',
  'I wanted to be the only one worth looking at.': '我想成为唯一值得被注视的人。',
  "That reflection… It doesn't look right.": '那个倒影……看起来不太对劲。',
  'In the great mirror, a pale copy of Evelyn moves a moment too late.': '在巨大的镜子里，一个苍白的伊芙琳倒影慢了半拍才动。',
  'Why are there so many reflections of me?': '为什么这里有这么多我的倒影？',

  // ── Gluttony ──
  'Black Bread': '黑面包', 'Violet Wine': '紫罗兰葡萄酒', 'Roast of the Hunt': '狩猎烤肉', 'Soup of Violet Roots': '紫根浓汤',
  'Rose Cake': '玫瑰蛋糕', 'Fish of the Moat': '护城河鱼',
  'The menu says to begin with what is broken before every meal.': '菜单上说，要从每顿饭前都要掰开的东西开始。',
  'The bowl of violet roots must come before anything that swam or ran.': '紫根浓汤要在任何会游的、会跑的之前上桌。',
  'What swims is served before what runs.': '会游的要比会跑的先上。',
  'The roast comes after the fish, but before the crown of the feast.': '烤肉在鱼之后，但在宴席之冠之前。',
  'The crown of the feast is always served last.': '宴席之冠永远最后上桌。',
  'Read the old menu': '阅读旧菜单',
  'The Feast of the Lady': '女主人的盛宴',
  'Five courses. Never fewer, never more.': '五道菜。不能少，也不能多。',
  'Begin with what is broken before every meal.': '从每顿饭前都要掰开的东西开始。',
  'The bowl of violet roots comes before anything that swam or ran.': '紫根浓汤要在任何会游的、会跑的之前上桌。',
  'The crown of the feast is always served last.': '宴席之冠永远最后上桌。',
  'Wine is poured only for guests who leave — and no one leaves.': '葡萄酒只倒给要离开的客人——而没有人会离开。',
  'Set the banquet table': '布置宴会餐桌',
  'Five empty golden plates sit at the head of the table, marked I to V. There must be a correct order… maybe written somewhere.': '餐桌主位摆着五个空的金盘子，分别标着 I 到 V。一定有正确的顺序……也许写在了什么地方。',
  'Arrange the Feast': '摆放宴席',
  'Place a dish on each plate, from course I to V. Click a plate to clear it.': '从第 I 道到第 V 道，在每个盘子里放一道菜。点击盘子可以清空。',
  'Serve the feast': '上菜',
  'Every plate must hold a dish before the feast can be served.': '每个盘子都放好菜之后才能上菜。',
  'The plates sink into the table with a satisfied click!': '盘子随着一声满意的“咔嗒”沉入了桌面！',
  'The wine spills across the cloth. "Wine is only for guests who leave…"': '葡萄酒洒满了桌布。“葡萄酒只倒给要离开的客人……”',
  'With a low rumble, a hidden compartment opens beneath the table. A magical symbol of violet fire floats up from inside.': '伴随一阵低沉的轰鸣，桌下的暗格打开了。一个紫色火焰组成的魔法符号从里面缓缓浮起。',
  'Memory — The Endless Banquet': '回忆 — 无尽盛宴',
  'Music, laughter, a hundred guests. The feast has lasted seven days.': '音乐、欢笑、上百位宾客。这场宴会已经持续了七天。',
  '"More," I say. "Bring more." The servants are exhausted.': '“还要，”我说，“再多端些来。”仆人们早已筋疲力尽。',
  'No one is allowed to leave my table. No one is allowed to leave me.': '谁都不许离开我的餐桌。谁都不许离开我。',
  'I filled every chair so I would never notice how empty I was.': '我把每张椅子都坐满，好让自己永远不会察觉内心有多空虚。',
  'This handwriting… I think I recognize it.': '这个笔迹……我想我认得。',
  'A banquet… But why does it feel like nobody has left this place?': '一场宴会……但为什么感觉没有人离开过这里？',
  'The food has not rotted. The candles have not burned down. Time itself seems to be waiting at the table.': '食物没有腐烂，蜡烛也没有燃尽。时间本身仿佛也在餐桌旁等待着。',

  // ── Lust ──
  'white rose': '白玫瑰', 'red rose': '红玫瑰', 'pink rose': '粉玫瑰', 'yellow rose': '黄玫瑰', 'blue rose': '蓝玫瑰',
  'This flower is already glowing.': '这朵花已经在发光了。',
  'All four blossoms blaze at once. The vines coiled around the fountain statue shiver… and release their hold.': '四朵花同时绽放出耀眼的光芒。缠绕在喷泉雕像上的藤蔓颤抖着……松开了。',
  "There's a rose in the statue's hands. Several, actually…": '雕像手中有一朵玫瑰。不，其实有好几朵……',
  'The blossoms dim all at once. Petals fall like ash.': '花朵一下子全都黯淡了，花瓣像灰烬一样飘落。',
  "Wrong order… The fountain's inscription might tell me the right one.": '顺序错了……喷泉上的铭文也许能告诉我正确的顺序。',
  'Reach for the rose': '伸手去拿玫瑰',
  'Read the fountain inscription': '阅读喷泉铭文',
  "Vines coil tightly around the statue's hands, hiding something purple. An inscription circles the basin:": '藤蔓紧紧缠住雕像的双手，遮住了某个紫色的东西。水池边环刻着一段铭文：',
  '"When the moon rises, blood is spilled. The sun forgives. The sea forgets."': '“月亮升起时，鲜血流淌。太阳宽恕。大海遗忘。”',
  'Moon, blood, sun, sea… The glowing flowers in this garden have those colours.': '月亮、鲜血、太阳、大海……这座花园里发光的花朵正好是这些颜色。',
  'Three Roses': '三朵玫瑰',
  "Three purple roses rest in the statue's hands. Only one is real.": '雕像手中放着三朵紫色玫瑰。只有一朵是真的。',
  'A flawless rose that glows from within. Its stem is perfectly smooth.': '一朵从内而外发光的完美玫瑰。它的花茎光滑无瑕。',
  'A small, ordinary rose. Its stem is covered in sharp thorns.': '一朵小小的、普通的玫瑰。它的花茎上长满了尖刺。',
  'A heavy, perfumed rose. Its petals are already blackening at the edges.': '一朵沉甸甸、香气浓郁的玫瑰。它的花瓣边缘已经开始发黑。',
  'The thorns prick your finger — and the rose blooms with light.': '尖刺扎到了你的手指——玫瑰随即绽放出光芒。',
  'The false rose crumbles to ash. The vines snap shut — the flower sequence must be repeated.': '假玫瑰化为灰烬。藤蔓猛地合拢——必须重新点亮花朵。',
  'The vines curl back around the statue. The glowing flowers fade.': '藤蔓重新缠回雕像上，发光的花朵也渐渐暗了下去。',
  'A rose that only looks perfect… is not real. The vanity mirror said something about that.': '只是看起来完美的玫瑰……不是真的。梳妆镜上好像写过这件事。',
  'The real purple rose releases a wave of soft magical light. Every flower in the conservatory opens at once.': '真正的紫玫瑰散发出一阵柔和的魔法光芒，温室里的每一朵花同时绽放。',
  'Memory — The Garden': '回忆 — 花园',
  'I am small, kneeling in the soil beside my mother. We are planting roses.': '我还很小，跪在母亲身边的泥土里。我们在种玫瑰。',
  '"Love is like a rose," she says. "If it has no thorns, it isn\'t real."': '“爱就像玫瑰，”她说，“没有刺的，就不是真的。”',
  'Years later I fill this garden with suitors and flattery. None of it has thorns.': '多年以后，我让这座花园挤满了追求者与奉承。没有一样是带刺的。',
  'I wanted to be adored. I forgot how to love.': '我渴望被爱慕，却忘了该如何去爱。',
  'Look into the vanity mirror': '看向梳妆镜',
  'Words are written across the glass in faded rouge:': '镜面上用褪色的胭脂写着一行字：',
  '"Lies bloom without thorns. A love that is real always pricks."': '“谎言开花不带刺。真正的爱总会扎人。”',
  'I remember… There was always a purple rose in this garden.': '我想起来了……这座花园里一直都有一朵紫色的玫瑰。',
  'Five strange blossoms glow among the roses: white as the moon, red as blood, gold as the sun, blue as the sea… and one pale pink.': '玫瑰丛中有五朵奇异的花在发光：白如月亮、红如鲜血、金如太阳、蓝如大海……还有一朵淡粉色的。',
  'These flowers… They are beautiful. Especially the purple roses.': '这些花……真美。尤其是那些紫色的玫瑰。',

  // ── Wrath ──
  'eastern brazier': '东侧火盆', 'western brazier': '西侧火盆', 'great furnace': '大熔炉',
  'Read the scorched tablet': '阅读烧焦的石碑',
  '"To wake the forge, kindle the channels as anger is born: first the cold spark of the east, then the hot word of the west, and last the heart that burns them all."': '“若要唤醒熔炉，就照怒火诞生的顺序点燃火道：先是东方冰冷的火星，再是西方滚烫的话语，最后是燃尽一切的核心。”',
  '"Then measure the flow: Ember three. Ash one. Blaze four. Too much, and the forge devours itself."': '“然后调节流量：余烬三，灰烬一，烈焰四。过多的话，熔炉会吞噬自己。”',
  'It already burns with violet light.': '它已经燃着紫色的火焰了。',
  'All three channels roar to life. Violet energy streams toward the broken engine in the centre of the forge.': '三条火道同时轰然燃起。紫色的能量奔向熔炉中央那台损坏的机器。',
  'Now the engine itself — I have to set the flow.': '现在轮到机器本身了——我得调节流量。',
  'The flames gutter and die back to sullen red. The mechanism resets.': '火焰摇曳着，退回了暗沉的红色。机关重置了。',
  'Wrong order. East, then west, then the heart.': '顺序错了。先东，再西，最后是核心。',
  'There must be an order. Something in this room might explain it.': '一定有个顺序。这个房间里也许有东西能说明。',
  'Adjust the arcane engine': '调整奥术机器',
  'Cracked runes circle the floor around a dead mechanism. Three empty channels lead into it.': '破裂的符文环绕着地上一台停止运转的机关。三条空荡荡的火道通向它。',
  'The channels need power before this will do anything.': '火道得先有能量，这台机器才会有反应。',
  'The Arcane Engine': '奥术机器',
  'Set the flow of each channel, then ignite the furnace.': '设定每条火道的流量，然后点燃熔炉。',
  'Ember': '余烬', 'Ash': '灰烬', 'Blaze': '烈焰',
  'Ignite the furnace': '点燃熔炉',
  'The engine hums. Energy flows evenly through every channel.': '机器嗡嗡作响，能量平稳地流过每一条火道。',
  'Too much! The furnace coughs violently and the dials snap back.': '太多了！熔炉剧烈地喷出火来，刻度盘全部弹回原位。',
  'Too weak — the flame sputters and the dials snap back.': '太弱了——火焰噼啪几下就熄了，刻度盘全部弹回原位。',
  "The forge breathes in — and the castle's magical energy rushes back through the walls like a heartbeat.": '熔炉深深吸了一口气——城堡的魔力像心跳一样，重新涌过每一面墙壁。',
  'Memory — The Night of Fury': '回忆 — 愤怒之夜',
  'A woman at the gate, wrapped in grey, asks me for a single rose.': '一个裹着灰袍的女人站在门口，向我讨一朵玫瑰。',
  'I refuse. She asks again. I scream at her until the windows shake.': '我拒绝了。她又问了一次。我对她尖叫，直到窗户都在震动。',
  "My rage pours into the forge. The castle's magic twists and burns violet.": '我的怒火涌入熔炉。城堡的魔力扭曲着，燃成了紫色。',
  'The magic became unstable that night. Because of me.': '就在那一夜，魔力变得不再稳定。都是因为我。',
  "I remember this machine… It was used to control the castle's magic.": '我记得这台机器……它是用来控制城堡魔力的。',
  'What happened here? Everything looks destroyed.': '这里发生了什么？一切看起来都被毁了。',
  'Three braziers burn a sullen red: one to the west, one to the east, and the great furnace at the heart of the forge.': '三个火盆燃着暗沉的红光：一个在西边，一个在东边，还有熔炉中心的大熔炉。',

  // ── Sloth ──
  'Read the open diary': '阅读摊开的日记',
  '"The great clock has stopped. I pulled out its heart, its weight and its hand and hid them about the room. Let time wait for me."': '“大钟停了。我拔出了它的心脏、它的重锤和它的指针，藏在房间各处。就让时间等着我吧。”',
  '"If anyone wishes to wake it: first the heart that turns, then the weight that keeps the rhythm, and only then may a hand move."': '“如果有人想唤醒它：先放会转动的心脏，再放维持节奏的重锤，最后指针才能转动。”',
  'Look at the fallen portrait': '查看倒下的肖像',
  'A portrait of a sleeping girl in violet, the paint cracked. Words are scratched into the frame:': '一幅紫衣少女沉睡的肖像，颜料已经龟裂。画框上刻着几个字：',
  '"At a quarter past seven, I closed my eyes and let the world go on without me."': '“七点一刻，我闭上了眼睛，让这个世界在没有我的情况下继续运转。”',
  'Behind a row of unread books, something glints.': '一排没读过的书后面，有东西在闪光。',
  'A brass gear… the heart of a clock.': '一个黄铜齿轮……时钟的心脏。',
  'Check the bed': '查看床铺',
  'A white cat sleeps on the pillow and does not stir. Beneath the blanket, something long and thin…': '一只白猫睡在枕头上，一动也不动。毯子底下，有个细长的东西……',
  "The clock's missing hand. Sorry, kitty.": '是时钟丢失的指针。对不起啦，小猫。',
  'Examine the hourglass': '查看沙漏',
  'The sand in the great hourglass has stopped mid-fall. Tangled in its brass frame hangs a silver weight.': '巨大沙漏里的沙子停在了半空中。黄铜框架上缠着一个银色的重锤。',
  'A pendulum. This must belong to the big clock.': '一个钟摆。这一定是那座大钟的。',
  'Examine the stopped clock': '查看停止的大钟',
  'Its heart, its weight and one of its hands are gone.': '它的心脏、重锤和一根指针都不见了。',
  'I still need to find the rest of the pieces in this room.': '我还需要在这个房间里找到剩下的零件。',
  'Someone took this clock apart on purpose. The pieces must be hidden here somewhere.': '有人故意把这座钟拆开了。零件一定就藏在这里的某个地方。',
  'The Great Clock': '大钟',
  'Place the components into the clock in the correct order.': '按正确的顺序把零件装进大钟。',
  "It won't fit. The heart that turns must go in first.": '装不进去。会转动的心脏必须最先放进去。',
  "The pieces jam and pop back out. Remember the diary's order.": '零件卡住，又弹了出来。记住日记里写的顺序。',
  'The mechanism is whole. Set the hands to the hour the clock stopped — then wind it.': '机芯已经完整了。把指针拨到大钟停下的时刻——然后上发条。',
  'Hour +1': '时针 +1', 'Minutes +15': '分针 +15', 'Wind the clock': '给大钟上发条',
  'Tick… tock… The pendulum swings. Time moves again.': '嘀……嗒……钟摆摆动起来。时间重新流动了。',
  "The clock shudders and stops. That isn't the hour she fell asleep.": '大钟颤了一下又停了。那不是她入睡的时刻。',
  'The clock shudders and stops. When did it stop? Something in this room may say.': '大钟颤了一下又停了。它是什么时候停下的？这个房间里也许有线索。',
  'The great clock begins to tick. Across the room, the sleeping plants stir — and burst into bloom.': '大钟开始滴答作响。房间各处，沉睡的植物苏醒过来——纷纷绽放。',
  'Memory — The Long Sleep': '回忆 — 漫长的沉睡',
  'The castle is crumbling. The servants beg me to act, to fix what I broke.': '城堡正在崩塌。仆人们恳求我采取行动，去修补我弄坏的一切。',
  'I am so tired. Of the guilt. Of the whispers. Of myself.': '我好累。厌倦了内疚，厌倦了那些窃窃私语，也厌倦了我自己。',
  'I stop the clock, lie down, and decide to let the world go on without me.': '我停下了大钟，躺了下来，决定让世界在没有我的情况下继续运转。',
  'I abandoned this sanctuary — and everyone in it — because waking up was too hard.': '我抛弃了这座圣所——还有这里的每一个人——只因为醒来太难了。',
  'Time has stopped… How long has this place been asleep?': '时间停止了……这个地方已经沉睡了多久？',
  'Why is everything so quiet here?': '这里为什么这么安静？',
  'A great clock looms over the room, its hands frozen. Even the cat on the bed does not breathe.': '一座巨大的钟俯视着整个房间，指针凝固不动。连床上的猫都没有呼吸。',

  // ── Chapel & ending ──
  'Place the seven seals on the altar': '把七枚封印放上祭坛',
  'Place all seven Cursed Seals into the altar?': '要把七枚诅咒之印全部放入祭坛吗？',
  'Place the seals': '放入封印',
  'Not yet': '还不要',
  'I remember this place… I remember everything now.': '我记得这个地方……我现在想起一切了。',
  'Memory — The Truth': '回忆 — 真相',
  'This chapel. My chapel. I was crowned here, and I was cursed here.': '这座礼拜堂。我的礼拜堂。我在这里加冕，也在这里被诅咒。',
  'I am Evelyn, last Lady of the Violet Castle. This was my home.': '我是伊芙琳，紫罗兰城堡的最后一位女主人。这里曾是我的家。',
  'The witch at the gate gave me one last chance: a single rose, freely given. I refused.': '门口的女巫给了我最后一次机会：心甘情愿地送出一朵玫瑰。我拒绝了。',
  '"Then keep everything you love, forever," she said, "and forget why it was never enough."': '“那就把你爱的一切永远留着吧，”她说，“然后忘记为什么这一切从来都不够。”',
  'Pride. Greed. Envy. Gluttony. Lust. Wrath. Sloth. Seven rooms… seven pieces of who I chose to be.': '傲慢、贪婪、嫉妒、暴食、色欲、暴怒、怠惰。七个房间……是我选择成为的那个人的七个碎片。',
  'The curse did not trap me here. I trapped myself — and forgot, so I would never have to face it.': '困住我的不是诅咒。是我困住了自己——然后选择遗忘，好让自己永远不必面对。',
  'No more forgetting. The altar is waiting.': '不再遗忘了。祭坛在等着我。',
  'Evelyn raises the seven Cursed Seals. They slip from her hands and circle the altar.': '伊芙琳举起七枚诅咒之印。它们从她手中滑出，环绕着祭坛旋转。',
  "These were the worst parts of me. But they are still mine. I won't lock them away again.": '这些是我最糟糕的部分。但它们仍然属于我。我不会再把它们锁起来了。',
  'The seals sink into the altar one by one. The violet magic in the air begins to thin… then disappear.': '封印一枚接一枚沉入祭坛。空气中的紫色魔力开始变淡……然后消失了。',
  'The curse is broken.': '诅咒解除了。',
  'Colour seeps back into the stone. Candles burn gold instead of violet. Far above, the castle stretches like something waking from a long, long dream.': '色彩重新渗回石头里。烛火不再是紫色，而是金色。在高处，整座城堡舒展开来，像是从一场漫长、漫长的梦中醒来。',
  'In the Grand Hall, the great purple rose blooms again.': '在大殿里，那朵巨大的紫玫瑰再次盛开了。',
  'I cannot change my past, but I can choose what happens next.': '我无法改变过去，但我可以选择接下来会发生什么。'
};

// lines with changing parts
const ROMAN_ZH = { I: '一', II: '二', III: '三', IV: '四', V: '五' };
const ZH_RX = [
  [/^The (.+) Seal hums softly in Evelyn's hands\. The way back to the Grand Hall is open\.$/, m => `${T(m[1])}之印在伊芙琳手中轻轻嗡鸣。回大殿的路已经打开了。`],
  [/^The (.+) door is bound in chains of violet light\. It won't open… not yet\.$/, m => `${T(m[1])}之门被紫色光芒的锁链缠绕着。它打不开……现在还不行。`],
  [/^The (.+) door is still sealed\. The doors seem to open one at a time — in an order I chose long ago\.$/, m => `${T(m[1])}之门仍被封印着。这些门似乎要按顺序一扇一扇打开——那是我很久以前定下的顺序。`],
  [/^(.+)… I'm not ready for that one yet\.$/, m => `${T(m[1])}……我还没准备好面对那里。`],
  [/^(\d) of the seven petals glow now\. (\d) still sleep in the dark\.$/, m => `七片花瓣中已有 ${m[1]} 片亮起。还有 ${m[2]} 片沉睡在黑暗中。`],
  [/^"(.+)" — columns of numbers\. Gold, gold and more gold\.$/, m => `“${T(m[1])}”——满页都是数字。黄金、黄金，还是黄金。`],
  [/^Course (I|II|III|IV|V) feels wrong\. (.+)$/, m => `第${ROMAN_ZH[m[1]]}道菜好像不对。${T(m[2])}`],
  [/^Touch the (.+)$/, m => `触碰${T(m[1])}`],
  [/^The (.+) opens and glows\.$/, m => `${T(m[1])}绽放出光芒。`],
  [/^Kindle the (.+)$/, m => `点燃${T(m[1])}`],
  [/^The (.+) flares violet\.$/, m => `${T(m[1])}燃起了紫色的火焰。`],
  [/^The great clock is missing its parts\. (.+)$/, m => `大钟缺少零件。${T(m[1])}`],
  [/^You carry (\d) of 3\.$/, m => `你身上已有 ${m[1]} 个，共需 3 个。`],
  [/^Obtained: (.+)$/, m => `获得：${T(m[1])}`],
  [/^The (.+) Seal$/, m => `${T(m[1])}之印`],
  [/^Continue\s+·\s+(\d)\/7 seals$/, m => `继续游戏  ·  ${m[1]}/7 枚封印`],
  [/^Time in the castle: (\d+)m (\d+)s$/, m => `在城堡中度过的时间：${m[1]} 分 ${m[2]} 秒`]
];

/** Translate one English line into the current language. */
function T(s) {
  if (LANG === 'en' || s == null) return s;
  const str = String(s);
  const lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
  let core = str.trim();
  if (!core) return str;
  let star = '';
  if (core.startsWith('*')) { star = '*'; core = core.slice(1); }
  let out = ZH[core];
  if (out == null) for (const [rx, fn] of ZH_RX) { const m = core.match(rx); if (m) { out = fn(m); break; } }
  if (out == null) {
    // leading ornament / emoji (e.g. "❧ ", "🗝 ", "🍞 ")
    const m = core.match(/^([^A-Za-z0-9"'(一-鿿]+\s+)(.+)$/);
    if (m) { const inner = T(m[2]); if (inner !== m[2]) out = m[1] + inner; }
  }
  if (out == null) {
    if (/[A-Za-z]{2,}/.test(core) && !/[一-鿿]/.test(core) && !/^[IVX]+$/.test(core)) I18N_MISSES.add(core);
    return str;
  }
  return lead + star + out + trail;
}

// ── Translate text the game writes into the page ──────────────
const I18N_NODES = new WeakMap();
const I18N_SKIP = '#dlg-text, #flash-body, #lang-switch, script, style, canvas';
function i18nNode(node) {
  if (node.nodeType !== 3) return;
  const p = node.parentElement;
  if (!p || p.closest(I18N_SKIP)) return;
  const cur = node.nodeValue;
  const rec = I18N_NODES.get(node);
  if (rec && cur === rec.out) return;            // our own output
  const en = rec && rec.out === cur ? rec.en : cur;
  const out = T(en);
  I18N_NODES.set(node, { en, out });
  if (out !== cur) node.nodeValue = out;
}
function i18nWalk(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) i18nNode(n);
}
/** Re-apply the language to every text node (on a language switch). */
function i18nRefresh() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const p = n.parentElement;
    if (!p || p.closest(I18N_SKIP)) continue;
    const rec = I18N_NODES.get(n);
    const en = rec ? rec.en : n.nodeValue;
    const out = T(en);
    I18N_NODES.set(n, { en, out });
    if (n.nodeValue !== out) n.nodeValue = out;
  }
}
new MutationObserver(muts => {
  for (const m of muts) {
    if (m.type === 'characterData') i18nNode(m.target);
    else m.addedNodes.forEach(n => n.nodeType === 3 ? i18nNode(n) : n.nodeType === 1 && i18nWalk(n));
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true });

/** Help texts that mix words with key caps. */
function applyLangStatic() {
  const touch = typeof IS_TOUCH !== 'undefined' && IS_TOUCH;
  const zh = LANG === 'zh';
  document.documentElement.lang = zh ? 'zh-Hans' : 'en';
  document.title = zh ? '紫罗兰的诅咒 · The Violet Curse' : 'The Violet Curse';
  document.body.classList.toggle('lang-zh', zh);
  const keys = document.querySelector('#title .keys');
  const ctr = $('controls');
  if (touch) {
    keys.innerHTML = zh ? '拖动方向盘移动 · 点击 <kbd>E</kbd> 互动 · 点击屏幕继续对话' : 'Drag the pad to move · Tap <kbd>E</kbd> to interact · Tap to continue';
    ctr.innerHTML = zh
      ? '<div>拖动<b>方向盘</b>移动 · 点击 <kbd>E</kbd> 互动</div><div>点击屏幕继续对话</div><div class="dim">闪闪发光的地方可以查看。</div>'
      : '<div>Drag the <b>pad</b> to move · tap <kbd>E</kbd> to interact</div><div>Tap the screen to continue dialogue</div><div class="dim">Glowing sparkles mark things worth examining.</div>';
    $('flash-next').textContent = zh ? '点击屏幕，继续回忆……' : 'tap to remember…';
  } else {
    keys.innerHTML = zh
      ? '移动 <kbd>WASD</kbd> / <kbd>方向键</kbd> · 互动 <kbd>E</kbd> · 继续 <kbd>空格</kbd> 或点击'
      : 'Move <kbd>WASD</kbd> / <kbd>Arrows</kbd> · Interact <kbd>E</kbd> · Continue <kbd>Space</kbd> or click';
    ctr.innerHTML = zh
      ? '<div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 或 <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> 移动</div><div><kbd>E</kbd> 互动 &nbsp;·&nbsp; <kbd>E</kbd> / <kbd>空格</kbd> / 点击 — 继续对话</div><div class="dim">闪闪发光的地方可以查看。</div>'
      : '<div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> move</div><div><kbd>E</kbd> interact &nbsp;·&nbsp; <kbd>E</kbd> / <kbd>Space</kbd> / click — continue dialogue</div><div class="dim">Glowing sparkles mark things worth examining.</div>';
    $('flash-next').textContent = zh ? '按 E 或点击，继续回忆……' : 'press E or click to remember…';
  }
  document.querySelectorAll('#lang-switch button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
}

function setLang(l) {
  LANG = l === 'zh' ? 'zh' : 'en';
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* storage unavailable */ }
  applyLangStatic();
  i18nRefresh();
}
