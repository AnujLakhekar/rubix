import {
  Badge,
  Box,
  Button,
  Flex,
  IconButton,
  ScrollArea,
  Select,
  Text,
  TextField,
  Theme,
  Tooltip,
  useThemeContext,
} from "@radix-ui/themes";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Code,
  CornerDownLeft,
  Eraser,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pencil,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Bold,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { BubbleMenu } from '@tiptap/react/menus'
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent } from "@tiptap/react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import useTiptapEditor from "./editor/TipTapEditor";

type StoredContent = {
  content: string;
  title: string;
  failed: boolean;
};

type ToolbarButtonProps = {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const defaultTitle = "Purpose of life";

const defaultContent = [
  "<p>The meaning of life is built from the small things that help us feel present, connected, and curious.</p>",
  "<p>The goal can be seen below</p>",
  '<ul data-type="taskList">',
  '<li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Get up before 5am</p></div></li>',
  '<li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Fibrous breakfast</p></div></li>',
  '<li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>15 to 20 minutes of short exercise</p></div></li>',
  "</ul>",
].join("");

const colors = [
  { name: "Default", value: "", swatch: "var(--gray-a4)" },
  { name: "White / Ink", value: "#ffffff", swatch: "#ffffff" },
  { name: "Blue", value: "#3478f6", swatch: "#3478f6" },
  { name: "Orange", value: "#fa5c35", swatch: "#fa5c35" },
  { name: "Teal", value: "#09b99c", swatch: "#09b99c" },
  { name: "Yellow", value: "#e5e038", swatch: "#e5e038" },
];

const loadContent = (key: string): StoredContent => {
  try {
    return {
      content: window.localStorage.getItem(key) ?? defaultContent,
      title: window.localStorage.getItem(`${key}:title`) ?? defaultTitle,
      failed: false,
    };
  } catch {
    return { content: defaultContent, title: defaultTitle, failed: true };
  }
};

const ToolbarButton = ({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: ToolbarButtonProps) => (
  <Tooltip content={label}>
    <IconButton
      aria-label={label}
      aria-pressed={active}
      color={active ? "blue" : "gray"}
      disabled={disabled}
      highContrast={!active}
      onClick={onClick}
      onMouseDown={(event) => event.preventDefault()}
      radius="full"
      size="2"
      variant={active ? "solid" : "ghost"}
    >
      {children}
    </IconButton>
  </Tooltip>
);

const CreatorEditor = ({ id }: { id: string }) => {
  const storageKey = `rubix:creator:v2:${id}`;
  const themeContext = useThemeContext();
  const isDarkTheme = themeContext.appearance === "dark";

  const [storedContent] = useState(() => loadContent(storageKey));
  const [title, setTitle] = useState(storedContent.title);
  const [saveFailed, setSaveFailed] = useState(storedContent.failed);
  const [linkPanelOpen, setLinkPanelOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [isToolboxExpanded, setIsToolboxExpanded] = useState(true);

  const collapsibleRef = useRef<HTMLDivElement | null>(null);
  const handleBarRef = useRef<HTMLDivElement | null>(null);
  const colorInputRef = useRef<HTMLInputElement | null>(null);

  const saveContent = useCallback(
    (content: string) => {
      try {
        window.localStorage.setItem(storageKey, content);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    },
    [storageKey],
  );

  const { editor, editorState } = useTiptapEditor(
    storedContent.content,
    saveContent,
  );

  // GSAP Expand / Collapse Animation for the Bottom Toolbox
  useEffect(() => {
    const el = collapsibleRef.current;
    if (!el) return;

    gsap.killTweensOf(el);

    if (isToolboxExpanded) {
      gsap.set(el, { display: "block", overflow: "hidden" });
      gsap.fromTo(
        el,
        { height: el.offsetHeight, opacity: 0.4, y: 10 },
        {
          height: "auto",
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: "power3.out",
          clearProps: "overflow",
        },
      );
    } else {
      gsap.to(el, {
        height: 0,
        opacity: 0,
        y: 8,
        duration: 0.28,
        ease: "power2.inOut",
        overflow: "hidden",
        onComplete: () => {
          gsap.set(el, { display: "none" });
        },
      });
    }

    if (handleBarRef.current) {
      gsap.fromTo(
        handleBarRef.current,
        { scaleX: 0.8 },
        { scaleX: 1, duration: 0.25, ease: "back.out(2)" },
      );
    }
  }, [isToolboxExpanded]);

  const editorText = editor?.getText().trim() ?? "";
  const wordCount = editorText ? editorText.split(/\s+/).length : 0;

  const applyLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor) return;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: linkUrl.trim() })
      .run();
    setLinkPanelOpen(false);
  };

  const handleClipboardAction = async (action: "cut" | "copy" | "paste") => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, " ");

    try {
      if (action === "copy" && selectedText) {
        await navigator.clipboard.writeText(selectedText);
      } else if (action === "cut" && selectedText) {
        await navigator.clipboard.writeText(selectedText);
        editor.chain().focus().deleteSelection().run();
      } else if (action === "paste") {
        const text = await navigator.clipboard.readText();
        editor.chain().focus().insertContent(text).run();
      }
    } catch {
      editor.chain().focus().run();
    }
  };

  const toolbarState = editorState ?? {
    canUndo: false,
    canRedo: false,
    isBoldActive: false,
    isItalicActive: false,
    isUnderlineActive: false,
    isStrikeActive: false,
    isCodeActive: false,
    isLinkActive: false,
    isBulletListActive: false,
    isOrderedListActive: false,
    isTaskListActive: false,
    isBlockquoteActive: false,
    isCodeBlockActive: false,
    isHeadingOne: false,
    isHeadingTwo: false,
    isHeadingThree: false,
    textAlign: "left",
    textColor: "",
  };

  const currentHeadingValue = toolbarState.isHeadingOne
    ? "1"
    : toolbarState.isHeadingTwo
      ? "2"
      : toolbarState.isHeadingThree
        ? "3"
        : "paragraph";

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "2-digit",
  }).format(new Date());

  return (
    <Box
      className="creator-shell"
      data-appearance={isDarkTheme ? "dark" : "light"}
    >
      <Flex
        className="creator-device"
        direction="column"
        justify="between"
      >
        {/* Top Floating Circular Header Controls */}
        <Box asChild className="creator-header">
          <header>
            <Flex
              align="center"
              className="creator-header-inner"
              justify="between"
            >
              <IconButton
                asChild
                className="creator-circle-btn"
                color="gray"
                radius="full"
                size="3"
                variant="soft"
              >
                <Link aria-label="Back to notes" to="/notes">
                  <ChevronLeft aria-hidden="true" size={20} />
                </Link>
              </IconButton>

              <Flex align="center" className="creator-header-actions" gap="2">
                <Badge
                  aria-live="polite"
                  color={saveFailed ? "red" : "gray"}
                  radius="full"
                  size="1"
                  variant="soft"
                >
                  {saveFailed ? (
                    "Not saved"
                  ) : (
                    <Flex align="center" gap="1">
                      <Check aria-hidden="true" size={11} />
                      Saved
                    </Flex>
                  )}
                </Badge>

                <Tooltip content="Focus editor">
                  <IconButton
                    aria-label="Focus note"
                    className="creator-circle-btn"
                    color="gray"
                    onClick={() => editor?.commands.focus()}
                    radius="full"
                    size="3"
                    variant="soft"
                  >
                    <Pencil aria-hidden="true" size={17} />
                  </IconButton>
                </Tooltip>
              </Flex>
            </Flex>
          </header>
        </Box>

        {/* Main Scrollable Document Area */}
        <Box asChild className="creator-workspace" flexGrow="1" px="5" py="2">
          <main>
            <ScrollArea
              className="creator-editor-scroll"
              scrollbars="vertical"
              size="1"
              type="scroll"
            >
              <Flex
                className="creator-editor-content"
                direction="column"
                gap="1"
              >
              <input
                aria-label="Note title"
                className="creator-title-bare"
                onChange={(event) => {
                  const nextTitle = event.currentTarget.value;
                  setTitle(nextTitle);
                  try {
                    window.localStorage.setItem(`${storageKey}:title`, nextTitle);
                    setSaveFailed(false);
                  } catch {
                    setSaveFailed(true);
                  }
                }}
                placeholder="Untitled note"
                type="text"
                value={title}
              />

              <Text className="creator-date" color="gray" size="2">
                {formattedDate}
              </Text>

              {/* Floating Selection Bubble Menu matching screenshot */}
              {editor && (
                <BubbleMenu
                  editor={editor}
                >
                  <Flex
                    align="center"
                    className="creator-selection-pill"
                    gap="1"
                    px="2"
                    py="1"
                  >
                    <Button
                      color="gray"
                      highContrast
                      onClick={() => handleClipboardAction("cut")}
                      size="1"
                      variant="ghost"
                    >
                      Cut
                    </Button>
                    <Button
                      color="gray"
                      highContrast
                      onClick={() => handleClipboardAction("copy")}
                      size="1"
                      variant="ghost"
                    >
                      Copy
                    </Button>
                    <Button
                      color="gray"
                      highContrast
                      onClick={() => handleClipboardAction("paste")}
                      size="1"
                      variant="ghost"
                    >
                      Paste
                    </Button>
                    <Button
                      color="gray"
                      highContrast
                      onClick={() =>
                        editor.chain().focus().unsetAllMarks().run()
                      }
                      size="1"
                      variant="ghost"
                    >
                      Clear
                    </Button>
                  </Flex>
                </BubbleMenu>
              )}

              <Box className="creator-prosemirror-wrap" mt="3">
                <EditorContent editor={editor} />
              </Box>
              </Flex>
            </ScrollArea>
          </main>
        </Box>

        {/* Bottom Expandable & Collapsible Format Sheet (Inherits active Radix Dark/Light Theme) */}
        <Theme
          appearance={isDarkTheme ? "dark" : "light"}
          asChild
          hasBackground={false}
        >
          <Box
            aria-label="Text formatting"
            className="creator-bottom-sheet"
            role="toolbar"
          >
            {/* Interactive Drag / Collapse Handle */}
            <Flex
              align="center"
              className="creator-sheet-handle-area"
              direction="column"
              justify="center"
              onClick={() => setIsToolboxExpanded((prev) => !prev)}
              pt="2"
              pb="1"
            >
              <Box className="creator-sheet-grabber" ref={handleBarRef} />
            </Flex>

            <Box px="4" pb="4">
              {/* Sheet Header Row */}
              <Flex align="center" justify="between" mb="2">
                <Flex align="center" gap="2">
                  <Text size="3" weight="medium">
                    Text format
                  </Text>
                  <Text color="gray" size="1">
                    · {wordCount} {wordCount === 1 ? "word" : "words"}
                  </Text>
                </Flex>

                <Flex align="center" gap="1">
                  <ToolbarButton
                    disabled={!toolbarState.canUndo}
                    label="Undo"
                    onClick={() => editor?.chain().focus().undo().run()}
                  >
                    <Undo2 aria-hidden="true" size={15} />
                  </ToolbarButton>
                  <ToolbarButton
                    disabled={!toolbarState.canRedo}
                    label="Redo"
                    onClick={() => editor?.chain().focus().redo().run()}
                  >
                    <Redo2 aria-hidden="true" size={15} />
                  </ToolbarButton>
                  <Tooltip
                    content={
                      isToolboxExpanded ? "Collapse toolbar" : "Expand toolbar"
                    }
                  >
                    <IconButton
                      aria-expanded={isToolboxExpanded}
                      aria-label={
                        isToolboxExpanded
                          ? "Collapse toolbar"
                          : "Expand toolbar"
                      }
                      color="gray"
                      onClick={() => setIsToolboxExpanded((prev) => !prev)}
                      radius="full"
                      size="2"
                      variant="ghost"
                    >
                      {isToolboxExpanded ? (
                        <ChevronDown aria-hidden="true" size={18} />
                      ) : (
                        <ChevronUp aria-hidden="true" size={18} />
                      )}
                    </IconButton>
                  </Tooltip>
                </Flex>
              </Flex>

              {/* GSAP Animated Collapsible Content */}
              <Box ref={collapsibleRef}>
                <Flex direction="column" gap="3">
                  {/* Row 1: Circular Color Swatches + Spectrum Picker */}
                  <Flex
                    align="center"
                    aria-label="Text color"
                    gap="2"
                    justify="between"
                    role="group"
                  >
                    {colors.map((color) => {
                      const isSelected = toolbarState.textColor === color.value;
                      return (
                        <Tooltip content={`${color.name} text`} key={color.name}>
                          <button
                            aria-label={`${color.name} text`}
                            aria-pressed={isSelected}
                            className={`creator-swatch-circle ${isSelected ? "is-selected" : ""}`}
                            onClick={() => {
                              if (!editor) return;
                              if (color.value) {
                                editor.chain().focus().setColor(color.value).run();
                              } else {
                                editor.chain().focus().unsetColor().run();
                              }
                            }}
                            onMouseDown={(event) => event.preventDefault()}
                            style={{ backgroundColor: color.swatch }}
                            type="button"
                          >
                            {isSelected && (
                              <Check
                                aria-hidden="true"
                                color={
                                  color.value === "#ffffff" ||
                                  color.value === "#e5e038"
                                    ? "#111111"
                                    : "#ffffff"
                                }
                                size={15}
                                strokeWidth={2.6}
                              />
                            )}
                          </button>
                        </Tooltip>
                      );
                    })}

                    {/* Rainbow Custom Color Picker Circle */}
                    <Tooltip content="Custom color">
                      <button
                        aria-label="Custom text color"
                        className="creator-swatch-circle creator-swatch-rainbow"
                        onClick={() => colorInputRef.current?.click()}
                        onMouseDown={(event) => event.preventDefault()}
                        type="button"
                      />
                    </Tooltip>
                    <input
                      aria-hidden="true"
                      onChange={(e) =>
                        editor?.chain().focus().setColor(e.target.value).run()
                      }
                      ref={colorInputRef}
                      style={{ display: "none" }}
                      type="color"
                    />
                  </Flex>

                  {/* Row 2: Pill Segmented Bar (B | I | U | S) */}
                  <Flex
                    align="center"
                    aria-label="Inline text styles"
                    className="creator-pill-group"
                    role="group"
                  >
                    <button
                      aria-label="Bold"
                      aria-pressed={toolbarState.isBoldActive}
                      className={`creator-pill-segment ${toolbarState.isBoldActive ? "is-active" : ""}`}
                      onClick={() => editor?.chain().focus().toggleBold().run()}
                      onMouseDown={(e) => e.preventDefault()}
                      type="button"
                    >
                      <Bold size={17} />
                    </button>
                    <button
                      aria-label="Italic"
                      aria-pressed={toolbarState.isItalicActive}
                      className={`creator-pill-segment ${toolbarState.isItalicActive ? "is-active" : ""}`}
                      onClick={() => editor?.chain().focus().toggleItalic().run()}
                      onMouseDown={(e) => e.preventDefault()}
                      type="button"
                    >
                      <Italic size={17} />
                    </button>
                    <button
                      aria-label="Underline"
                      aria-pressed={toolbarState.isUnderlineActive}
                      className={`creator-pill-segment ${toolbarState.isUnderlineActive ? "is-active" : ""}`}
                      onClick={() =>
                        editor?.chain().focus().toggleUnderline().run()
                      }
                      onMouseDown={(e) => e.preventDefault()}
                      type="button"
                    >
                      <Underline size={17} />
                    </button>
                    <button
                      aria-label="Strikethrough"
                      aria-pressed={toolbarState.isStrikeActive}
                      className={`creator-pill-segment ${toolbarState.isStrikeActive ? "is-active" : ""}`}
                      onClick={() => editor?.chain().focus().toggleStrike().run()}
                      onMouseDown={(e) => e.preventDefault()}
                      type="button"
                    >
                      <Strikethrough size={17} />
                    </button>
                  </Flex>

                  {/* Row 3: Alignment & Lists Pill Bar */}
                  <Flex
                    align="center"
                    aria-label="Alignment and lists"
                    className="creator-pill-bar"
                    justify="between"
                    px="2"
                    role="group"
                  >
                    <ToolbarButton
                      active={toolbarState.textAlign === "left"}
                      label="Align left"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("left").run()
                      }
                    >
                      <AlignLeft size={16} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.textAlign === "center"}
                      label="Align center"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("center").run()
                      }
                    >
                      <AlignCenter size={16} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.textAlign === "right"}
                      label="Align right"
                      onClick={() =>
                        editor?.chain().focus().setTextAlign("right").run()
                      }
                    >
                      <AlignRight size={16} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.isTaskListActive}
                      label="Checklist"
                      onClick={() =>
                        editor?.chain().focus().toggleTaskList().run()
                      }
                    >
                      <ListChecks size={16} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.isBulletListActive}
                      label="Bulleted list"
                      onClick={() =>
                        editor?.chain().focus().toggleBulletList().run()
                      }
                    >
                      <List size={16} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.isOrderedListActive}
                      label="Numbered list"
                      onClick={() =>
                        editor?.chain().focus().toggleOrderedList().run()
                      }
                    >
                      <ListOrdered size={16} />
                    </ToolbarButton>
                  </Flex>

                  {/* Row 4: Headings, Code, Quote, Link & Dividers */}
                  <Flex align="center" gap="1" justify="between" wrap="wrap">
                    <Select.Root
                      disabled={!editor}
                      onValueChange={(value) => {
                        if (!editor) return;
                        if (value === "paragraph") {
                          editor.chain().focus().setParagraph().run();
                        } else {
                          editor
                            .chain()
                            .focus()
                            .toggleHeading({
                              level: Number(value) as 1 | 2 | 3,
                            })
                            .run();
                        }
                      }}
                      size="1"
                      value={currentHeadingValue}
                    >
                      <Select.Trigger aria-label="Text style" variant="soft" />
                      <Select.Content position="popper">
                        <Select.Item value="paragraph">Body</Select.Item>
                        <Select.Item value="1">H1</Select.Item>
                        <Select.Item value="2">H2</Select.Item>
                        <Select.Item value="3">H3</Select.Item>
                      </Select.Content>
                    </Select.Root>

                    <ToolbarButton
                      active={toolbarState.isCodeActive}
                      label="Inline code"
                      onClick={() => editor?.chain().focus().toggleCode().run()}
                    >
                      <Code size={15} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.isBlockquoteActive}
                      label="Block quote"
                      onClick={() =>
                        editor?.chain().focus().toggleBlockquote().run()
                      }
                    >
                      <Quote size={15} />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Insert divider"
                      onClick={() =>
                        editor?.chain().focus().setHorizontalRule().run()
                      }
                    >
                      <Minus size={15} />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Line break"
                      onClick={() =>
                        editor?.chain().focus().setHardBreak().run()
                      }
                    >
                      <CornerDownLeft size={15} />
                    </ToolbarButton>
                    <ToolbarButton
                      active={toolbarState.isLinkActive || linkPanelOpen}
                      label="Add or edit link"
                      onClick={() => {
                        setLinkUrl(editor?.getAttributes("link").href ?? "");
                        setLinkPanelOpen((open) => !open);
                      }}
                    >
                      <Link2 size={15} />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Clear formatting"
                      onClick={() =>
                        editor
                          ?.chain()
                          .focus()
                          .clearNodes()
                          .unsetAllMarks()
                          .run()
                      }
                    >
                      <Eraser size={15} />
                    </ToolbarButton>
                  </Flex>

                  {/* Link Form */}
                  {linkPanelOpen && (
                    <Flex
                      align="center"
                      asChild
                      className="creator-pill-bar"
                      gap="2"
                      p="2"
                    >
                      <form onSubmit={applyLink}>
                        <Box flexGrow="1">
                          <TextField.Root
                            autoFocus
                            onChange={(e) => setLinkUrl(e.currentTarget.value)}
                            placeholder="https://example.com"
                            required
                            size="1"
                            type="url"
                            value={linkUrl}
                          />
                        </Box>
                        <Button radius="full" size="1" type="submit">
                          Apply
                        </Button>
                        {toolbarState.isLinkActive && (
                          <Button
                            color="red"
                            onClick={() => {
                              editor
                                ?.chain()
                                .focus()
                                .extendMarkRange("link")
                                .unsetLink()
                                .run();
                              setLinkPanelOpen(false);
                            }}
                            radius="full"
                            size="1"
                            type="button"
                            variant="soft"
                          >
                            Remove
                          </Button>
                        )}
                      </form>
                    </Flex>
                  )}
                </Flex>
              </Box>
            </Box>
          </Box>
        </Theme>
      </Flex>
    </Box>
  );
};

const CreatorMainWindow = () => {
  const { id = "new" } = useParams<{ id: string }>();
  return <CreatorEditor id={id} key={id} />;
};

export default CreatorMainWindow;