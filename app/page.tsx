"use client";

import { useState, useEffect } from "react";

// 类型定义
interface InvestmentCard {
  id: string;
  title: string;
  summary: string;
  sourceUrl: string;
  theme: string;
  targets: string;
  infoType: "事件型" | "趋势型" | "情绪型";
  importance: "高" | "中" | "低";
  inspiration: string;
  followUp: string;
  watchList: "多" | "空" | "待观察" | null;
  review: {
    isAccurate: boolean | null;
    isWorthkeeping: boolean | null;
  };
  createdAt: string;
}

// 行业/主题关键词映射
const INDUSTRY_MAP: Record<string, { theme: string; targets: string[]; keywords: string[] }> = {
  "半导体": { theme: "半导体", targets: ["中芯国际", "华虹半导体", "北方华创", "韦尔股份"], keywords: ["芯片", "半导体", "晶圆", "先进制程", "光刻机", "设备", "材料", "封装", "测试"] },
  "新能源车": { theme: "新能源车", targets: ["比亚迪", "宁德时代", "特斯拉", "蔚来", "小鹏"], keywords: ["新能源车", "电动汽车", "电动车", "锂电池", "动力电池", "充电桩", "智驾", "自动驾驶"] },
  "AI": { theme: "AI产业链", targets: ["英伟达", "微软", "谷歌", "百度", "阿里"], keywords: ["ai", "人工智能", "大模型", "llm", "gpt", "chatgpt", "openai", "机器学习", "算法"] },
  "消费": { theme: "消费", targets: ["茅台", "五粮液", "泸州老窖", "山西汾酒", "海天味业"], keywords: ["消费", "白酒", "食品", "饮料", "家电", "零售", "餐饮", "旅游", "酒店", "航空"] },
  "医药": { theme: "医药医疗", targets: ["恒瑞医药", "药明康德", "迈瑞医疗", "爱尔眼科", "片仔癀"], keywords: ["医药", "医疗", "创新药", "仿制药", "疫苗", "医疗器械", "中药", "生物医药", "cxo"] },
  "金融": { theme: "金融", targets: ["中国平安", "招商银行", "宁波银行", "东方财富", "同花顺"], keywords: ["银行", "保险", "券商", "信托", "理财", "基金", "资本市场", "a股", "ipo"] },
  "房地产": { theme: "房地产", targets: ["万科A", "保利地产", "招商蛇口", "华润置地", "龙湖集团"], keywords: ["房地产", "地产", "购房", "房贷", "限购", "土拍", "新开工", "竣工", "库存"] },
  "新能源": { theme: "新能源", targets: ["隆基绿能", "通威股份", "阳光电源", "金风科技", "三峡能源"], keywords: ["光伏", "风电", "储能", "氢能", "绿电", "可再生能源"] },
  "互联网": { theme: "互联网平台", targets: ["腾讯控股", "阿里巴巴", "美团", "拼多多", "字节跳动"], keywords: ["互联网", "平台", "电商", "社交", "游戏", "广告", "云计算", "saas", "流量"] },
  "高端制造": { theme: "高端制造", targets: ["工业富联", "海康威视", "中航沈飞", "中国船舶", "三一重工"], keywords: ["制造", "工业", "机器人", "数控", "自动化", "军工", "航天", "航空", "工程机械"] },
};

// 信息类型判断
function analyzeInfoType(title: string, summary: string): "事件型" | "趋势型" | "情绪型" {
  const text = (title + " " + summary).toLowerCase();
  const eventKeywords = ["发布", "宣布", "财报", "季报", "年报", "业绩", "签约", "合作", "收购", "并购", "重组", "上市", "退市", "融资", "定增", "减持", "增持", "回购", "分红", "送转", "配股", "涨停", "跌停", "停牌", "复牌", "被查", "处罚", "整改", "突破", "成功", "首款", "首台", "投产", "量产", "开工", "竣工", "中标", "订单"];
  const trendKeywords = ["趋势", "预测", "预期", "展望", "预计", "判断", "分析", "研究", "称", "指出", "认为", "未来", "长期", "短期", "周期", "拐点", "景气", "复苏", "承压", "下行", "上行"];
  const sentimentKeywords = ["恐慌", "乐观", "担忧", "谨慎", "信心", "情绪", "市场", "投资者", "机构", "资金", "流入", "流出", "抢筹", "抛售", "观望", "热议", "刷屏", "爆火", "遇冷", "火爆"];

  let eventScore = 0, trendScore = 0, sentimentScore = 0;
  eventKeywords.forEach(k => { if (text.includes(k)) eventScore++; });
  trendKeywords.forEach(k => { if (text.includes(k)) trendScore++; });
  sentimentKeywords.forEach(k => { if (text.includes(k)) sentimentScore++; });

  if (eventScore >= trendScore && eventScore >= sentimentScore) return "事件型";
  if (trendScore >= eventScore && trendScore >= sentimentScore) return "趋势型";
  return "情绪型";
}

// 重要性判断
function analyzeImportance(title: string, summary: string, infoType: "事件型" | "趋势型" | "情绪型"): "高" | "中" | "低" {
  const text = (title + " " + summary).toLowerCase();
  const highPriority = ["财报", "业绩", "大幅", "超预期", "低于预期", "亏损", "盈利", "定增", "收购", "并购", "重组", "政策", "监管", "加息", "降息", "关税", "制裁", "禁令", "突破", "首款", "革命", "全球", "中国", "国务院", "证监会", "央行"];
  const lowPriority = ["小幅", "波动", "震荡", "整理", "观望", "分化", "轮动"];

  let highScore = 0, lowScore = 0;
  highPriority.forEach(k => { if (text.includes(k)) highScore++; });
  lowPriority.forEach(k => { if (text.includes(k)) lowScore++; });

  if (infoType === "事件型") {
    if (highScore >= 2) return "高";
    if (lowScore >= 2) return "中";
    return "中";
  }
  if (highScore >= 2) return "高";
  if (lowScore >= 2) return "低";
  return "中";
}

// 提取主题和标的
function extractThemeAndTarget(title: string, summary: string) {
  const text = (title + " " + summary).toLowerCase();
  for (const [key, data] of Object.entries(INDUSTRY_MAP)) {
    for (const kw of data.keywords) {
      if (text.includes(kw)) {
        const companyMatch = title.match(/(比亚迪|宁德时代|茅台|腾讯|阿里|百度|美团|拼多多|中芯国际|华为|小米|苹果|微软|谷歌|英伟达|特斯拉|平安|招商银行|万科|保利|恒瑞|药明康德|迈瑞)/);
        const target = companyMatch ? companyMatch[0] : data.targets[0];
        return { theme: data.theme, targets: target };
      }
    }
  }
  return { theme: "综合", targets: "待定" };
}

// 生成专业启发点
function generateInspiration(theme: string, targets: string, infoType: "事件型" | "趋势型" | "情绪型", importance: "高" | "中" | "低"): string {
  const inspirations: Record<string, string[]> = {
    "半导体": [`关注${targets}产能利用率及良率变化，先进制程产能释放节奏是关键`, `对比历史扩产周期，本轮资本开支强度对供需格局的影响需持续跟踪`, `国产替代进程加速，需关注设备国产化率提升带来的供应链机会`],
    "新能源车": [`关注${targets}月度交付量及订单储备量，交付能力与订单匹配度是核心`, `对比同价位竞品定价策略，价格战是否导致盈利能力承压需重点观察`, `智能驾驶功能渗透率提升速度影响估值逻辑，需跟踪城市noa落地进度`],
    "AI": [`关注${targets}大模型迭代进展及商业化落地情况，付费转化率是关键指标`, `算力需求持续增长背景下，芯片供给瓶颈是否缓解影响产业链利润分配`, `AI应用层商业化进展加速，需关注垂直场景落地速度及客户付费意愿`],
    "消费": [`关注${targets}动销数据及渠道库存去化情况，批价走势反映需求强度`, `对比历年旺季表现，消费复苏节奏与居民消费意愿变化需持续跟踪`, `高端消费韧性较强，大众消费复苏力度决定行业整体弹性`],
    "医药": [`关注${targets}在研管线进展及临床数据揭盲时间节点，催化剂密集期值得关注`, `集采边际影响减弱，关注创新药放量节奏及国际化出海进展`, `CXO订单环比变化反映全球生物医药研发投入趋势，需关注产能利用率`],
    "金融": [`关注${targets}净息差走势及资产质量变化，不良生成率是核心指标`, `对比同业转型进展，轻资本业务占比提升速度影响估值重塑`, `政策宽松周期下，关注信用扩张节奏及实体经济融资需求回暖力度`],
    "房地产": [`关注${targets}销售回款及现金流状况，土拍市场情绪反映预期变化`, `政策持续放松效果需通过高频销售数据验证，关注核心城市去化率`, `融资白名单落地进度影响行业信用修复节奏，需跟踪银行放贷意愿`],
    "新能源": [`关注${targets}主材价格走势及供需平衡表变化，产能过剩程度决定盈利底`, `硅片/电池片环节竞争格局恶化，关注龙头成本优势及开工率变化`, `储能需求释放节奏加快，需关注配储时长及经济性改善情况`],
    "互联网": [`关注${targets}核心业务增速及利润率变化，降本增效持续性是关键`, `监管政策边际变化影响风险偏好，关注数据安全及反垄断进展`, `出海业务拓展进度及海外市场渗透率提升速度影响增长天花板`],
    "高端制造": [`关注${targets}产能利用率及订单饱满度，资本开支周期反映行业景气度`, `国产替代加速背景下，关注龙头市场份额提升及毛利率改善空间`, `下游需求复苏力度决定行业弹性，需跟踪细分赛道景气度分化`],
    "综合": [`对比历史上类似事件发生时该标的及行业走势规律，寻找可参照区间`, `关注机构持仓变化及北向资金动向，判断信息定价效率`, `信息发布后市场反应过度或不足都蕴含投资机会，需客观评估`],
  };
  const list = inspirations[theme] || inspirations["综合"];
  return list[Math.floor(Math.random() * list.length)];
}

// 生成追踪指标
function generateFollowUp(theme: string, targets: string, infoType: "事件型" | "趋势型" | "情绪型", importance: "高" | "中" | "低"): string {
  const followUps: Record<string, string[]> = {
    "半导体": [`跟踪产能利用率、良率、资本开支、设备国产化率、封装测试订单`, `关注季报业绩指引及库存周期位置，晶圆厂产能利用率是景气度领先指标`, `跟踪先进制程客户导入进度及国产材料验证通过数量`],
    "新能源车": [`跟踪月度交付量、订单储备、售价变化、毛利率、充换电基础设施铺设`, `关注动力电池装车量及原材料价格变化，锂价是行业景气度锚`, `跟踪城市NOA开通城市数量及用户使用频率智驾渗透率`],
    "AI": [`跟踪大模型参数迭代、算力利用率、API调用量、付费转化率、客户数`, `关注云厂商资本开支及服务器交付节奏，算力供需缺口变化`, `跟踪AI应用落地数量及商业化收入贡献占比`],
    "消费": [`跟踪批价、动销、库存、客单价、复购率、加盟商盈利状况`, `关注CPI/PPI及居民消费意愿指数，宏观指标领先于行业数据`, `跟踪渠道扩张节奏及门店模型单店盈亏平衡周期`],
    "医药": [`跟踪临床试验进度、获批时间节点、医保谈判结果、销售额`, `关注在研管线里程碑事件，临床数据揭盲是重要催化剂`, `跟踪一致性评价通过数量及集采中标情况`],
    "金融": [`跟踪净息差、不良率、拨备覆盖率、贷款投放量、财富管理规模`, `关注保险新单保费增速及代理人产能，银保渠道是增长关键`, `跟踪资本市场波动对投资收益及佣金收入的影响`],
    "房地产": [`跟踪销售面积、销售金额、回款率、拿地金额、开工竣工面积`, `关注库存去化周期及土地溢价率变化，反映供需两端情绪`, `跟踪融资成本及银行放贷周期，判断行业流动性拐点`],
    "新能源": [`跟踪组件/硅片价格、开工率、库存周转、签单量`, `关注主材产能投放节奏及行业供需平衡表，价格是景气度核心`, `跟踪储能中标量及配储时长，需求侧变化是行业胜负手`],
    "互联网": [`跟踪DAU/MAU、用户时长、ARPU、广告单价、付费会员数`, `关注云业务增速及EBITDA利润率，SaaS渗透率提升空间大`, `跟踪海外业务收入占比及重点国家市场份额变化`],
    "高端制造": [`跟踪订单量、产能利用率、毛利率、存货周转、应收账款账期`, `关注资本开支节奏及在研新品投产进度，新产能释放是增长驱动力`, `跟踪下游细分行业景气度，如汽车/航空航天/3C需求变化`],
    "综合": [`持续跟踪相关高频数据及宏观政策变化，保持信息更新频率`, `关注财报季业绩兑现情况，预期差是超额收益来源`, `定期复盘判断准确率，不断优化分析框架和决策体系`],
  };
  const list = followUps[theme] || followUps["综合"];
  return list[Math.floor(Math.random() * list.length)];
}

// 模拟 AI 生成卡片内容
function generateCardContent(title: string, summary: string): Partial<InvestmentCard> {
  const { theme, targets } = extractThemeAndTarget(title, summary);
  const infoType = analyzeInfoType(title, summary);
  const importance = analyzeImportance(title, summary, infoType);
  const inspiration = generateInspiration(theme, targets, infoType, importance);
  const followUp = generateFollowUp(theme, targets, infoType, importance);
  return { theme, targets, infoType, importance, inspiration, followUp };
}

// 示例数据
const DEMO_DATA = {
  title: "宁德时代发布一季度财报，净利润同比增长超50%",
  summary: "宁德时代发布2024年一季度财报，实现营收同比增长25%，净利润同比增长52%，超市场预期。动力电池装车量市占率维持在50%以上，储能业务增速亮眼，毛利率环比改善。",
  sourceUrl: "https://example.com/news",
};

// ============ UI 组件 ============

// Toast 组件
function Toast({ message, show }: { message: string; show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className="bg-slate-800 text-white text-sm px-5 py-2.5 rounded-lg shadow-xl border border-slate-700">
        {message}
      </div>
    </div>
  );
}

// Pill Badge 组件
function Pill({ children, variant = "default", active = false }: { children: React.ReactNode; variant?: "default" | "success" | "danger" | "warning" | "info"; active?: boolean }) {
  const variants = {
    default: active ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600",
    success: active ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700",
    danger: active ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700",
    warning: active ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-700",
    info: active ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
      {active && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
      {children}
    </span>
  );
}

// 卡片内的小 Badge
function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "success" | "danger" | "warning" | "info" | "purple" | "neutral" }) {
  const variants = {
    default: "bg-slate-100 text-slate-600",
    neutral: "bg-slate-50 text-slate-500 border border-slate-200",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    danger: "bg-rose-50 text-rose-700 border border-rose-100",
    warning: "bg-amber-50 text-amber-700 border border-amber-100",
    info: "bg-blue-50 text-blue-700 border border-blue-100",
    purple: "bg-violet-50 text-violet-700 border border-violet-100",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

// 格式化日期
function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "刚刚";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

// 卡片组件 - 网格中的小卡片
function Card({ card, onUpdate, onDelete, onCopy }: {
  card: InvestmentCard;
  onUpdate: (id: string, updates: Partial<InvestmentCard>) => void;
  onDelete: (id: string) => void;
  onCopy: (card: InvestmentCard) => void;
}) {
  const importanceVariant = { 高: "danger" as const, 中: "warning" as const, 低: "neutral" as const };
  const infoTypeVariant = { "事件型": "info" as const, "趋势型": "purple" as const, "情绪型": "warning" as const };
  const watchListVariant = { "多": "success", "空": "danger", "待观察": "warning" } as const;

  return (
    <div className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-slate-300 hover:shadow-md transition-all duration-200">
      {/* 头部 */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug flex-1 line-clamp-2">{card.title}</h3>
        <Badge variant={importanceVariant[card.importance]}>{card.importance}</Badge>
      </div>

      {/* 摘要 */}
      <p className="text-xs text-slate-500 mb-3 line-clamp-2">{card.summary}</p>

      {/* 标签 */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <Badge>{card.theme}</Badge>
        <Badge variant={infoTypeVariant[card.infoType]}>{card.infoType}</Badge>
      </div>

      {/* 观察状态 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-1">
          {(["多", "空", "待观察"] as const).map((option) => (
            <button
              key={option}
              onClick={() => onUpdate(card.id, { watchList: card.watchList === option ? null : option })}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                card.watchList === option
                  ? `bg-${watchListVariant[option]}-500 text-white`
                  : "text-slate-400 hover:text-slate-600"
              }`}
              style={card.watchList === option ? { backgroundColor: watchListVariant[option] === "success" ? "#10b981" : watchListVariant[option] === "danger" ? "#f43f5e" : "#f59e0b" } : {}}
            >
              {option}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-slate-400">{formatDate(card.createdAt)}</span>
      </div>

      {/* 操作 */}
      <div className="flex items-center gap-3 pt-2 border-t border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onCopy(card)} className="text-xs text-slate-400 hover:text-slate-600">复制</button>
        <button onClick={() => onDelete(card.id)} className="text-xs text-slate-400 hover:text-rose-600">删除</button>
        <div className="flex-1" />
        {card.sourceUrl && (
          <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-slate-400 hover:text-slate-600">原文</a>
        )}
      </div>
    </div>
  );
}

// 预览卡片组件 - 完整的研究卡片
function PreviewCard({ card, onSave, onRegenerate }: {
  card: Partial<InvestmentCard>;
  onSave: () => void;
  onRegenerate: () => void;
}) {
  if (!card.theme) return null;

  const importanceVariant = { 高: "danger" as const, 中: "warning" as const, 低: "neutral" as const };
  const infoTypeVariant = { "事件型": "info" as const, "趋势型": "purple" as const, "情绪型": "warning" as const };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* 卡片头部 */}
      <div className="bg-slate-50 px-5 py-4 border-b border-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900 text-base leading-snug">{card.title}</h3>
            <p className="text-xs text-slate-500 mt-1">{card.summary}</p>
          </div>
          <Badge variant={importanceVariant[card.importance!]}>{card.importance}优先级</Badge>
        </div>
      </div>

      {/* 卡片内容 */}
      <div className="p-5 space-y-5">
        {/* 标签行 */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="neutral">{card.theme}</Badge>
          <Badge variant="neutral">{card.targets}</Badge>
          <Badge variant={infoTypeVariant[card.infoType!]}>{card.infoType}</Badge>
        </div>

        {/* 信息模块 */}
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center">
                <svg className="w-3 h-3 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">历史启发</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{card.inspiration}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 bg-emerald-100 rounded flex items-center justify-center">
                <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">追踪指标</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{card.followUp}</p>
          </div>
        </div>

        {/* 来源 */}
        {card.sourceUrl && (
          <div className="pt-2 border-t border-slate-100">
            <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              查看原文
            </a>
          </div>
        )}
      </div>

      {/* 底部操作 */}
      <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex gap-3">
        <button
          onClick={onSave}
          className="flex-1 bg-slate-900 text-white py-2.5 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
        >
          保存到卡片库
        </button>
        <button
          onClick={onRegenerate}
          className="px-4 py-2.5 border border-slate-200 text-sm text-slate-600 rounded-lg hover:border-slate-400 hover:text-slate-900 transition-colors"
        >
          重新生成
        </button>
      </div>
    </div>
  );
}

// 空状态组件
function EmptyState({ onLoadDemo }: { onLoadDemo: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="text-sm font-medium text-slate-900 mb-1">暂无投资卡片</h3>
      <p className="text-xs text-slate-500 mb-4 text-center max-w-xs">开始记录你的第一条投资信息，转化为结构化的研究卡片</p>
      <button
        onClick={onLoadDemo}
        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        查看示例
      </button>
    </div>
  );
}

// 加载中状态
function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-10 h-10 border-3 border-slate-200 border-t-slate-600 rounded-full animate-spin mb-4" />
      <p className="text-sm text-slate-500">正在分析投资信息...</p>
      <p className="text-xs text-slate-400 mt-1">智能提取关键要素</p>
    </div>
  );
}

// 预览区空状态
function PreviewEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] py-8">
      <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
        <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <p className="text-sm text-slate-500">输入投资信息，生成研究卡片</p>
      <p className="text-xs text-slate-400 mt-1">系统将自动提取主题、标的、类型和追踪指标</p>
    </div>
  );
}

// ============ 主组件 ============

export default function Home() {
  const [cards, setCards] = useState<InvestmentCard[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCard, setGeneratedCard] = useState<Partial<InvestmentCard> | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("signal-note-cards");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          setCards(parsed);
        } else {
          loadDemoCard();
        }
      } catch (e) {
        loadDemoCard();
      }
    } else {
      loadDemoCard();
    }
  }, []);

  const loadDemoCard = () => {
    const demoCard = generateCardContent(DEMO_DATA.title, DEMO_DATA.summary);
    const initialCard: InvestmentCard = {
      id: "demo-1",
      title: DEMO_DATA.title,
      summary: DEMO_DATA.summary,
      sourceUrl: DEMO_DATA.sourceUrl,
      theme: demoCard.theme!,
      targets: demoCard.targets!,
      infoType: demoCard.infoType!,
      importance: demoCard.importance!,
      inspiration: demoCard.inspiration!,
      followUp: demoCard.followUp!,
      watchList: "待观察",
      review: { isAccurate: null, isWorthkeeping: null },
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    };
    setCards([initialCard]);
  };

  useEffect(() => {
    localStorage.setItem("signal-note-cards", JSON.stringify(cards));
  }, [cards]);

  const handleGenerate = async () => {
    if (!title.trim() || !summary.trim()) return;
    setIsGenerating(true);
    setGeneratedCard(null);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const content = generateCardContent(title, summary);
    setGeneratedCard({ title, summary, sourceUrl, ...content });
    setIsGenerating(false);
  };

  const handleSaveCard = () => {
    if (!generatedCard || !generatedCard.theme) return;
    const newCard: InvestmentCard = {
      id: Date.now().toString(),
      title: generatedCard.title!,
      summary: generatedCard.summary!,
      sourceUrl: generatedCard.sourceUrl!,
      theme: generatedCard.theme!,
      targets: generatedCard.targets!,
      infoType: generatedCard.infoType!,
      importance: generatedCard.importance!,
      inspiration: generatedCard.inspiration!,
      followUp: generatedCard.followUp!,
      watchList: null,
      review: { isAccurate: null, isWorthkeeping: null },
      createdAt: new Date().toISOString(),
    };
    setCards([newCard, ...cards]);
    setGeneratedCard(null);
    setTitle("");
    setSummary("");
    setSourceUrl("");
    setToast("已保存到卡片库");
    setTimeout(() => setToast(null), 2000);
  };

  const handleUpdateCard = (id: string, updates: Partial<InvestmentCard>) => {
    setCards(cards.map((card) => (card.id === id ? { ...card, ...updates } : card)));
  };

  const handleDeleteCard = (id: string) => {
    setCards(cards.filter((card) => card.id !== id));
  };

  const handleCopyCard = async (card: InvestmentCard) => {
    const text = `${card.title}

${card.summary}

主题：${card.theme}
标的：${card.targets}
类型：${card.infoType}
重要性：${card.importance}

启发：${card.inspiration}
追踪：${card.followUp}`;
    try {
      await navigator.clipboard.writeText(text);
      setToast("已复制到剪贴板");
      setTimeout(() => setToast(null), 2000);
    } catch (e) {
      setToast("复制失败");
      setTimeout(() => setToast(null), 2000);
    }
  };

  const handleLoadDemo = () => {
    setTitle(DEMO_DATA.title);
    setSummary(DEMO_DATA.summary);
    setSourceUrl(DEMO_DATA.sourceUrl);
  };

  const handleClear = () => {
    setTitle("");
    setSummary("");
    setSourceUrl("");
    setGeneratedCard(null);
  };

  const stats = {
    total: cards.length,
    long: cards.filter((c) => c.watchList === "多").length,
    short: cards.filter((c) => c.watchList === "空").length,
    watching: cards.filter((c) => c.watchList === "待观察").length,
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo 区域 */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white text-sm font-bold">S</span>
              </div>
              <div>
                <h1 className="text-base font-semibold text-slate-900 tracking-tight">Signal Note</h1>
                <p className="text-[10px] text-slate-400 -mt-0.5 tracking-wide">投资信息卡片笔记</p>
              </div>
            </div>

            {/* 统计 Pill */}
            <div className="flex items-center gap-2">
              <Pill variant="default" active={true}>{stats.total} 全部</Pill>
              <Pill variant="success" active={stats.long > 0}>{stats.long} 多</Pill>
              <Pill variant="danger" active={stats.short > 0}>{stats.short} 空</Pill>
              <Pill variant="warning" active={stats.watching > 0}>{stats.watching} 观察</Pill>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* 工作台区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* 左侧：研究录入面板 */}
          <div className="col-span-1 lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {/* 面板标题 */}
              <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-slate-900 rounded flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900">新建研究</h2>
                </div>
              </div>

              {/* 表单内容 */}
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                    标题
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="输入新闻标题或事件描述"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 text-sm rounded-lg focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                    摘要
                  </label>
                  <textarea
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="描述核心内容、市场反应或关键数据"
                    rows={4}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 text-sm rounded-lg focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 focus:outline-none transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">
                    来源
                  </label>
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 text-sm rounded-lg focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 focus:outline-none transition-all"
                  />
                </div>

                {/* 按钮组 */}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleGenerate}
                    disabled={!title.trim() || !summary.trim() || isGenerating}
                    className="flex-1 bg-slate-900 text-white py-2.5 text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        分析中
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        生成卡片
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleLoadDemo}
                    className="px-3.5 py-2.5 border border-slate-200 text-xs text-slate-500 rounded-lg hover:border-slate-400 hover:text-slate-700 transition-colors"
                  >
                    示例
                  </button>
                  <button
                    onClick={handleClear}
                    className="px-3.5 py-2.5 border border-slate-200 text-xs text-slate-500 rounded-lg hover:border-slate-400 hover:text-slate-700 transition-colors"
                  >
                    清空
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：预览区域 */}
          <div className="col-span-1 lg:col-span-7">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full">
              <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-slate-400 rounded flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900">预览</h2>
                </div>
              </div>

              <div className="p-5">
                {isGenerating ? (
                  <LoadingState />
                ) : generatedCard ? (
                  <PreviewCard
                    card={generatedCard}
                    onSave={handleSaveCard}
                    onRegenerate={() => setGeneratedCard(null)}
                  />
                ) : (
                  <PreviewEmptyState />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 卡片库区域 */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-slate-900 rounded flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-sm font-semibold text-slate-900">卡片库</h2>
            <span className="text-xs text-slate-400 ml-2">{cards.length} 条记录</span>
          </div>

          {cards.length === 0 ? (
            <EmptyState onLoadDemo={handleLoadDemo} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {cards.map((card) => (
                <Card
                  key={card.id}
                  card={card}
                  onUpdate={handleUpdateCard}
                  onDelete={handleDeleteCard}
                  onCopy={handleCopyCard}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Toast */}
      <Toast message={toast || ""} show={!!toast} />

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-12 py-6">
        <div className="max-w-5xl mx-auto px-6 text-center text-[10px] text-slate-400">
          Signal Note · 投资研究工具 · 数据存储于本地浏览器
        </div>
      </footer>
    </div>
  );
}
