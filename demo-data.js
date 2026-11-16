// Synthetic records only. No private workbench data is shipped with this demo.
(() => {
  const rows = [
    ['2026-11-02', 2, 1.5, '整理待办并完成首轮规划'],
    ['2026-11-03', 4, 3.0, '推进一个可交付的功能'],
    ['2026-11-04', -2, 0.8, '计划缺失，补记复盘'],
    ['2026-11-05', 3, 2.5, '拆分任务并完成核心步骤'],
    ['2026-11-06', 5, 4.0, '交付可复用的原型'],
    ['2026-11-07', -1, 1.0, '主动休息并调整节奏'],
    ['2026-11-08', -4, 0.4, '计划与复盘断档'],
    ['2026-11-09', 3, 2.0, '恢复日常记录'],
    ['2026-11-10', 6, 5.0, '完成阶段性成果'],
    ['2026-11-11', 2, 2.0, '持续推进'],
    ['2026-11-12', -3, 1.0, '专注不足并及时止损'],
    ['2026-11-13', 4, 3.4, '完成核心任务并复盘'],
    ['2026-11-14', 1, 1.6, '轻量整理和恢复'],
    ['2026-11-15', 5, 4.1, '完成演示版本']
  ];
  let close = 0;
  window.LIFE_KLINE_DEMO_DAYS = rows.map(([date, delta, volume, event], index) => {
    const open = close; close += delta;
    const positive = delta > 0 ? {core_progress: delta + 2} : {self_management: 1};
    const negative = delta > 0 ? {record_gap: 2} : {record_gap: 1 - delta};
    return {
      date, status:'evaluated', score_version:'demo-1', open, close, delta,
      high:Math.max(open,close)+(index%3===0?1:0),
      low:Math.min(open,close)-(index%4===0?1:0), volume,
      positive, negative, bonus:{}, crash:{},
      notes:{key_event:event,rise_reason:delta>0?event:'',fall_reason:delta<0?event:''},
      evidence:{core_progress:[{source:'虚构演示记录',reason:event}],record_gap:[{source:'虚构演示记录',reason:'按演示规则计算'}],self_management:[{source:'虚构演示记录',reason:'主动调整节奏'}]}
    };
  });
})();
