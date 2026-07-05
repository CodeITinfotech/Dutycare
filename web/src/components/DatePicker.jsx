"use client";
import { useState, useRef, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { format, isValid } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Modern popover date picker.
 * Props:
 *  - value: string (yyyy-MM-dd) or Date
 *  - onChange: (dateString: string) => void
 *  - placeholder: string
 *  - label: string
 *  - required: bool
 *  - disabled: bool
 *  - minDate: Date
 *  - maxDate: Date
 */
export default function DatePicker({
  value,
  onChange,
  placeholder = "Select date",
  label,
  required,
  disabled,
  minDate,
  maxDate,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Parse incoming value to a Date
  const selected = value
    ? value instanceof Date
      ? isValid(value)
        ? value
        : undefined
      : isValid(new Date(value))
        ? new Date(value)
        : undefined
    : undefined;

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = (date) => {
    if (!date) {
      onChange?.("");
    } else {
      onChange?.(format(date, "yyyy-MM-dd"));
    }
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.("");
  };

  return (
    <div className="space-y-2" ref={ref}>
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1">
          {label}
          {required && <span className="text-red-400">*</span>}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-all duration-150 bg-white
            ${
              open
                ? "border-[#2563EB] ring-4 ring-[#2563EB]/10 shadow-sm"
                : "border-[#E5E7EB] hover:border-gray-300 hover:shadow-sm"
            }
            ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          `}
        >
          <span className="flex items-center gap-2.5">
            <CalendarDays
              size={16}
              className={selected ? "text-[#2563EB]" : "text-gray-400"}
            />
            <span
              className={
                selected ? "text-gray-900 font-medium" : "text-gray-400"
              }
            >
              {selected ? format(selected, "MMMM d, yyyy") : placeholder}
            </span>
          </span>
          <span className="flex items-center gap-1">
            {selected && !disabled && (
              <span
                role="button"
                onClick={handleClear}
                className="p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X size={13} />
              </span>
            )}
            <ChevronRight
              size={14}
              className={`text-gray-400 transition-transform ${open ? "rotate-90" : ""}`}
            />
          </span>
        </button>

        {open && (
          <div className="absolute z-50 mt-2 left-0 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl p-3 animate-in fade-in zoom-in-95 duration-150">
            <style>{`
              .rdp-custom .rdp-root {
                --rdp-accent-color: #2563EB;
                --rdp-accent-background-color: #EFF6FF;
                --rdp-day_button-border-radius: 10px;
                --rdp-day-height: 36px;
                --rdp-day-width: 36px;
                font-family: inherit;
              }
              .rdp-custom .rdp-month_caption {
                font-weight: 700;
                font-size: 0.875rem;
                color: #111827;
                padding: 4px 8px 8px;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              .rdp-custom .rdp-weekday {
                font-size: 0.7rem;
                font-weight: 700;
                color: #9CA3AF;
                text-transform: uppercase;
                letter-spacing: 0.05em;
              }
              .rdp-custom .rdp-day_button {
                font-size: 0.8rem;
                font-weight: 500;
                color: #374151;
                border-radius: 10px;
                transition: all 0.1s;
              }
              .rdp-custom .rdp-day_button:hover {
                background: #EFF6FF;
                color: #2563EB;
              }
              .rdp-custom .rdp-selected .rdp-day_button {
                background: #2563EB !important;
                color: white !important;
                font-weight: 700;
                box-shadow: 0 2px 8px rgba(37,99,235,0.3);
              }
              .rdp-custom .rdp-today .rdp-day_button {
                color: #2563EB;
                font-weight: 700;
                border: 2px solid #93C5FD;
              }
              .rdp-custom .rdp-today.rdp-selected .rdp-day_button {
                color: white;
                border-color: transparent;
              }
              .rdp-custom .rdp-outside .rdp-day_button {
                color: #D1D5DB;
              }
              .rdp-custom .rdp-nav {
                display: flex;
                gap: 4px;
                align-items: center;
              }
              .rdp-custom .rdp-nav button {
                border: 1px solid #E5E7EB;
                border-radius: 8px;
                padding: 4px;
                background: white;
                color: #6B7280;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.1s;
              }
              .rdp-custom .rdp-nav button:hover {
                background: #F3F4F6;
                border-color: #D1D5DB;
                color: #111827;
              }
              .rdp-custom .rdp-caption_label {
                font-size: 0.875rem;
                font-weight: 700;
                color: #111827;
              }
              .rdp-custom .rdp-months {
                gap: 0;
              }
            `}</style>
            <div className="rdp-custom">
              <DayPicker
                mode="single"
                selected={selected}
                onSelect={handleSelect}
                disabled={[
                  ...(minDate ? [{ before: minDate }] : []),
                  ...(maxDate ? [{ after: maxDate }] : []),
                ]}
                defaultMonth={selected || new Date()}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
