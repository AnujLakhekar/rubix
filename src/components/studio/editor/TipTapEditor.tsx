import { useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";

type EditorUpdateHandler = (content: string) => void;

const useTiptapEditor = (
  initialContent = "<h1>Untitled note</h1><p></p>",
  onUpdate?: EditorUpdateHandler,
) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TextStyle,
      Color,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "creator-prose",
        "aria-label": "Note content",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onUpdate?.(currentEditor.getHTML());
    },
  });

  const editorState = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      if (!currentEditor) return null;

      return {
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
        isBoldActive: currentEditor.isActive("bold"),
        isItalicActive: currentEditor.isActive("italic"),
        isUnderlineActive: currentEditor.isActive("underline"),
        isStrikeActive: currentEditor.isActive("strike"),
        isCodeActive: currentEditor.isActive("code"),
        isLinkActive: currentEditor.isActive("link"),
        isBulletListActive: currentEditor.isActive("bulletList"),
        isOrderedListActive: currentEditor.isActive("orderedList"),
        isTaskListActive: currentEditor.isActive("taskList"),
        isBlockquoteActive: currentEditor.isActive("blockquote"),
        isCodeBlockActive: currentEditor.isActive("codeBlock"),
        isHeadingOne: currentEditor.isActive("heading", { level: 1 }),
        isHeadingTwo: currentEditor.isActive("heading", { level: 2 }),
        isHeadingThree: currentEditor.isActive("heading", { level: 3 }),
        textColor: currentEditor.getAttributes("textStyle").color ?? "",
        textAlign:
          currentEditor.getAttributes("paragraph").textAlign ||
          currentEditor.getAttributes("heading").textAlign ||
          "left",
      };
    },
  });

  return { editor, editorState };
};

export default useTiptapEditor;
