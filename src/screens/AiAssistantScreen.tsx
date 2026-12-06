import { ChangeEvent, FormEvent, Fragment, useEffect, useRef, useState } from 'react';
import { AiChatMessage } from '../types';
import { AI_QUICK_PROMPTS } from '../data/initialData';

interface AiAssistantScreenProps {
  messages: AiChatMessage[];
  isLoading: boolean;
  responseStyle: 'concise' | 'balanced' | 'socratic';
  onChangeStyle: (style: 'concise' | 'balanced' | 'socratic') => void;
  onSendMessage: (text: string, attachmentName?: string, attachmentText?: string) => void;
  onClearChat: () => void;
  onFeedback: (id: string, value: 'up' | 'down') => void;
}

function renderInlineMarkdown(line: string) {
  // Split on **bold** and `inline code`
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-surface-container-high text-primary font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

interface ParsedBlock {
  type: 'paragraph' | 'takeaways' | 'list' | 'code';
  content: string;
  items?: string[];
  label?: string;
}

function parseAssistantMessage(raw: string): ParsedBlock[] {
  const blocks: ParsedBlock[] = [];
  const codeRegex = /```([^\n]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const pushTextSegment = (segment: string) => {
    const trimmed = segment.trim();
    if (!trimmed) return;

    const lines = trimmed.split('\n');
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) {
        i += 1;
        continue;
      }

      // Detect "Key Takeaways:" heading followed by bullet items
      if (/^#{0,3}\s*\*?\*?key takeaways\*?\*?:?$/i.test(line)) {
        const items: string[] = [];
        i += 1;
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*•]\s+/, '').trim());
          i += 1;
        }
        if (items.length > 0) {
          blocks.push({ type: 'takeaways', content: 'Key Takeaways:', items });
          continue;
        }
      }

      // Bullet or numbered list
      if (/^\s*([-*•]|\d+\.)\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*([-*•]|\d+\.)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*([-*•]|\d+\.)\s+/, '').trim());
          i += 1;
        }
        blocks.push({ type: 'list', content: '', items });
        continue;
      }

      // Regular paragraph lines
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^#{0,3}\s*\*?\*?key takeaways\*?\*?:?$/i.test(lines[i].trim()) &&
        !/^\s*([-*•]|\d+\.)\s+/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim().replace(/^#{1,3}\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'paragraph', content: paraLines.join(' ') });
    }
  };

  while ((match = codeRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      pushTextSegment(raw.slice(lastIndex, match.index));
    }
    const header = match[1].trim() || 'code';
    const code = match[2].replace(/\n$/, '');
    blocks.push({ type: 'code', label: header, content: code });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    pushTextSegment(raw.slice(lastIndex));
  }

  return blocks;
}

export function AiAssistantScreen({
  messages,
  isLoading,
  responseStyle,
  onChangeStyle,
  onSendMessage,
  onClearChat,
  onFeedback,
}: AiAssistantScreenProps) {
  const [draft, setDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [attachment, setAttachment] = useState<{ name: string; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS iframe fallback
    }
  };

  const handleShare = async (msg: AiChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setSharedId(msg.id);
      window.setTimeout(() => setSharedId((prev) => (prev === msg.id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result.slice(0, 8000) : '';
      setAttachment({ name: file.name, text: content });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const submitPrompt = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || isLoading) return;
    onSendMessage(cleaned, attachment?.name, attachment?.text);
    setDraft('');
    setAttachment(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitPrompt(draft);
  };

  return (
    <div className="min-h-screen flex flex-col pb-48">
      {/* TopAppBar */}
      <header className="bg-surface/95 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-sm shrink-0">
              <span className="material-symbols-outlined icon-filled">smart_toy</span>
            </div>
            <div>
              <h1 className="text-[20px] leading-[28px] font-semibold text-primary">
                AI Study Assistant
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] leading-[14px] font-medium text-on-surface-variant">
                  {isLoading ? 'Thinking…' : `Study Tutor • ${responseStyle[0].toUpperCase() + responseStyle.slice(1)}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={onClearChat}
              aria-label="Clear chat"
              title="Reset conversation"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined">refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-label="Assistant settings"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                settingsOpen
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined">settings</span>
            </button>

            {settingsOpen && (
              <div className="absolute right-0 top-12 z-50 w-56 bg-surface-container border border-outline-variant/50 rounded-2xl shadow-2xl p-4 space-y-3">
                <p className="text-xs font-semibold text-on-surface">Tutoring Style</p>
                {(['balanced', 'concise', 'socratic'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      onChangeStyle(style);
                      setSettingsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      responseStyle === style
                        ? 'bg-secondary-container text-on-secondary-container font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="capitalize block">{style}</span>
                    <span className="text-[10px] opacity-80">
                      {style === 'balanced'
                        ? 'Structured takeaways & code'
                        : style === 'concise'
                          ? 'Short, direct study answers'
                          : 'Step-by-step guided hints'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Chat Stream */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-4 space-y-6">
        <div className="flex flex-col items-center justify-center py-1 text-center">
          <span className="text-[10px] font-medium text-on-surface-variant bg-surface-container-high px-3 py-1 rounded-full">
            {messages[0]?.timestamp || 'Today'}
          </span>
        </div>

        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex items-start gap-3 justify-end">
                <div className="bg-primary-container text-on-primary-container rounded-2xl rounded-tr-sm px-5 py-3.5 max-w-[85%] md:max-w-[70%] shadow-sm space-y-1.5">
                  {msg.attachmentName && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded bg-black/15">
                      <span className="material-symbols-outlined text-[14px]">description</span>
                      <span>{msg.attachmentName}</span>
                    </div>
                  )}
                  <p className="text-[14px] leading-[20px] whitespace-pre-wrap">{msg.text}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface text-[11px] font-medium shrink-0">
                  You
                </div>
              </div>
            );
          }

          const blocks = parseAssistantMessage(msg.text);

          return (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0 shadow-sm">
                <span className="material-symbols-outlined icon-filled text-[16px]">smart_toy</span>
              </div>
              <div
                className={`rounded-2xl rounded-tl-sm px-5 sm:px-6 py-5 max-w-[90%] md:max-w-[80%] space-y-4 shadow-lg border ${
                  msg.isError
                    ? 'bg-error-container/25 border-error/40 text-error'
                    : 'bg-surface-container-low border-outline-variant/30 text-on-surface'
                }`}
              >
                {blocks.map((block, bIdx) => {
                  if (block.type === 'takeaways') {
                    return (
                      <div
                        key={bIdx}
                        className="space-y-2 bg-surface/55 p-4 rounded-xl border border-outline-variant/20"
                      >
                        <p className="text-[14px] font-medium text-secondary flex items-center gap-2">
                          <span className="material-symbols-outlined icon-filled text-[17px]">
                            bolt
                          </span>
                          {block.content}
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-[14px] leading-[20px] text-on-surface-variant pl-1">
                          {block.items?.map((item, iIdx) => (
                            <li key={iIdx}>{renderInlineMarkdown(item)}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  }

                  if (block.type === 'list') {
                    return (
                      <ul
                        key={bIdx}
                        className="list-disc list-inside space-y-1.5 text-[14px] leading-[22px] text-on-surface-variant pl-1"
                      >
                        {block.items?.map((item, iIdx) => (
                          <li key={iIdx}>{renderInlineMarkdown(item)}</li>
                        ))}
                      </ul>
                    );
                  }

                  if (block.type === 'code') {
                    const copyKey = `${msg.id}-${bIdx}`;
                    return (
                      <div
                        key={bIdx}
                        className="rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant/40"
                      >
                        <div className="bg-surface-container px-4 py-2 flex items-center justify-between border-b border-outline-variant/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-error inline-block shrink-0" />
                            <span className="w-2.5 h-2.5 rounded-full bg-tertiary inline-block shrink-0" />
                            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block shrink-0" />
                            <span className="text-[11px] font-medium text-on-surface-variant ml-1 truncate font-mono">
                              {block.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(block.content, copyKey)}
                            className="text-on-surface-variant hover:text-on-surface text-[11px] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {copiedId === copyKey ? 'check' : 'content_copy'}
                            </span>
                            {copiedId === copyKey ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-[12px] leading-[18px] font-mono text-tertiary-fixed-dim">
                          <code>{block.content}</code>
                        </pre>
                      </div>
                    );
                  }

                  return (
                    <p key={bIdx} className="text-[14px] leading-[22px]">
                      {renderInlineMarkdown(block.content)}
                    </p>
                  );
                })}

                {!msg.isError && (
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onFeedback(msg.id, 'up')}
                        className={`p-2 rounded-lg hover:bg-surface-variant transition-colors cursor-pointer ${
                          msg.feedback === 'up' ? 'text-tertiary' : 'text-on-surface-variant'
                        }`}
                        title="Helpful"
                      >
                        <span
                          className={`material-symbols-outlined text-[16px] ${
                            msg.feedback === 'up' ? 'icon-filled' : ''
                          }`}
                        >
                          thumb_up
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onFeedback(msg.id, 'down')}
                        className={`p-2 rounded-lg hover:bg-surface-variant transition-colors cursor-pointer ${
                          msg.feedback === 'down' ? 'text-error' : 'text-on-surface-variant'
                        }`}
                        title="Not helpful"
                      >
                        <span
                          className={`material-symbols-outlined text-[16px] ${
                            msg.feedback === 'down' ? 'icon-filled' : ''
                          }`}
                        >
                          thumb_down
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare(msg)}
                        className="p-2 rounded-lg hover:bg-surface-variant text-on-surface-variant transition-colors cursor-pointer flex items-center gap-1"
                        title="Copy answer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {sharedId === msg.id ? 'check' : 'share'}
                        </span>
                        {sharedId === msg.id && (
                          <span className="text-[10px] text-tertiary">Copied</span>
                        )}
                      </button>
                    </div>
                    {msg.elapsedSeconds && (
                      <span className="text-[10px] text-on-surface-variant tabular-nums">
                        Generated in {msg.elapsedSeconds}s
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <span className="material-symbols-outlined icon-filled text-[16px]">smart_toy</span>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl rounded-tl-sm px-5 py-4 text-sm text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] animate-spin text-primary">
                progress_activity
              </span>
              <span>Preparing explanation…</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </main>

      {/* Quick Action Chips + Message Input (Sticky above Bottom Nav on ALL screen sizes) */}
      <div className="fixed bottom-[66px] left-0 right-0 z-40 pointer-events-none">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-2 pointer-events-auto">
          {/* Quick-Prompt Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {AI_QUICK_PROMPTS.map((chip) => {
              const iconColor =
                chip.tone === 'primary'
                  ? 'text-primary'
                  : chip.tone === 'tertiary'
                    ? 'text-tertiary'
                    : 'text-secondary';
              return (
                <button
                  key={chip.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => submitPrompt(chip.label)}
                  className="bg-surface-container-high/95 backdrop-blur-md hover:bg-surface-container-highest text-on-surface text-[13px] font-medium px-3.5 py-2 rounded-full border border-outline-variant/40 shrink-0 flex items-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <span className={`material-symbols-outlined text-[16px] ${iconColor}`}>
                    {chip.icon}
                  </span>
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface/95 backdrop-blur-md border border-outline-variant/40 rounded-2xl px-3 py-2 shadow-xl space-y-2"
          >
            {attachment && (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-surface-container-high text-xs text-on-surface">
                <div className="flex items-center gap-2 truncate">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    description
                  </span>
                  <span className="truncate">{attachment.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  aria-label="Remove attachment"
                  className="text-on-surface-variant hover:text-error cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv,.py,.js,.ts,.json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach notes file"
                title="Attach text notes (.txt, .md, .py)"
                className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">attach_file</span>
              </button>
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask anything about your coursework..."
                disabled={isLoading}
                className="flex-1 bg-surface-container border border-outline-variant/40 rounded-full px-4 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !draft.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md hover:opacity-90 transition-all active:scale-95 cursor-pointer disabled:opacity-40"
              >
                <span className="material-symbols-outlined icon-filled text-[18px]">send</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
