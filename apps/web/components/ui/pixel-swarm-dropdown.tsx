"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { animateSwarm } from "./pixel-swarm";
import "./pixel-swarm-dropdown.css";

export interface PixelSwarmOption {
  label: string;
  detail: string;
  color: string;
  icon: LucideIcon;
}
export interface PixelSwarmDropdownProps {
  id: string;
  label: string;
  value: number;
  options: readonly PixelSwarmOption[];
  disabled?: boolean;
  dark?: boolean;
  onChange: (index: number) => void;
}
type Phase = "closed" | "opening" | "open" | "closing";
const accent = (color: string) => ({ "--swarm-color": color }) as CSSProperties;

export function PixelSwarmDropdown({
  id,
  label,
  value,
  options,
  disabled,
  dark,
  onChange,
}: PixelSwarmDropdownProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [phase, setPhase] = useState<Phase>("closed");
  const [cursor, highlight] = useState(value);
  const mounted = phase !== "closed";
  const expanded = phase === "opening" || phase === "open";
  const selected = options[value];
  const Icon = selected.icon;

  function open(at = value) {
    highlight(at);
    setPhase("opening");
  }
  function choose(index: number) {
    if (!expanded || disabled) return;
    setPhase("closing");
    trigger.current?.focus({ preventScroll: true });
    if (index !== value) onChange(index);
  }

  useLayoutEffect(() => {
    const button = trigger.current,
      panel = layer.current,
      list = menu.current;
    if (!mounted || !button || !panel || !list) return;
    const view = window.visualViewport;
    const dismiss = () => setPhase("closed");
    const place = () => {
      const r = button.getBoundingClientRect();
      const left = view?.offsetLeft ?? 0,
        top = view?.offsetTop ?? 0;
      const width = view?.width ?? innerWidth,
        height = view?.height ?? innerHeight;
      const bottom = top + height;
      if (r.bottom < top || r.top > bottom || !r.width) {
        dismiss();
        return;
      }
      const below = bottom - r.bottom - 18,
        above = r.top - top - 18;
      const up = below < list.scrollHeight + 2 && above > below;
      list.style.maxHeight =
        Math.max(48, Math.floor(up ? above : below)) + "px";
      panel.style.left =
        Math.round(
          Math.max(
            left + 10,
            Math.min(r.left, left + width - panel.offsetWidth - 10),
          ),
        ) + "px";
      panel.style.top =
        Math.round(up ? r.top - list.offsetHeight - 8 : r.bottom + 8) + "px";
      panel.dataset.side = up ? "top" : "bottom";
    };
    const outside = (e: Event) => {
      if (
        e.target instanceof Node &&
        !panel.contains(e.target) &&
        !button.contains(e.target)
      )
        setPhase("closing");
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(button);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    view?.addEventListener("resize", place);
    view?.addEventListener("scroll", place);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    window.addEventListener("blur", dismiss);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      view?.removeEventListener("resize", place);
      view?.removeEventListener("scroll", place);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
      window.removeEventListener("blur", dismiss);
    };
  }, [mounted]);

  useLayoutEffect(() => {
    const list = menu.current,
      button = trigger.current;
    if (!button || !list || phase === "open" || phase === "closed") return;
    const opening = phase === "opening";
    return animateSwarm(button, list, opening, () =>
      setPhase(opening ? "open" : "closed"),
    );
  }, [phase]);

  useLayoutEffect(() => {
    if (expanded)
      menu.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
  }, [cursor, expanded]);

  function handleKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Tab") {
      setPhase("closed");
      return;
    }
    if (e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      if (!expanded) return;
      setPhase("closing");
    } else if (e.key === "Enter" || e.key === " ") {
      // The native button already dispatches a click for Enter and Space.
      if (e.repeat) e.preventDefault();
      e.stopPropagation();
      return;
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (expanded)
        highlight(
          (cursor + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
            options.length,
        );
      else open();
    } else {
      const target =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? options.length - 1
            : e.key.length === 1
              ? options.findIndex((o) =>
                  o.label.toLowerCase().startsWith(e.key.toLowerCase()),
                )
              : -1;
      if (target < 0) return;
      if (expanded) highlight(target);
      else open(target);
    }
    e.preventDefault();
    e.stopPropagation();
  }
  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        className="swarm-trigger"
        data-dark={dark}
        style={accent(selected.color)}
        role="combobox"
        aria-label={label}
        aria-describedby={listId + "-value"}
        aria-expanded={expanded}
        aria-haspopup="listbox"
        aria-controls={mounted ? listId : undefined}
        aria-activedescendant={expanded ? listId + "-" + cursor : undefined}
        disabled={disabled}
        onKeyDown={handleKey}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          if (!expanded) open();
          else if (e.detail === 0) choose(cursor);
          else setPhase("closing");
        }}
      >
        <Icon key={selected.label} aria-hidden />
        <span key={value} id={listId + "-value"}>
          {selected.label}
        </span>
        <ChevronDown aria-hidden />
      </button>
      {mounted &&
        createPortal(
          <div
            ref={layer}
            className="swarm-layer"
            data-dark={dark}
            data-phase={phase}
          >
            <div
              ref={menu}
              className="swarm-list"
              role="listbox"
              id={listId}
              aria-label={label}
              aria-hidden={!expanded}
            >
              {options.map(({ label: name, detail, icon: Glyph, color }, i) => (
                <div
                  key={name}
                  id={listId + "-" + i}
                  role="option"
                  aria-label={name}
                  aria-selected={i === value}
                  data-current={i === cursor}
                  className="swarm-item"
                  style={accent(color)}
                  onPointerMove={(e) => {
                    if (e.pointerType === "mouse") highlight(i);
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                >
                  <span className="swarm-symbol">
                    <Glyph aria-hidden size={18} />
                  </span>
                  <span>
                    <strong>{name}</strong>
                    <small>{detail}</small>
                  </span>
                  {i === value && (
                    <Check aria-hidden size={17} strokeWidth={2.4} />
                  )}
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
export default PixelSwarmDropdown;
