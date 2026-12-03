import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Camera, Mic, Pencil, Plus } from "lucide-react";

gsap.registerPlugin(useGSAP);

export type DockAction = "note" | "draw" | "voice" | "camera";

type NotesDockProps = {
  onAction?: (action: DockAction) => void;
};

const QUICK_TOOLS = [
  { id: "draw" as const, label: "Sketch note", icon: Pencil },
  { id: "voice" as const, label: "Voice note", icon: Mic },
  { id: "camera" as const, label: "Photo note", icon: Camera },
];

const NotesDock = ({ onAction }: NotesDockProps) => {
  const dockRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(true);

  const { contextSafe } = useGSAP(
    () => {
      gsap.from(".dock-shell", {
        y: 28,
        opacity: 0,
        scale: 0.94,
        duration: 0.55,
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
    { scope: dockRef },
  );

  const handleHover = contextSafe((selector: string, hovering: boolean) => {
    gsap.to(selector, {
      scale: hovering ? 1.06 : 1,
      duration: 0.22,
      ease: "power2.out",
    });
  });

  const handlePress = contextSafe(
    (selector: string, action: DockAction, rotatePlus = false) => {
      gsap
        .timeline()
        .to(selector, { scale: 0.92, duration: 0.09, ease: "power2.in" })
        .to(selector, { scale: 1, duration: 0.35, ease: "elastic.out(1, 0.5)" });

      if (rotatePlus) {
        gsap.to(".dock-plus-icon", {
          rotation: "+=90",
          duration: 0.35,
          ease: "back.out(1.7)",
        });
      }

      onAction?.(action);
    },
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

  // Tuned dimensions matching reference proportions:
  // Outer circle: 58px | Inner white circle: 48px (creates crisp 5px dark rim)
  // Gap: 4px (creates thick, unbroken concave metaball necks)
  const OUTER_SIZE = 58;
  const INNER_SIZE = 48;
  const GAP = 4;

  return (
    <div
      ref={dockRef}
      style={{
        position: "sticky",
        bottom: 12,
        zIndex: 30,
        width: "100%",
        paddingTop: 30,
      }}
    >
      {/* Gooey filter tuned for thick, smooth concave necks without splitting */}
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

      <div
        className="dock-shell"
        style={{
          position: "relative",
          width: "100%",
          height: OUTER_SIZE,
          filter: "drop-shadow(0 10px 22px rgba(0, 0, 0, 0.55))",
        }}
      >
        {/* LAYER 1: Dark Connected Metaball Body */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            gap: GAP,
            filter: "url(#notes-dock-goo)",
            pointerEvents: "none",
          }}
        >
          {/* Flexible left pill fills remaining container width cleanly */}
          <div
            style={{
              flex: 1,
              height: OUTER_SIZE,
              borderRadius: 9999,
              backgroundColor: "#2b2b2e",
            }}
          />
          {QUICK_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="dock-tool-node"
              style={{
                width: OUTER_SIZE,
                height: OUTER_SIZE,
                borderRadius: "50%",
                backgroundColor: "#2b2b2e",
                flexShrink: 0,
              }}
            />
          ))}
        </div>

        {/* LAYER 2: Crisp White Circular Buttons & Label */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: OUTER_SIZE,
            display: "flex",
            alignItems: "center",
            gap: GAP,
          }}
        >
          {/* Left "+ Add note" Pill */}
          <div
            className="dock-add-pill"
            onMouseEnter={() => handleHover(".dock-add-pill", true)}
            onMouseLeave={() => handleHover(".dock-add-pill", false)}
            onClick={() => handlePress(".dock-add-pill", "note", true)}
            style={{
              flex: 1,
              height: OUTER_SIZE,
              padding: "0 16px 0 5px",
              borderRadius: 9999,
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              userSelect: "none",
              minWidth: 0,
            }}
          >
            <button
              type="button"
              aria-label="Add note"
              className="dock-inner-circle"
              style={{
                width: INNER_SIZE,
                height: INNER_SIZE,
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <Plus
                className="dock-plus-icon"
                size={23}
                strokeWidth={2.5}
                color="#4285f4"
              />
            </button>

            <span
              onDoubleClick={(e) => {
                e.stopPropagation();
                toggleTools();
              }}
              style={{
                color: "#f4f4f5",
                fontSize: 15,
                fontWeight: 500,
                letterSpacing: "-0.01em",
                whiteSpace: "nowrap",
              }}
            >
              Add note
            </span>
          </div>

          {/* Right 3 Circular Action Buttons */}
          {QUICK_TOOLS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              className={`dock-tool-node dock-btn-${id}`}
              onMouseEnter={() => handleHover(`.dock-btn-${id}`, true)}
              onMouseLeave={() => handleHover(`.dock-btn-${id}`, false)}
              onClick={() => handlePress(`.dock-btn-${id}`, id)}
              style={{
                width: OUTER_SIZE,
                height: OUTER_SIZE,
                borderRadius: "50%",
                backgroundColor: "transparent",
                border: "none",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <span
                className="dock-inner-circle"
                style={{
                  width: INNER_SIZE,
                  height: INNER_SIZE,
                  borderRadius: "50%",
                  backgroundColor: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={20} strokeWidth={1.85} color="#2c2c30" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotesDock;