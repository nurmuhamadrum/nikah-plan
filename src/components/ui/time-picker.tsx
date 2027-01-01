"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0")
);

export interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom TimePicker selaras DESIGN.md (menggantikan native <input type="time">).
 * Mendukung pemilihan Jam (00–23) & Menit (kelipatan 5 menit) dalam modal bersih
 * yang nyaman di layar desktop maupun mobile kecil.
 */
export function TimePicker({
  value,
  onChange,
  placeholder = "Pilih jam...",
  clearable = false,
  disabled = false,
  className,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false);

  const [parsedHour, parsedMinute] = React.useMemo(() => {
    const m = /^(\d{2}):(\d{2})$/.exec((value || "").trim());
    if (!m) return ["08", "00"];
    return [m[1], m[2]];
  }, [value]);

  const [selectedHour, setSelectedHour] = React.useState(parsedHour);
  const [selectedMinute, setSelectedMinute] = React.useState(parsedMinute);

  React.useEffect(() => {
    if (open) {
      setSelectedHour(parsedHour);
      setSelectedMinute(parsedMinute);
    }
  }, [open, parsedHour, parsedMinute]);

  const handleSelectHour = (h: string) => {
    setSelectedHour(h);
    onChange(`${h}:${selectedMinute}`);
  };

  const handleSelectMinute = (min: string) => {
    setSelectedMinute(min);
    onChange(`${selectedHour}:${min}`);
  };

  return (
    <div className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#dddfeb] bg-white px-3 text-sm transition-colors hover:border-[#6161ff]/60 focus:outline-none focus:border-[#6161ff] focus-visible:ring-2 focus-visible:ring-[#6161ff]/20 disabled:cursor-not-allowed disabled:opacity-50",
          value ? "text-[#323338] font-medium tabular-nums" : "text-[#808080]",
          className
        )}
      >
        <span className="flex items-center gap-2 truncate">
          <Clock className="h-4 w-4 shrink-0 text-[#6161ff]" />
          <span className="truncate">{value || placeholder}</span>
        </span>
        {clearable && value && !disabled && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Hapus jam"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onChange("");
              }
            }}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#808080] hover:bg-[#f0f3ff] hover:text-[#323338]"
          >
            <X className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-[#323338]/45 backdrop-blur-[2px] duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <div className="pointer-events-none fixed inset-0 z-[75] flex items-center justify-center p-4">
            <DialogPrimitive.Content
              data-lenis-prevent
              className="pointer-events-auto w-full max-w-[300px] overflow-hidden rounded-[20px] border border-[#dddfeb] bg-white shadow-lift outline-none duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
            >
              {/* Header Preview */}
              <div className="flex items-center justify-between bg-[#323338] px-4 py-3 text-white">
                <div>
                  <DialogPrimitive.Title className="text-[11px] font-medium text-white/75">
                    Pilih Waktu (WIB)
                  </DialogPrimitive.Title>
                  <p className="font-display text-2xl font-semibold tabular-nums leading-tight">
                    {selectedHour}:{selectedMinute}
                  </p>
                </div>
                <DialogPrimitive.Close
                  aria-label="Tutup"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              {/* 2 Kolom Jam & Menit */}
              <div className="grid grid-cols-2 divide-x divide-[#dddfeb]/80 p-3 gap-2">
                <div className="space-y-1.5">
                  <p className="text-center text-[10.5px] font-semibold uppercase tracking-wider text-[#535768]">
                    Jam
                  </p>
                  <div className="grid grid-cols-2 gap-1 max-h-52 overflow-y-auto pr-1">
                    {HOURS.map((h) => {
                      const active = h === selectedHour;
                      return (
                        <button
                          key={h}
                          type="button"
                          onClick={() => handleSelectHour(h)}
                          className={cn(
                            "rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-colors",
                            active
                              ? "bg-[#6161ff] text-white"
                              : "text-[#323338] hover:bg-[#f0f3ff] hover:text-[#6161ff]"
                          )}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pl-2">
                  <p className="text-center text-[10.5px] font-semibold uppercase tracking-wider text-[#535768]">
                    Menit
                  </p>
                  <div className="grid grid-cols-2 gap-1 max-h-52 overflow-y-auto pr-1">
                    {MINUTES.map((min) => {
                      const active = min === selectedMinute;
                      return (
                        <button
                          key={min}
                          type="button"
                          onClick={() => handleSelectMinute(min)}
                          className={cn(
                            "rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-colors",
                            active
                              ? "bg-[#6161ff] text-white"
                              : "text-[#323338] hover:bg-[#f0f3ff] hover:text-[#6161ff]"
                          )}
                        >
                          {min}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 border-t border-[#dddfeb]/80 bg-[#f8f9fe] px-3 py-2.5">
                {clearable && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                    className="rounded-full px-3 py-1.5 text-xs font-medium text-[#535768] hover:bg-[#f0f3ff]"
                  >
                    Kosongkan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onChange(`${selectedHour}:${selectedMinute}`);
                    setOpen(false);
                  }}
                  className="rounded-full bg-[#6161ff] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#5555df]"
                >
                  Terapkan
                </button>
              </div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
