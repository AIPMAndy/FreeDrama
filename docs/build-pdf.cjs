const fs=require('node:fs');
const pages=[
  {
    "n": "01",
    "k": "START HERE",
    "title": "从剪辑师到 AI 短剧制片人",
    "lead": "先做一集能验收的样片，再决定是否扩张。",
    "blocks": [
      [
        "先验证什么",
        "选择一个原创低成本悬疑故事：两名以内主要角色、一处主场景、竖屏9:16、约30秒、5至7镜。角色、声音、道具与授权先锁定。"
      ],
      [
        "最小生产闭环",
        "Claude 写故事和分镜 → 固定参考图 → 视频模型逐镜生成 → Codex 整理素材和粗剪 → 人工验收 → 平台审核与反馈。"
      ],
      [
        "样片交付物",
        "剧本JSON、角色参考清单、逐镜提示词、实际素材路径、成本台账、SRT字幕、粗剪MP4、质检报告及授权记录。"
      ],
      [
        "四个不能省略的关口",
        "故事通过再生图；关键帧通过再生视频；预算达上限即暂停；成片与发行条件均核验后才投稿。"
      ]
    ]
  },
  {
    "n": "02",
    "k": "CLAUDE OPUS 5.5",
    "title": "让 Claude 做总编剧与导演",
    "lead": "官方发布时间：2026-09-22。擅长长程文字与复杂任务。",
    "blocks": [
      [
        "第一轮：故事与商业约束",
        "提出三条原创故事，按角色数、场景数、冲突清晰度和制作难度比较。输出一条推荐与淘汰理由。先审故事，不直接生产整季。"
      ],
      [
        "第二轮：锁定连续性",
        "为每个角色定义 ID、面貌、服装、声音、随身道具；为场景定义 ID、光源、空间方向。逐集维护发生过的事件和未解决的悬念。"
      ],
      [
        "复制给 Claude 的提示词",
        "你是原创短剧总编剧兼导演。先设计30秒竖屏样片，最多2个角色、1个场景。首3秒建立冲突，结尾留悬念。输出人物圣经、镜头时长、画面、运镜、台词、参考图需求与失败风险。逐镜检查可生成性、人物一致性、台词时长及授权。最终只输出 FreeDrama 项目 JSON，shots 中包含 sec、visual、camera、line、status，status 为 todo。"
      ],
      [
        "验收",
        "所有镜头秒数合计接近目标；角色和道具不漂移；每镜一个主要动作；无未授权改编。人工批准后导入工作台。"
      ]
    ]
  },
  {
    "n": "03",
    "k": "CODEX GPT-6.3 ASTRA",
    "title": "让 Codex 做技术制片人与质检员",
    "lead": "官方发布时间：2026-12-11。在可用入口选择 GPT-6.3 Astra。",
    "blocks": [
      [
        "工程目录",
        "project.json、media/、refs/、renders/、reports/。不把 API 密钥、合同和私有素材提交到公开仓库。先检查文件和实际模型能力。"
      ],
      [
        "复制给 Codex 的提示词",
        "接管当前短剧工程，读取 FreeDrama 导出的 timeline JSON。验证素材路径、时间轴、分辨率、音轨、预算和授权记录。先用两段测试镜头验证 tools/render.py，再用真实素材合成 MP4。缺文件就列出，不伪造。禁止未经确认调用付费 API 或发布。"
      ],
      [
        "执行与复审",
        "在仓库根目录执行：python3 tools/render.py episode-timeline.json --assets ./media --output ./rough.mp4。用 ffprobe 验证分辨率、时长和音轨；支持视频输入的入口可让 Astra 看听成片，按时间点列问题。否则抽帧与音轨检查，明确盲区。"
      ],
      [
        "修复闭环",
        "问题写入 reports/qc.md：时间点、预期、实际、严重级别、修复方法、复验结果。只重做失败镜头。输出新旧文件及成本差异。"
      ]
    ]
  },
  {
    "n": "04",
    "k": "VIDEO MODEL BENCH",
    "title": "把视频模型当成可替换的工位",
    "lead": "官方能力不等于你的题材实测效果。",
    "blocks": [
      [
        "Seedance 2.5 / Flash",
        "官方教程列出最长30秒、多模态参考、首尾帧、编辑和延长等能力。先用短镜测试，核实具体接口、余额要求、素材限制及单次成本。"
      ],
      [
        "Runway Gen-4.5",
        "官方指南列出2至10秒生成及图生视频。对复杂运镜使用已批准的关键帧，提示词重点描述运动。"
      ],
      [
        "Veo 3.1",
        "参考图、首尾帧、声音、延长等功能因版本而异。先核验账号可用性、地区、配额和价格。"
      ],
      [
        "同题对照实验",
        "选3个镜头：人物近景、道具动作、情绪对话。固定相同的授权参考图和目标时长，每模型每镜最多2次。记录实付费用、耗时、人工修改分钟、最终可用秒数与失败原因。只按同质量可用秒成本选择，不按宣传排名选。"
      ]
    ]
  },
  {
    "n": "05",
    "k": "ECONOMICS & RELEASE",
    "title": "把利润、质量与合规做成闸门",
    "lead": "播放量不等于可结算收入。",
    "blocks": [
      [
        "统一成本口径",
        "现金成本 = 视频生成 + 图像 + 音频 + 工具 + 其他现金；总成本再加人工机会成本。可用秒成本 = 已记录实际成本 / 验收可用秒数。未知成本不填0。"
      ],
      [
        "样片示例（假设，不是报价）",
        "30秒样片，6镜，每镜最多2次，每次假设3元，视频预算36元；其他现金20元，2小时人工每小时50元，总成本156元。实际收入未确认，不能承诺回本。"
      ],
      [
        "发行核验",
        "红果与抖音：登录官方入口，核对主体、题材、备案审核、成片格式、授权和结算条款。2026-09-01生效的微短剧发展管理办法第34条涉及每集明显位置的 AI 标识。"
      ],
      [
        "放大规则",
        "样片人工验收、预算记录完整、授权及平台资格明确后才扩张。首批真实观众反馈、咨询或可结算收入形成证据，再调整题材和投入。"
      ]
    ]
  },
  {
    "n": "06",
    "k": "EVIDENCE & NEXT STEP",
    "title": "官方来源与工作台入口",
    "lead": "核验日期：2026-12-14。模型、价格、地区及平台规则可能变化。",
    "blocks": [
      [
        "官方资料",
        "Anthropic：anthropic.com/claude-opus-5-5\nOpenAI：learn.chatgpt.com/docs/whats-new/gpt-63-astra\n火山方舟：docs.volcengine.com/docs/ark/seedance-2-5"
      ],
      [
        "视频生成与法规",
        "Runway：help.runwayml.com（Gen-4.5 指南）\nGoogle Cloud：docs.cloud.google.com（Veo 3.1）\n广电总局：nrta.gov.cn（2026年7月31日发布第16号令）"
      ],
      [
        "立即使用",
        "GitHub：github.com/AIPMAndy/FreeDrama\n网站：aipmandy.github.io/FreeDrama/（需启用 Pages）\n双模型实验室：workflow.html；制作台：studio.html"
      ],
      [
        "星觉科技 · AI 酋长 Andy",
        "微信：AIPMAndy\n个人官网：https://metaver.vip/\n公司官网：https://www.a6no1.cn/"
      ]
    ]
  },
  {
    "n": "07",
    "k": "PRODUCTION CONTROL",
    "title": "用生产队列管理每一镜",
    "lead": "v0.4 新增：依赖、预算、重试、质检与工程交接。",
    "blocks": [
      [
        "先冻结项目",
        "在制作台保存项目 JSON，进入生产队列创建批次。设置现金上限、关键帧和视频单次预留金额、尝试上限。分镜快照不覆盖原项目。"
      ],
      [
        "开始与结算",
        "关键帧批准后才可开始视频。开始任务先预留预算，批准或失败时必须登记实际生成费用；确实免费才填0。超预算禁止开启新生成任务。"
      ],
      [
        "失败与质检",
        "人工查看真实视频，批准必须登记依据。质检拒绝后视频重新进入待返工状态，旧费用保留。重试达上限停止。人工成本另算。"
      ],
      [
        "交给 Codex / Claude",
        "导出 Agent 交接包 JSON，交给模型读取可执行任务及预算。全部镜头人工批准后导出审定时间轴，使用现有 FFmpeg 工具合成粗剪。模型调用仍需明确授权。"
      ]
    ]
  }
];
function makePDF(pages){
  const objects=[null],add=s=>(objects.push(s),objects.length-1),hex=s=>Array.from(String(s)).map(c=>{const n=c.codePointAt(0);return n<=65535?n.toString(16).padStart(4,"0"):"003f"}).join("").toUpperCase();
  const root=add(""),pg=add(""),f1=add("<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [4 0 R] >>");
  add("<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 0 >> /FontDescriptor 5 0 R /DW 1000 >>");
  add("<< /Type /FontDescriptor /FontName /STSong-Light /Flags 6 /FontBBox [-25 -254 1000 880] /ItalicAngle 0 /Ascent 880 /Descent -120 /CapHeight 880 /StemV 90 >>");
  const f2=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"),f3=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"),ids=[];
  const clean=s=>String(s).replace(/·/g," / ").replace(/→/g," > ");
  const literal=s=>"("+s.replace(/[()\\]/g,"\\$&")+")";
  const w=c=>c.charCodeAt(0)>=128?1:(/[MW@%]/.test(c)?.96:/[ilI.,:;!| ']/.test(c)?.32:.66);
  const wrap=(s,max)=>clean(s).split("\n").flatMap(line=>{let rows=[],t="",n=0;for(const c of line){const cw=w(c);if(n+cw>max&&t){rows.push(t);t="";n=0}t+=c;n+=cw}rows.push(t);return rows});
  for(const p of pages){
    let stream="q 0.969 0.973 0.957 rg 0 0 595 842 re f Q\nq 0.075 0.161 0.133 rg 0 680 595 162 re f Q\n";
    const txt=(s,x,y,size,color="0.11 0.16 0.15",bold=false)=>{let runs=clean(s).match(/[\x20-\x7e]+|[^\x20-\x7e]+/g)||[];stream+=`${color} rg BT 1 0 0 1 ${x} ${y} Tm `;for(const r of runs){const ascii=/^[\x20-\x7e]+$/.test(r);stream+=`/${ascii?(bold?"F2":"F3"):"F1"} ${size} Tf ${ascii?literal(r):"<"+hex(r)+">"} Tj `}stream+="ET\n"};
    txt("FREEDRAMA  /  FIELD GUIDE  /  2026.12",42,807,10,"0.76 0.87 0.77",true);
    txt(`${p.n} / ${p.k}`,42,778,10,"0.76 0.87 0.77",true);
    txt(p.title,42,738,25,"1 1 1",true);
    for(const [i,line] of wrap(p.lead,41).entries())txt(line,42,708-i*17,12,"0.87 0.92 0.87");
    let y=645;
    for(const [h,b] of p.blocks){
      stream+=`0.67 0.34 0.2 rg 42 ${y-3} 4 17 re f\n`;txt(h,54,y,17,"0.08 0.28 0.21",true);y-=29;
      for(const line of wrap(b,36)){txt(line,42,y,13.2);y-=22}
      y-=26;
    }
    if(y<75)throw Error("Manual overflow "+p.n+" y="+y);
    stream+="0.77 0.81 0.77 RG 42 64 m 553 64 l S\n";
    txt("星觉科技 / AI 酋长 Andy  |  微信 AIPMAndy",42,45,10,"0.24 0.35 0.31");
    txt("metaver.vip  /  www.a6no1.cn",42,28,10,"0.24 0.35 0.31",true);
    txt(p.n+" / "+String(pages.length).padStart(2,"0"),514,28,10,"0.24 0.35 0.31",true);
    const c=add(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);ids.push(add(`<< /Type /Page /Parent ${pg} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${c} 0 R >>`));
  }
  objects[root]=`<< /Type /Catalog /Pages ${pg} 0 R >>`;
  objects[pg]=`<< /Type /Pages /Count ${ids.length} /Kids [${ids.map(id=>id+" 0 R").join(" ")}] >>`;
  let pdf="%PDF-1.4\n",offsets=[0];for(let i=1;i<objects.length;i++){offsets[i]=pdf.length;pdf+=`${i} 0 obj\n${objects[i]}\nendobj\n`};
  const off=pdf.length;pdf+=`xref\n0 ${objects.length}\n0000000000 65535 f \n`+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objects.length} /Root ${root} 0 R >>\nstartxref\n${off}\n%%EOF\n`;
  if(!/^[\x00-\x7f]*$/.test(pdf))throw Error("non-ASCII PDF");
  return pdf;
}
fs.writeFileSync(require('node:path').join(__dirname,'manual.pdf'),makePDF(pages),'ascii');
