import { parseFragment, type DefaultTreeAdapterTypes } from 'parse5';

type Node = DefaultTreeAdapterTypes.Node;

function text(node: Node): string {
  if (node.nodeName === '#text' && 'value' in node) return node.value;
  return 'childNodes' in node ? node.childNodes.map(text).join('') : '';
}

// Compare the text a reader can copy, including nested syntax highlighting.
export function snippets(html: string): string[] {
  const blocks: string[] = [];
  function visit(node: Node) {
    if (node.nodeName === 'pre') blocks.push(text(node));
    else if ('childNodes' in node) node.childNodes.forEach(visit);
  }
  visit(parseFragment(html));
  return blocks;
}
