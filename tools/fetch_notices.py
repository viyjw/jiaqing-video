#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
抓取两个官方公开公告页，生成 web/notices.json。
只使用标准库，GitHub Actions / 本机都能直接运行。
- 磁力金牛：开放平台更新日志（官方 JSON 接口）
- 快手小店：规则中心最新公告（官方 JSON 接口）

设计原则：任一来源失败时，保留旧数据，不让整站同步失败。
"""
import argparse
import datetime
import json
import os
import re
import sys
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
DEFAULT_OUT = os.path.join(ROOT, "web", "notices.json")
CST = datetime.timezone(datetime.timedelta(hours=8))

JINNIU_URL = "https://developers.e.kuaishou.com/tools/logs"
JINNIU_API = "https://developers.e.kuaishou.com/rest/open_api/platform/document/record/list"
SHOP_URL = "https://edu.kwaixiaodian.com/rule/m/index?layoutType=4"
SHOP_API = "https://edu.kwaixiaodian.com/gateway/rest/pc/education/front/resource/list/query"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


def s(v):
    return "" if v is None else str(v).strip()


def clean(v, limit=120):
    v = re.sub(r"https?://\S+", "", s(v))
    v = re.sub(r"\s+", " ", v).strip()
    return v[:limit]


def post_json(url, payload, headers):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST")
    for k, v in headers.items():
        req.add_header(k, v)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def date_from_cn(month_day, year):
    m = re.match(r"(\d{1,2})月(\d{1,2})日", s(month_day))
    y = re.match(r"(\d{4})", s(year))
    if not m or not y:
        return ""
    return "%04d-%02d-%02d" % (int(y.group(1)), int(m.group(1)), int(m.group(2)))


def fetch_jinniu(old):
    data = post_json(JINNIU_API, {"page": 0, "pageSize": 999999}, {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Referer": JINNIU_URL,
        "User-Agent": UA,
    })
    details = (data.get("data") or {}).get("details") or []
    items = []
    for d in details[:8]:
        date = date_from_cn(d.get("title"), d.get("subTitle"))
        if not date:
            continue
        lines = []
        for chunk in d.get("content") or []:
            lines += [x.strip() for x in str(chunk).splitlines() if x.strip()]
        if not lines:
            continue
        title = clean(lines[0], 120)
        summary = clean(" ".join(lines[1:]), 110)
        if summary in ("详情", "详情：", "详情:"):
            summary = ""
        items.append({"date": date, "title": title, "summary": summary, "url": JINNIU_URL})
    readable = [x for x in items if "/rest/" not in x["title"] and "openapi" not in x["title"].lower()]
    items = readable or items
    if not items:
        raise RuntimeError("磁力金牛没有解析到公告")
    return {
        "id": "jinniu",
        "name": "磁力金牛",
        "sub": "开放平台更新日志",
        "url": JINNIU_URL,
        "tag": "产品更新",
        "items": items[:5],
    }


def fetch_shop(old):
    data = post_json(SHOP_API, {"deviceSource": "pc", "scene": "RULE_LAST_RESOURCE"}, {
        "Accept": "application/json, text/plain, */*",
        "Content-Type": "application/json",
        "kpn": "KWAIXIAODIAN",
        "kpf": "PC_WEB",
        "Referer": SHOP_URL,
        "User-Agent": UA,
    })
    rows = (data.get("data") or {}).get("list") or []
    items = []
    for row in rows[:8]:
        title = clean(row.get("title"), 110)
        if not title:
            continue
        ts = row.get("publishTime")
        try:
            day = datetime.datetime.fromtimestamp(int(ts) / 1000, CST).strftime("%Y-%m-%d")
        except Exception:
            day = ""
        rid = s(row.get("resourceId"))
        url = "https://edu.kwaixiaodian.com/rule/m/detail?resourceId=" + rid if rid else SHOP_URL
        items.append({"date": day, "title": title, "summary": "", "url": url})
    if not items:
        raise RuntimeError("快手小店没有解析到公告")
    return {
        "id": "shop",
        "name": "快手小店",
        "sub": "规则中心最新公告",
        "url": SHOP_URL,
        "tag": "规则公告",
        "items": items[:5],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=DEFAULT_OUT, help="输出文件路径")
    args = ap.parse_args()

    old = {}
    if os.path.exists(args.out):
        try:
            with open(args.out, "r", encoding="utf-8") as f:
                old = json.load(f)
        except Exception:
            old = {}
    old_sources = {x.get("id"): x for x in old.get("sources", []) if isinstance(x, dict)}

    sources, errors = [], []
    try:
        sources.append(fetch_jinniu(old_sources.get("jinniu")))
        print("[ok] 磁力金牛", flush=True)
    except Exception as e:
        errors.append("磁力金牛: %s" % e)
        print("[warn] 磁力金牛失败: %s" % e, file=sys.stderr, flush=True)
        if old_sources.get("jinniu"):
            sources.append(old_sources["jinniu"])
    try:
        sources.append(fetch_shop(old_sources.get("shop")))
        print("[ok] 快手小店", flush=True)
    except Exception as e:
        errors.append("快手小店: %s" % e)
        print("[warn] 快手小店失败: %s" % e, file=sys.stderr, flush=True)
        if old_sources.get("shop"):
            sources.append(old_sources["shop"])

    if not sources:
        raise SystemExit("两个来源都失败了，保留旧 notices.json 不动")

    payload = {
        "updatedAt": datetime.datetime.now(CST).replace(microsecond=0).isoformat(),
        "schedule": "每 4 小时自动更新",
        "sources": sources,
    }
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print("写入 %s，来源 %d 个，错误 %d 个" % (args.out, len(sources), len(errors)), flush=True)


if __name__ == "__main__":
    main()


