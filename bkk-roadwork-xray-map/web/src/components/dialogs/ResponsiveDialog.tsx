"use client";

import { useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useT } from "@/lib/store";
import { cn } from "@/lib/utils";

const MQ = "(max-width: 819.98px)";
function subscribe(cb: () => void) {
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MQ).matches,
    () => false,
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  sub: React.ReactNode;
  /** desktop width in px, as in the design */
  width: number;
  bodyClassName?: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}

/** Centred dialog on desktop, bottom sheet under 820px — same header / body / footer anatomy. */
export function ResponsiveDialog({ open, onClose, title, sub, width, bodyClassName, footer, children }: Props) {
  const t = useT();
  const mobile = useIsMobile();
  const onOpenChange = (v: boolean) => !v && onClose();

  const header = (Title: typeof DialogTitle, Desc: typeof DialogDescription, Close: typeof DialogClose) => (
    <header className="flex items-start justify-between gap-4 border-b border-line-soft px-6 pt-5 pb-4">
      <div className="flex flex-col gap-0.5">
        <Title className="m-0 text-[1.2rem] leading-snug font-bold text-ink">{title}</Title>
        <Desc className="text-[.8rem] text-muted-foreground">{sub}</Desc>
      </div>
      <Close
        className="-mt-1.5 -mr-2.5 flex size-10 flex-none items-center justify-center rounded-[10px] hover:bg-hover"
        aria-label={t.close}
      >
        <X className="size-[18px] text-ink-3" aria-hidden />
      </Close>
    </header>
  );
  const body = <div className={cn("min-h-0 overflow-auto px-6 py-5", bodyClassName)}>{children}</div>;
  const foot = (
    <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line-soft px-6 py-3.5">{footer}</footer>
  );

  if (mobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-3 mb-3 max-h-[calc(100dvh-24px)] gap-0 overflow-hidden rounded-[20px] border-0 bg-white p-0 text-[1rem] shadow-[0_24px_64px_rgba(17,24,39,.28)]"
        >
          {header(SheetTitle as typeof DialogTitle, SheetDescription as typeof DialogDescription, SheetClose as typeof DialogClose)}
          {body}
          {foot}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={{ width }}
        className="flex max-h-[calc(100vh-48px)] max-w-[calc(100%-48px)] flex-col gap-0 overflow-hidden rounded-[20px] bg-white p-0 text-[1rem] shadow-[0_24px_64px_rgba(17,24,39,.28)] ring-0 sm:max-w-[calc(100%-48px)]"
      >
        {header(DialogTitle, DialogDescription, DialogClose)}
        {body}
        {foot}
      </DialogContent>
    </Dialog>
  );
}

export const btn1 =
  "min-h-11 rounded-[10px] border-0 bg-ink px-[18px] text-[.86rem] font-semibold text-white hover:bg-ink-2";
export const btn2 =
  "min-h-11 rounded-[10px] border border-line-2 bg-white px-4 text-[.86rem] font-semibold text-ink hover:bg-hover";
export const eyebrow = "p-0 text-[.7rem] font-bold tracking-[.06em] text-muted-foreground uppercase";
