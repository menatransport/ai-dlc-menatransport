#!/bin/bash
# สคริปต์ล้างประวัติแชทซ้อม Kiro ให้เกลี้ยงก่อนเวลา 09:45 น. วันแข่งจริง (30 พ.ย. 2569)
# วิธีรัน: bash ~/Desktop/hackathon-prep-pack/shared-common/reset-kiro-before-0945.sh

set -e
echo "1) กำลังปิดโปรแกรม Kiro ชั่วคราวเพื่อเคลียร์ประวัติซ้อม..."
osascript -e 'tell application "Kiro" to quit' 2>/dev/null || true
sleep 2

ARCHIVE_DIR="$HOME/.kiro-practice-archive-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$ARCHIVE_DIR/sessions" "$ARCHIVE_DIR/session-index" "$ARCHIVE_DIR/workspace-roots"

for d in "$HOME/.kiro/sessions"/*; do
  [ -e "$d" ] && mv "$d" "$ARCHIVE_DIR/sessions/"
done
for f in "$HOME/.kiro/session-index"/*.jsonl; do
  [ -e "$f" ] && mv "$f" "$ARCHIVE_DIR/session-index/"
done
for d in "$HOME/.kiro/workspace-roots"/*; do
  [ -e "$d" ] && mv "$d" "$ARCHIVE_DIR/workspace-roots/"
done

echo "2) ล้างประวัติแชทซ้อมของ Kiro เกลี้ยง 100% เรียบร้อย! (เก็บสำรองไว้ที่ $ARCHIVE_DIR)"
echo "3) ขั้นตอนถัดไปตอน 09:45 น.: เปิดแอป Kiro -> กดรูปคนมุมซ้ายล่าง Sign Out บัญชีเดิม -> Sign In ด้วยรหัส $400 ของงานแข่งได้เลย!"
