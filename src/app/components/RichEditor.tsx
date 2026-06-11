import { useRef, useCallback } from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { uploadImage } from '../../lib/upload';

interface Props {
  initialHtml?: string;
  /** 업로드 이미지가 저장될 Storage 폴더 */
  storageFolder: string;
  /** 업로드된 storagePath 수집 (글 삭제 시 정리용) */
  onImageUploaded?: (storagePath: string) => void;
  onReady?: (editor: Editor) => void;
}

/**
 * 블로그 글쓰기용 리치 에디터 (TipTap).
 * 제목(H2/H3), bold/italic, 리스트, 인용, 구분선, 이미지 삽입 지원.
 */
export function RichEditor({ initialHtml = '', storageFolder, onImageUploaded, onReady }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Image,
      Placeholder.configure({ placeholder: '내용을 입력하세요…' }),
    ],
    content: initialHtml,
    onCreate: ({ editor }) => onReady?.(editor as Editor),
  });

  const insertImage = useCallback(async (file: File) => {
    if (!editor) return;
    try {
      const { url, storagePath } = await uploadImage(file, storageFolder);
      editor.chain().focus().setImage({ src: url }).run();
      onImageUploaded?.(storagePath);
    } catch (e) {
      console.error('[editor] image upload failed:', e);
      alert('이미지 업로드 실패');
    }
  }, [editor, storageFolder, onImageUploaded]);

  if (!editor) return null;

  const Btn = ({ active, onClick, children, title }: {
    active?: boolean; onClick: () => void; children: React.ReactNode; title: string;
  }) => (
    <button
      type="button"
      title={title}
      onMouseDown={e => e.preventDefault()}
      onClick={onClick}
      className={`px-2.5 h-8 text-[13px] font-mono border transition-colors ${
        active
          ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
          : 'bg-white text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)]'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="ds-editor">
      <div className="flex flex-wrap gap-1.5 mb-2 sticky top-16 z-10 bg-[var(--paper)] py-2">
        <Btn title="큰 제목" active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Btn>
        <Btn title="작은 제목" active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Btn>
        <Btn title="굵게" active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}><strong>B</strong></Btn>
        <Btn title="기울임" active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}><em>I</em></Btn>
        <Btn title="취소선" active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}>S̶</Btn>
        <Btn title="목록" active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}>••</Btn>
        <Btn title="번호 목록" active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}>1.</Btn>
        <Btn title="인용" active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}>&ldquo;&rdquo;</Btn>
        <Btn title="구분선" onClick={() => editor.chain().focus().setHorizontalRule().run()}>―</Btn>
        <Btn title="이미지 넣기" onClick={() => fileRef.current?.click()}>IMG</Btn>
      </div>

      <EditorContent editor={editor} className="ds-prose" />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async e => {
          const files = Array.from(e.target.files ?? []);
          for (const f of files) await insertImage(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
