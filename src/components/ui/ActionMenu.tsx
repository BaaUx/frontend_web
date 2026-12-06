import { cn } from "@/lib/utils";
import { Loader2, MoreHorizontal, type LucideIcon } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export interface ActionMenuItem {
  key: string;
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  disabled?: boolean;
  busy?: boolean;
  danger?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  label?: string;
}

interface MenuPosition {
  right: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

const MENU_GAP = 6;
const MENU_WIDTH = 224;
const VIEWPORT_MARGIN = 8;

export function ActionMenu({ items, label = "Más acciones" }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const itemsRef = useRef(items);
  const pendingFocusRef = useRef(false);
  const menuId = useId();

  useLayoutEffect(() => {
    itemsRef.current = items;
  });

  const closeMenu = useCallback((focusTrigger = false) => {
    setOpen(false);
    setPosition(null);
    setActiveIndex(-1);
    pendingFocusRef.current = false;
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const openMenu = useCallback(() => {
    pendingFocusRef.current = true;
    setOpen(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const menuHeight = menu?.offsetHeight ?? 0;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < menuHeight + MENU_GAP && spaceAbove > MENU_GAP;

    const right = Math.max(
      VIEWPORT_MARGIN,
      Math.min(
        viewportWidth - rect.right,
        Math.max(VIEWPORT_MARGIN, viewportWidth - MENU_WIDTH - VIEWPORT_MARGIN),
      ),
    );
    const available = openUp
      ? spaceAbove - MENU_GAP - VIEWPORT_MARGIN
      : spaceBelow - MENU_GAP - VIEWPORT_MARGIN;

    setPosition(
      openUp
        ? {
            right,
            bottom: viewportHeight - rect.top + MENU_GAP,
            maxHeight: Math.max(0, available),
          }
        : {
            right,
            top: rect.bottom + MENU_GAP,
            maxHeight: Math.max(0, available),
          },
    );
  }, []);

  const focusItem = useCallback((index: number) => {
    setActiveIndex(index);
    itemRefs.current[index]?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      setActiveIndex(-1);
      pendingFocusRef.current = false;
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  useLayoutEffect(() => {
    if (!open || !position || !pendingFocusRef.current) return;
    pendingFocusRef.current = false;
    const firstEnabled = itemsRef.current.findIndex((item) => !item.disabled);
    if (firstEnabled >= 0) focusItem(firstEnabled);
  }, [open, position, focusItem]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      closeMenu();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      closeMenu(true);
    };
    const handleScroll = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && menuRef.current?.contains(target)) return;
      closeMenu();
    };
    const handleResize = () => closeMenu();

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, closeMenu]);

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      closeMenu();
      return;
    }

    const enabledIndexes = itemsRef.current
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (enabledIndexes.length === 0) return;

    const currentPos = enabledIndexes.indexOf(activeIndex);
    let nextPos = currentPos;

    if (event.key === "ArrowDown") {
      nextPos = currentPos < 0 ? 0 : (currentPos + 1) % enabledIndexes.length;
    } else if (event.key === "ArrowUp") {
      nextPos = currentPos <= 0 ? enabledIndexes.length - 1 : currentPos - 1;
    } else if (event.key === "Home") {
      nextPos = 0;
    } else if (event.key === "End") {
      nextPos = enabledIndexes.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    focusItem(enabledIndexes[nextPos]);
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    openMenu();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={label}
        title={label}
        onClick={() => {
          if (open) {
            closeMenu();
            return;
          }
          openMenu();
        }}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200",
          open && "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
        )}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={label}
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            style={
              position
                ? {
                    right: position.right,
                    top: position.top,
                    bottom: position.bottom,
                    maxHeight: position.maxHeight,
                  }
                : { visibility: "hidden" }
            }
            className="fixed z-[60] w-56 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-lg outline-none dark:border-stone-800 dark:bg-stone-900"
          >
            {items.map((item, index) => (
              <button
                key={item.key}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                onClick={() => {
                  closeMenu();
                  item.onSelect();
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] outline-none transition",
                  item.danger
                    ? "text-rose-600 hover:bg-rose-50 focus:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 dark:focus:bg-rose-500/10"
                    : "text-stone-600 hover:bg-stone-100 focus:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 dark:focus:bg-stone-800",
                  item.disabled &&
                    "cursor-not-allowed opacity-50 hover:bg-transparent focus:bg-transparent dark:hover:bg-transparent dark:focus:bg-transparent",
                )}
              >
                {item.busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <item.icon className="h-4 w-4" />
                )}
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
