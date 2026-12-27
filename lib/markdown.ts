export function renderMarkdown(content: string): string {
  if (!content) return '';
  let html = content;
  // Code blocks
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-[#0d1117] rounded-lg p-4 overflow-x-auto my-4 border border-red-600/20"><code class="text-red-300 font-mono text-sm">$2</code></pre>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-red-600/10 text-red-500 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>');
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-xl font-bold text-white mt-8 mb-3">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold text-white mt-10 mb-4">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold text-white mt-10 mb-4">$1</h1>');
  // Bold and italic
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Links
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-red-500 hover:text-red-300 underline" target="_blank" rel="noopener noreferrer">$1</a>');
  // Images
  html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" class="rounded-lg my-4 max-w-full" />');
  // Unordered lists
  html = html.replace(/^- (.+)$/gm, '<li class="ml-4 text-gray-300">$1</li>');
  html = html.replace(/(<li[^>]*>.*<\/li>\n?)+/g, '<ul class="list-disc pl-4 my-4 space-y-1">$&</ul>');
  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-4 text-gray-300">$1</li>');
  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-red-600 pl-4 py-2 my-4 italic text-gray-400">$1</blockquote>');
  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr class="border-gray-700 my-8" />');
  // Paragraphs
  html = html.replace(/^(?!<[a-z])(\S[^\n]+)$/gm, '<p class="text-gray-300 leading-relaxed mb-4">$1</p>');
  return html;
}
