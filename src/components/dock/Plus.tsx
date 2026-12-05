import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Box,
  DropdownMenu,
  Flex,
  IconButton,
  Text,
} from "@radix-ui/themes";
import {
  Camera,
  CheckSquare,
  FileText,
  Lock,
  Mic,
  Pencil,
  Plus,
} from "lucide-react";
import type { DockAction, NotesDockProps } from "../../types/types";
import { generateShortId } from "../../utils/uuid";

gsap.registerPlugin(useGSAP);

export type NoteCreatorVariant =
  | "default"
  | "checkbox"
  | "locked"
  | "draw"
  | "voice"
  | "camera";

const QUICK_TOOLS = [
  { id: "draw" as const, label: "Sketch note", icon: Pencil },
  { id: "voice" as const, label: "Voice note", icon: Mic },
  { id: "camera" as const, label: "Photo note", icon: Camera },
];

const NotesDock = ({ onAction }: NotesDockProps) => {
  const dockRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const { contextSafe } = useGSAP(
    () => {
      gsap.from(".dock-shell", {
        y: 24,
        opacity: 0,
        scale: 0.95,
        duration: 0.5,
        ease: "back.out(1.5)",
      });

      gsap.from(".dock-inner-circle", {
        scale: 0.4,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        delay: 0.1,
        ease: "back.out(1.7)",
      });
    },
    { scope: dockRef }
  );

  const goToCreator = (variant: NoteCreatorVariant) => {
    const id = generateShortId();
    navigate(`/c/${encodeURIComponent(variant)}/${id}`);
  };

  const handleHover = contextSafe((selector: string, hovering: boolean) => {
    gsap.to(selector, {
      scale: hovering ? 1.05 : 1,
      duration: 0.2,
      ease: "power2.out",
    });
  });

  const handlePress = contextSafe(
    (
      selector: string,
      action: DockAction,
      variant?: NoteCreatorVariant,
      rotatePlus = false
    ) => {
      gsap
        .timeline()
        .to(selector, { scale: 0.93, duration: 0.09, ease: "power2.in" })
        .to(selector, {
          scale: 1,
          duration: 0.35,
          ease: "elastic.out(1, 0.5)",
        });

      if (rotatePlus) {
        gsap.to(".dock-plus-icon", {
          rotation: "+=90",
          duration: 0.35,
          ease: "back.out(1.7)",
        });
      }

      onAction?.(action);
      if (variant && action === "note") {
        goToCreator(variant);
      }
    }
  );

  const toggleTools = contextSafe(() => {
    const next = !expanded;
    setExpanded(next);

    if (next) {
      gsap.to(".dock-tool-node", {
        x: 0,
        scale: 1,
        opacity: 1,
        pointerEvents: "auto",
        duration: 0.4,
        stagger: 0.04,
        ease: "back.out(1.6)",
      });
    } else {
      gsap.to(".dock-tool-node", {
        x: -44,
        scale: 0.3,
        opacity: 0,
        pointerEvents: "none",
        duration: 0.28,
        stagger: { each: 0.03, from: "end" },
        ease: "power2.in",
      });
    }
  });

  const OUTER_SIZE = 58;
  const INNER_SIZE = 48;
  const GAP = 4;

  return (
    <Box
      ref={dockRef}
      pt="5"
      style={{
        position: "sticky",
        bottom: 12,
        zIndex: 30,
        width: "100%",
      }}
    >
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: "absolute" }}
      >
        <defs>
          <filter id="notes-dock-goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="6.5"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <Box
        className="dock-shell"
        style={{
          position: "relative",
          width: "100%",
          height: OUTER_SIZE,
        }}
      >
        {/* LAYER 1: Connected Metaball Body */}
        <Flex
          aria-hidden="true"
          align="center"
          style={{
            position: "absolute",
            inset: 0,
            gap: GAP,
            filter: "url(#notes-dock-goo)",
            pointerEvents: "none",
          }}
        >
          <Box
            style={{
              flex: 1,
              height: OUTER_SIZE,
              borderRadius: "9999px",
              backgroundColor: "var(--gray-3)",
            }}
          />
          {QUICK_TOOLS.map((tool) => (
            <Box
              key={tool.id}
              className="dock-tool-node"
              style={{
                width: OUTER_SIZE,
                height: OUTER_SIZE,
                borderRadius: "50%",
                backgroundColor: "var(--gray-3)",
                flexShrink: 0,
              }}
            />
          ))}
        </Flex>

        {/* LAYER 2: Interactive Controls */}
        <Flex
          align="center"
          style={{
            position: "relative",
            width: "100%",
            height: OUTER_SIZE,
            gap: GAP,
          }}
        >
          {/* Add Note Pill + Variant Dropdown */}
          <DropdownMenu.Root
            open={menuOpen}
            onOpenChange={(open) => {
              setMenuOpen(open);
              gsap.to(".dock-plus-icon", {
                rotation: open ? 45 : 0,
                duration: 0.3,
                ease: "back.out(1.7)",
              });
            }}
          >
            <DropdownMenu.Trigger>
              <Flex
                align="center"
                className="dock-add-pill"
                onMouseEnter={() => handleHover(".dock-add-pill", true)}
                onMouseLeave={() => handleHover(".dock-add-pill", false)}
                style={{
                  flex: 1,
                  height: OUTER_SIZE,
                  padding: "0 16px 0 5px",
                  borderRadius: "9999px",
                  gap: 10,
                  cursor: "pointer",
                  userSelect: "none",
                  minWidth: 0,
                }}
              >
                <IconButton
                  type="button"
                  aria-label="Add note"
                  className="dock-inner-circle"
                  radius="full"
                  variant="solid"
                  style={{
                    width: INNER_SIZE,
                    height: INNER_SIZE,
                    backgroundColor: "#ffffff",
                    color: "var(--blue-9)",
                    flexShrink: 0,
                    cursor: "pointer",
                  }}
                >
                  <Plus className="dock-plus-icon" size={23} strokeWidth={2.5} />
                </IconButton>

                <Text
                  size="3"
                  weight="medium"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    toggleTools();
                  }}
                  style={{
                    color: "var(--gray-12)",
                    letterSpacing: "-0.01em",
                    whiteSpace: "nowrap",
                  }}
                >
                  Add note
                </Text>
              </Flex>
            </DropdownMenu.Trigger>

            <DropdownMenu.Content side="top" align="start" sideOffset={12}>
              <DropdownMenu.Item
                shortcut="⌘ N"
                onSelect={() => {
                  onAction?.("note");
                  goToCreator("default");
                }}
              >
                <FileText size={15} />
                Standard Note
              </DropdownMenu.Item>

              <DropdownMenu.Item
                shortcut="⌘ T"
                onSelect={() => {
                  onAction?.("note");
                  goToCreator("checkbox");
                }}
              >
                <CheckSquare size={15} />
                Checklist Card
              </DropdownMenu.Item>

              <DropdownMenu.Separator />

              <DropdownMenu.Item
                shortcut="⌘ L"
                onSelect={() => {
                  onAction?.("note");
                  goToCreator("locked");
                }}
              >
                <Lock size={15} />
                Locked Note
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          {/* Quick Tool Buttons (Sketch / Voice / Camera) */}
          {QUICK_TOOLS.map(({ id, label, icon: Icon }) => (
            <Flex
              key={id}
              align="center"
              justify="center"
              className={`dock-tool-node dock-btn-${id}`}
              onMouseEnter={() => handleHover(`.dock-btn-${id}`, true)}
              onMouseLeave={() => handleHover(`.dock-btn-${id}`, false)}
              onClick={() => handlePress(`.dock-btn-${id}`, id, id)}
              style={{
                width: OUTER_SIZE,
                height: OUTER_SIZE,
                flexShrink: 0,
              }}
            >
              <IconButton
                type="button"
                aria-label={label}
                className="dock-inner-circle"
                radius="full"
                variant="solid"
                style={{
                  width: INNER_SIZE,
                  height: INNER_SIZE,
                  backgroundColor: "#ffffff",
                  color: "#2c2c30",
                  cursor: "pointer",
                }}
              >
                <Icon size={20} strokeWidth={1.85} />
              </IconButton>
            </Flex>
          ))}
        </Flex>
      </Box>
    </Box>
  );
};

export default NotesDock;