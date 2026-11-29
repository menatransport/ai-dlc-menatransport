#!/usr/bin/env python3
"""
ตัวช่วยรวบรวม Kiro Activity Log (.json) สำหรับส่งประกวด AI Skill Wars for Developer
สคริปต์นี้จะอ่านข้อมูลเซสชันจริงของ Kiro ในเครื่อง (~/.kiro/sessions/) เฉพาะของโฟลเดอร์โปรเจกต์วันแข่ง
และคัดเฉพาะเซสชันที่เกิดขึ้นหลังเวลา 09:45 น. (UTC+7) ของวันแข่งขัน มารวมเป็นไฟล์ .json มาตรฐานไฟล์เดียว

วิธีรันตอนเวลา 13:35 น. วันแข่ง:
  python3 collect-kiro-activity-log.py --workspace ~/Desktop/bkk-ai-skillwars-2026 --output kiro-activity-log.json
"""

import argparse
import glob
import json
import os
from datetime import datetime, timezone, timedelta

BKK_TZ = timezone(timedelta(hours=7))
COMPETITION_START_BKK = datetime(2026, 11, 30, 9, 45, 0, tzinfo=BKK_TZ)


def parse_iso(ts_str: str):
    if not ts_str:
        return None
    try:
        if ts_str.endswith("Z"):
            ts_str = ts_str[:-1] + "+00:00"
        return datetime.fromisoformat(ts_str)
    except Exception:
        return None


def collect_logs(workspace_filter: str | None, include_all_dates: bool):
    kiro_sessions_root = os.path.expanduser("~/.kiro/sessions")
    if not os.path.isdir(kiro_sessions_root):
        raise FileNotFoundError(f"ไม่พบโฟลเดอร์ {kiro_sessions_root} ในเครื่องนี้")

    norm_ws = os.path.abspath(os.path.expanduser(workspace_filter)) if workspace_filter else None
    collected_sessions = []

    session_files = sorted(glob.glob(os.path.join(kiro_sessions_root, "*", "sess_*", "session.json")))
    for sfile in session_files:
        sdir = os.path.dirname(sfile)
        try:
            with open(sfile, "r", encoding="utf-8") as f:
                meta = json.load(f)
        except Exception as e:
            print(f"[ข้าม] อ่าน {sfile} ไม่สำเร็จ: {e}")
            continue

        ws_paths = [os.path.abspath(p) for p in meta.get("workspacePaths", [])]
        if norm_ws and not any(p == norm_ws or p.startswith(norm_ws + os.sep) for p in ws_paths):
            continue

        created_dt = parse_iso(meta.get("createdAt", ""))
        if not include_all_dates and created_dt is not None:
            if created_dt.astimezone(BKK_TZ) < COMPETITION_START_BKK:
                continue

        messages = []
        msg_file = os.path.join(sdir, "messages.jsonl")
        if os.path.isfile(msg_file):
            with open(msg_file, "r", encoding="utf-8") as mf:
                for line in mf:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        messages.append(json.loads(line))
                    except Exception:
                        pass

        collected_sessions.append({
            "sessionMeta": meta,
            "messageCount": len(messages),
            "events": messages,
        })

    return {
        "exportedAt": datetime.now(BKK_TZ).isoformat(),
        "competition": "AI Skill Wars for Developer — AI for Bangkok (30 Nov 2026)",
        "workspaceFilter": norm_ws,
        "totalSessions": len(collected_sessions),
        "totalEvents": sum(s["messageCount"] for s in collected_sessions),
        "sessions": collected_sessions,
    }


def main():
    parser = argparse.ArgumentParser(description="Export Kiro Activity Log as JSON")
    parser.add_argument("--workspace", type=str, default=None, help="Path ของโฟลเดอร์โปรเจกต์วันแข่ง")
    parser.add_argument("--output", type=str, default="kiro-activity-log.json", help="ชื่อไฟล์ JSON ขาออก")
    parser.add_argument("--all-dates", action="store_true", help="ใช้ตอนซ้อมวันอาทิตย์ (ดึงทุกวันไม่กรองหลัง 30 พ.ย. 09:45)")
    args = parser.parse_args()

    payload = collect_logs(args.workspace, args.all_dates)
    out_path = os.path.abspath(args.output)
    with open(out_path, "w", encoding="utf-8") as out_f:
        json.dump(payload, out_f, ensure_ascii=False, indent=2)

    print(f"บันทึก Kiro Activity Log สำเร็จ: {out_path}")
    print(f"จำนวน Sessions: {payload['totalSessions']} | จำนวน Events ทั้งหมด: {payload['totalEvents']}")


if __name__ == "__main__":
    main()
