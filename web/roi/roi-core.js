/*!
 * 投流 ROI 计算内核 v1.0
 * 零依赖，纯函数，不碰 DOM。可在浏览器 / Node / 小程序逻辑层 / 后端复用。
 *
 * 口径来源：飞书《电商投流 ROI 测算表》ROI测算 + ROI对照表
 *   单笔毛利     = 售价 − 货品成本 − 平台扣点 − 支付手续费 − 运费险 − 其他 − 分销佣金
 *   单笔净毛利   = 单笔毛利 ×(1−退货率) − 退货单损失 × 退货率
 *   每单广告上限 = 单笔净毛利 ÷ (1−返点率)
 *   保本 ROI     = (1−返点率) ÷ 净毛利率 = 售价 ÷ 每单广告上限
 *   净利         = 支付 GMV × 净毛利率 − 账面消耗 ×(1−返点率)
 *
 * 金额单位：元；所有比率一律传小数（2.5% 传 0.025，不要传 2.5）。
 */
(function (global, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else if (typeof define === 'function' && define.amd) { define([], factory); }
  else { global.ROICore = factory(); }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  function n(v, d) {
    var x = parseFloat(v);
    return isNaN(x) ? (d === undefined ? 0 : d) : x;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  /**
   * SKU 折算：把「一包进价 / 一包几件 / 代发运费 / 每单卖几件」折成每单货品成本。
   * 例：进价 8 元 / 2 件 + 运费 4 元，每单卖 2 件 → 8 + 4 = 12.00
   */
  function skuCost(sku) {
    var s = sku || {};
    var pieces = Math.max(1, Math.floor(n(s.pieces, 1)));
    var salePieces = Math.max(1, Math.floor(n(s.salePieces, 1)));
    var cost = Math.max(0, n(s.cost));
    var ship = Math.max(0, n(s.ship));
    var unit = cost / pieces;
    return {
      perPiece: unit,
      perOrder: unit * salePieces + ship,
      pieces: pieces,
      salePieces: salePieces,
      ship: ship
    };
  }

  /**
   * 主计算。所有字段可选，缺省按飞书表默认值兜底。
   * @param {Object} p
   * @param {number} p.price        售价（客单价，元/单）
   * @param {number} p.goodsCost    货品成本＋代发运费（元/单）
   * @param {number} p.platRate     平台扣点率（0.025）
   * @param {number} p.payRate      支付手续费率（0.006）
   * @param {number} p.insurance    运费险（元/单）
   * @param {number} p.otherCost    其他单均成本（元/单）
   * @param {number} p.commission   分销佣金（元/单，按销售额比例请先乘售价）
   * @param {number} p.refundRate   退货率（0.12）
   * @param {number} p.refundLoss   退货单损失（元/单）；不传则等于 goodsCost
   * @param {number} p.spend        计划广告消耗（账面，元）
   * @param {number} p.targetRoi    目标投流 ROI（支付 GMV ÷ 账面消耗）
   * @param {number} p.rebate       广告返点率（0.20）
   */
  function compute(p) {
    p = p || {};

    var price = Math.max(0, n(p.price, 19.9));
    var goodsCost = Math.max(0, n(p.goodsCost, 3));
    var platRate = clamp(n(p.platRate, 0.025), 0, 1);
    var payRate = clamp(n(p.payRate, 0), 0, 1);
    var insurance = Math.max(0, n(p.insurance, 0));
    var otherCost = Math.max(0, n(p.otherCost, 0));
    var commission = Math.max(0, n(p.commission, 0));

    var refundRate = clamp(n(p.refundRate, 0.12), 0, 0.99);
    var refundLoss = (p.refundLoss === undefined || p.refundLoss === null || p.refundLoss === '')
      ? goodsCost
      : Math.max(0, n(p.refundLoss, 0));

    var spend = Math.max(0, n(p.spend, 0));
    var targetRoi = Math.max(0, n(p.targetRoi, 0));
    var rebate = clamp(n(p.rebate, 0), 0, 0.99);

    // —— 单笔 ——
    var platFee = price * platRate;
    var payFee = price * payRate;
    var gross = price - goodsCost - platFee - payFee - insurance - otherCost - commission;
    var grossRate = price > 0 ? gross / price : 0;

    var netUnit = gross * (1 - refundRate) - refundRate * refundLoss;
    var netRate = price > 0 ? netUnit / price : 0;

    var adCap = (1 - rebate) > 0 ? netUnit / (1 - rebate) : Infinity;

    // —— 保本 ROI ——
    var beRoi = netRate > 0 ? (1 - rebate) / netRate : Infinity;
    var beRoiNoRefund = grossRate > 0 ? (1 - rebate) / grossRate : Infinity;
    var beRoiNoRebate = netUnit > 0 ? price / netUnit : Infinity;

    // —— 计划结果 ——
    var gmv = spend * targetRoi;
    var orders = price > 0 ? gmv / price : 0;
    var grossBeforeAd = gmv * netRate;
    var realAd = spend * (1 - rebate);
    var profit = grossBeforeAd - realAd;
    var profitRate = gmv > 0 ? profit / gmv : 0;
    var unitProfit = orders > 0 ? profit / orders : 0;

    return {
      price: price, goodsCost: goodsCost,
      platFee: platFee, payFee: payFee, insurance: insurance,
      otherCost: otherCost, commission: commission,
      gross: gross, grossRate: grossRate,

      refundRate: refundRate, refundLoss: refundLoss,
      netUnit: netUnit, netRate: netRate,

      adCap: adCap,
      beRoi: beRoi, beRoiNoRefund: beRoiNoRefund, beRoiNoRebate: beRoiNoRebate,

      spend: spend, targetRoi: targetRoi, rebate: rebate,
      gmv: gmv, orders: orders, grossBeforeAd: grossBeforeAd,
      realAd: realAd, profit: profit, profitRate: profitRate, unitProfit: unitProfit,

      // 判定便利字段
      isProfitable: profit > 0,
      /** 目标 ROI 相对保本线的安全垫，正数即在盈利侧；保本线为无穷时给 null（不要用 NaN 喂画图） */
      cushion: isFinite(beRoi) ? targetRoi - beRoi : null
    };
  }

  /**
   * 不同 ROI 下的利润对照（消耗固定），用于自己画曲线 / 表格。
   * @returns {Array<{roi, gmv, orders, grossBeforeAd, realAd, profit, profitRate, unitProfit}>}
   */
  function matrix(p, levels) {
    var base = compute(p);
    var list = levels && levels.length ? levels : [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.5, 1.8, 2.0, 2.5, 3.0];
    return list.map(function (r) {
      var gmv = base.spend * r;
      var orders = base.price > 0 ? gmv / base.price : 0;
      var grossBeforeAd = gmv * base.netRate;
      var realAd = base.spend * (1 - base.rebate);
      var profit = grossBeforeAd - realAd;
      return {
        roi: r,
        gmv: gmv,
        orders: orders,
        grossBeforeAd: grossBeforeAd,
        realAd: realAd,
        profit: profit,
        profitRate: gmv > 0 ? profit / gmv : 0,
        unitProfit: orders > 0 ? profit / orders : 0
      };
    });
  }

  /**
   * 反解：给定目标净利，需要多少 ROI；给定 ROI，最多能承受多少货品成本。
   */
  function solve(p, goal) {
    p = p || {};
    goal = goal || {};
    var base = compute(p);
    var out = {};

    if (goal.profit !== undefined) {
      // profit = spend*roi*netRate − spend*(1−rebate)  →  roi = (profit + spend*(1−rebate)) / (spend*netRate)
      var denom = base.spend * base.netRate;
      out.roiForProfit = denom > 0
        ? (n(goal.profit) + base.spend * (1 - base.rebate)) / denom
        : Infinity;
    }

    if (goal.roi !== undefined) {
      // 在给定 ROI 下净利为 0 时能承受的最大货品成本（其余参数不变）
      var roi = n(goal.roi);
      var realAd = base.spend * (1 - base.rebate);
      var netNeeded = base.spend * roi > 0 ? realAd / (base.spend * roi) : 0; // 需要的净毛利率
      // netRate = [gross*(1−r) − r*loss] / price，解 gross
      var r = base.refundRate;
      if (1 - r > 0) {
        var grossNeeded = (netNeeded * base.price + r * base.refundLoss) / (1 - r);
        out.maxGoodsCost = base.price - grossNeeded - base.platFee - base.payFee
          - base.insurance - base.otherCost - base.commission;
      } else {
        out.maxGoodsCost = NaN;
      }
    }

    return out;
  }

  return {
    version: '1.0.0',
    compute: compute,
    matrix: matrix,
    skuCost: skuCost,
    solve: solve
  };
});
