#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
定时抓取上游数据，生成 web/data.json。
来源地址与字段规格只从环境变量读取，源码、日志、输出中均不保留来源信息。
"""
import os, re, json, time, datetime, argparse

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
OUT = os.path.join(ROOT, "web", "data.json")
FEED_URL = os.environ.get("FEED_URL", "").strip()

# 取值脚本、字段映射、页名关键词均由外部配置注入，源码中不出现具体实现。
try:
    SPEC = json.loads(os.environ.get("FEED_SPEC") or "{}")
except Exception:
    SPEC = {}

EXTRACT_JS = SPEC.get("js", "") or ""
COL = SPEC.get("cols", {}) or {}
PAGE_KEY = SPEC.get("page_key", "") or ""

EPOCH = datetime.date(1899, 12, 30)
CST = datetime.timezone(datetime.timedelta(hours=8))

# ---------------- 基础清洗 ----------------
def s(v):
    return "" if v is None else str(v).strip()

def https(u):
    u = s(u)
    if u.startswith("http://"):
        u = "https://" + u[7:]
    return u

def num(v):
    if v in (None, ""): return None
    try: return float(v)
    except Exception: return None

def fmt_date(v):
    """兼容序列号、2026/11/05、2026-11-05。"""
    raw = s(v)
    if not raw: return ""
    if re.match(r"^\d{4}[/-]\d{1,2}[/-]\d{1,2}", raw):
        y, m, d = re.split(r"[/-]", raw)[:3]
        return "%04d-%02d-%02d" % (int(y), int(m), int(d))
    n = num(raw)
    if n is not None and 20000 < n < 90000:
        try: return (EPOCH + datetime.timedelta(days=int(n))).isoformat()
        except Exception: return ""
    return raw

def poster_of(video):
    if not video or "poster=" not in video: return ""
    return https(video.split("poster=", 1)[1].split("&")[0])

def url_key(u):
    return re.sub(r"^https?://", "", u).split("?")[0]

URL_SPLIT = re.compile(r"[；;\n\r]+")
VID_SPLIT = re.compile(r"[\n\r；;]+")

def split_videos(link_cell, vid_cell):
    urls = [x.strip() for x in URL_SPLIT.split(link_cell or "") if x.strip().startswith("http")]
    vids = [x.strip() for x in VID_SPLIT.split(vid_cell or "") if x.strip()]
    out, seen = [], set()
    for i, u in enumerate(urls):
        u = https(u)
        if not u or url_key(u) in seen:
            continue
        seen.add(url_key(u))
        out.append({"vid": vids[i] if i < len(vids) else "", "url": u, "poster": poster_of(u)})
    return out

def pick_page(pages):
    """按配置的页名关键词取最新批次，取不到则回退第一页。"""
    for blk in pages:
        if PAGE_KEY and PAGE_KEY in s(blk.get("name")):
            return blk
    return pages[0] if pages else None

def transform(pages):
    blk = pick_page(pages)
    if not blk:
        raise RuntimeError("未读取到可用数据表")
    vals = blk.get("values") or []
    if len(vals) < 2:
        raise RuntimeError("目标数据表无数据行")

    header = [s(x) for x in vals[0]]
    idx = {}
    for i, h in enumerate(header):
        if h and h not in idx:
            idx[h] = i

    required = ("pid", "name", "link")
    for k in required:
        if COL.get(k, "") not in idx:
            raise RuntimeError("目标数据表缺少必要字段")

    def cell(row, key):
        i = idx.get(COL.get(key, ""))
        return row[i] if i is not None and i < len(row) else None

    items, order = {}, []
    for row in vals[1:]:
        if not any(x not in (None, "") for x in row):
            continue
        pid = s(cell(row, "pid"))
        if not pid:
            continue
        vids = split_videos(s(cell(row, "link")), s(cell(row, "vid")))
        if pid in items:
            it = items[pid]
            exist = {url_key(v["url"]) for v in it["videos"]}
            for v in vids:
                if url_key(v["url"]) not in exist:
                    it["videos"].append(v); exist.add(url_key(v["url"]))
            continue
        img = https(cell(row, "img"))
        it = {
            "id": len(order),
            "rank": len(order) + 1,
            "pid": pid,
            "name": s(cell(row, "name")),
            "purl": https(cell(row, "purl")),
            "date": fmt_date(cell(row, "date")),
            "price": num(cell(row, "price")),
            "industry1": s(cell(row, "i1")),
            "industry2": s(cell(row, "i2")),
            "c1": s(cell(row, "c1")),
            "c2": s(cell(row, "c2")),
            "c3": s(cell(row, "c3")),
            "img": img,
            "videos": vids,
            "video": vids[0]["url"] if vids else "",
            "vid": vids[0]["vid"] if vids else "",
            "poster": vids[0]["poster"] if vids else "",
            "thumb": img or (vids[0]["poster"] if vids else ""),
            "vcount": len(vids),
        }
        items[pid] = it
        order.append(pid)

    main_items = [items[p] for p in order]
    for it in main_items:
        it["vcount"] = len(it["videos"])
    return {"main": main_items, "bath": [], "multi": []}

# ---------------- 抓取 ----------------
def redact(text):
    """把可能的网址从异常/日志里抹掉。"""
    t = str(text)
    t = re.sub(r"https?://[^\s'\"<>]+", "***", t)
    return t[:160]

def fetch_online(url):
    from playwright.sync_api import sync_playwright
    if not EXTRACT_JS:
        raise RuntimeError("未配置取值规则")
    chrome_bin = os.environ.get("CHROME_BIN", "")
    launch_kw = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
    if chrome_bin: launch_kw["executable_path"] = chrome_bin
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**launch_kw)
        ctx = browser.new_context(
            locale="zh-CN", viewport={"width": 1600, "height": 1000},
            user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                       "(KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36")
        page = ctx.new_page()
        print("[1/3] 打开数据源 …")
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=120000)
        except Exception as e:
            ctx.close(); browser.close()
            raise RuntimeError("数据源打开失败：%s" % redact(e))
        print("[2/3] 读取数据 …")
        raw = None
        deadline = time.time() + 120
        last_err = ""
        while time.time() < deadline:
            try:
                raw = page.evaluate(EXTRACT_JS)
                if raw: break
            except Exception as e:
                last_err = redact(e)
            time.sleep(2)
        ctx.close(); browser.close()
    if not raw:
        raise RuntimeError("未能在限定时间内读取数据。%s" % last_err)
    print("    读取完成")
    return raw

def fetch_xlsx(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    raw = []
    for ws in wb.worksheets:
        raw.append({"name": ws.title, "values": [list(r) for r in ws.iter_rows(values_only=True)]})
    return raw

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-xlsx", default="")
    args = ap.parse_args()
    if args.from_xlsx:
        raw = fetch_xlsx(args.from_xlsx)
    else:
        if not FEED_URL:
            raise RuntimeError("未配置数据源（环境变量缺失）")
        raw = fetch_online(FEED_URL)
    data = transform(raw)
    data["generated_at"] = datetime.datetime.now(CST).strftime("%Y-%m-%d")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    total_videos = sum(len(x["videos"]) for x in data["main"])
    print("[3/3] 已生成 data.json")
    print("    商品 %d 个 | 视频 %d 条" % (len(data["main"]), total_videos))

if __name__ == "__main__":
    main()
