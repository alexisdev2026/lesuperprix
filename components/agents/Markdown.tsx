"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const components: Components = {
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0 leading-relaxed">{children}</p>,
  h1: ({ children }) => <h3 className="font-display font-bold text-base mt-4 mb-2">{children}</h3>,
  h2: ({ children }) => <h3 className="font-display font-bold text-base mt-4 mb-2">{children}</h3>,
  h3: ({ children }) => <h4 className="font-display font-bold text-sm mt-3 mb-1.5">{children}</h4>,
  ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ href, children }) => {
    const internal = href?.startsWith("/");
    return (
      <a
        href={href}
        className="text-brand-orange underline underline-offset-2 break-words"
        {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children}
      </a>
    );
  },
  code: ({ children }) => (
    <code className="bg-black/5 rounded px-1 py-0.5 text-[0.85em] break-words">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="bg-black/5 rounded-lg p-3 my-2 overflow-x-auto text-xs whitespace-pre-wrap">{children}</pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-gray-300 pl-3 my-2 text-gray-600">{children}</blockquote>
  ),
  hr: () => <hr className="my-3 border-gray-200" />,
  table: ({ children }) => (
    <div className="my-3 -mx-1 overflow-x-auto">
      <table className="min-w-full text-xs border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-gray-200 bg-gray-50 px-2 py-1.5 text-left font-semibold whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="border border-gray-200 px-2 py-1.5 align-top">{children}</td>,
};

export default function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("text-sm break-words", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
