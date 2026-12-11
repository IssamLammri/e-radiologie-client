import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";

export function RichTextEditor({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (html: string) => void;
  label: string;
}) {
  const [sourceMode, setSourceMode] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit, Image.configure({ inline: true }), TableKit],
    content: value,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": label,
        "aria-multiline": "true",
        class: "rich-content",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  useEffect(() => {
    if (editor && !sourceMode && value !== editor.getHTML())
      editor.commands.setContent(value, { emitUpdate: false });
  }, [value, editor, sourceMode]);
  if (!editor) return null;
  const tools = [
    [
      "Gras",
      () => editor.chain().focus().toggleBold().run(),
      editor.isActive("bold"),
    ],
    [
      "Italique",
      () => editor.chain().focus().toggleItalic().run(),
      editor.isActive("italic"),
    ],
    [
      "Titre",
      () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      editor.isActive("heading", { level: 2 }),
    ],
    [
      "Sous-titre",
      () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      editor.isActive("heading", { level: 3 }),
    ],
    ["Citation", () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote")],
    ["Barré", () => editor.chain().focus().toggleStrike().run(), editor.isActive("strike")],
    ["Souligné", () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline")],
    ["Séparateur", () => editor.chain().focus().setHorizontalRule().run(), false],
    ["Lien", () => { const url = window.prompt("Adresse du lien (https:// ou mailto:)"); if (url && /^(https?:\/\/|mailto:)/i.test(url)) editor.chain().focus().setLink({ href: url }).run(); }, editor.isActive("link")],
    ["Image URL", () => { const url = window.prompt("Adresse de l’image (https://)"); if (url && /^https?:\/\//i.test(url)) editor.chain().focus().setImage({ src: url }).run(); }, false],
    ["Tableau", () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), false],
    ["+ Ligne", () => editor.chain().focus().addRowAfter().run(), false],
    ["+ Colonne", () => editor.chain().focus().addColumnAfter().run(), false],
    ["Supprimer tableau", () => editor.chain().focus().deleteTable().run(), false],
    [
      "Liste",
      () => editor.chain().focus().toggleBulletList().run(),
      editor.isActive("bulletList"),
    ],
    [
      "Numérotation",
      () => editor.chain().focus().toggleOrderedList().run(),
      editor.isActive("orderedList"),
    ],
    ["Annuler", () => editor.chain().focus().undo().run(), false],
    ["Rétablir", () => editor.chain().focus().redo().run(), false],
  ] as const;
  return (
    <div className="rich-editor">
      <div
        className="rich-toolbar"
        role="toolbar"
        aria-label={`Mise en forme : ${label}`}
      >
        {tools.map(([name, action, active]) => (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={action}
          >
            {name}
          </button>
        ))}
        <button type="button" aria-pressed={sourceMode} onClick={() => {
          if (sourceMode) editor.commands.setContent(value || "", { emitUpdate: false });
          setSourceMode(!sourceMode);
        }}>{sourceMode ? "Éditeur visuel" : "Code HTML"}</button>
      </div>
      {sourceMode && <textarea className="rich-source" aria-label={`Code HTML : ${label}`}
        value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} />}
      {sourceMode && <p className="p-2 text-xs text-slate-500">Le mode visuel prend en charge les éléments courants. Gardez le mode HTML pour conserver les balises ou styles avancés lors de l’édition.</p>}
      <div style={{ display: sourceMode ? "none" : undefined }}><EditorContent editor={editor} /></div>
    </div>
  );
}
