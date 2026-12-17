// Theorem / definition / proof / example blocks for Markdown, written as
//
//   :::theorem[Optional name]{#optional-id}
//   Statement with $math$.
//   :::
//
// Blocks are numbered in order of appearance with one shared counter per page
// (Theorem 1, Definition 2, Lemma 3, ...). Proofs end with a QED mark.
// A link with empty text to a block id, [](#optional-id), becomes "Theorem 1".
// Add {unnumbered} to skip numbering: :::remark{unnumbered}
import { visit, SKIP } from 'unist-util-visit';

export const THEOREM_TYPES = {
  theorem: 'Theorem',
  lemma: 'Lemma',
  proposition: 'Proposition',
  corollary: 'Corollary',
  conjecture: 'Conjecture',
  claim: 'Claim',
  definition: 'Definition',
  example: 'Example',
  exercise: 'Exercise',
  problem: 'Problem',
  remark: 'Remark',
  note: 'Note',
  proof: 'Proof',
  solution: 'Solution',
};
const UNNUMBERED = new Set(['proof', 'solution', 'note']);

const text = (value) => ({ type: 'text', value });

/** Put a text/leaf directive that is not ours back as the text it came from (e.g. "ratio a:b"). */
function restore(node) {
  const parts = [text(`:${node.type === 'leafDirective' ? ':' : ''}${node.name}`)];
  if (node.children?.length) parts.push(text('['), ...node.children, text(']'));
  return parts;
}

export default function remarkTheorems() {
  return (tree) => {
    const numbers = new Map(); // id -> "Theorem 3"
    let counter = 0;

    visit(tree, (node, index, parent) => {
      if (node.type === 'textDirective' || node.type === 'leafDirective') {
        if (!parent || index === undefined) return;
        const parts = restore(node);
        if (node.type === 'leafDirective') parent.children.splice(index, 1, { type: 'paragraph', children: parts });
        else parent.children.splice(index, 1, ...parts);
        return [SKIP, index + parts.length];
      }
      if (node.type !== 'containerDirective') return;

      const type = node.name.toLowerCase();
      const label = THEOREM_TYPES[type];
      const attrs = node.attributes || {};
      if (!label) {
        // Unknown block: render as a plain div. CI reports it as an error.
        node.data = { hName: 'div', hProperties: { className: [`directive-${type}`] } };
        return;
      }

      // Optional [Name] comes in as the first paragraph flagged directiveLabel.
      let nameChildren = null;
      if (node.children[0]?.data?.directiveLabel) {
        nameChildren = node.children[0].children;
        node.children.shift();
      }

      const numbered = !UNNUMBERED.has(type) && !('unnumbered' in attrs);
      const heading = numbered ? `${label} ${++counter}` : label;
      if (attrs.id) numbers.set(attrs.id, heading);

      let lead;
      if (type === 'proof' || type === 'solution') {
        // "Proof." or "Proof of Theorem 2." — the [Name] replaces the default word.
        lead = [
          { type: 'emphasis', data: { hProperties: { className: ['thm-label'] } }, children: nameChildren ?? [text(label)] },
          text('. '),
        ];
      } else {
        lead = [{ type: 'strong', data: { hProperties: { className: ['thm-label'] } }, children: [text(heading)] }];
        if (nameChildren) lead.push(text(' ('), ...nameChildren, text(')'));
        lead.push(text('. '));
      }

      const first = node.children[0];
      if (first?.type === 'paragraph') first.children.unshift(...lead);
      else node.children.unshift({ type: 'paragraph', children: lead });

      if (type === 'proof') {
        const last = node.children[node.children.length - 1];
        const qed = { type: 'emphasis', data: { hName: 'span', hProperties: { className: ['qed'], ariaHidden: 'true' } }, children: [text('∎')] };
        if (last?.type === 'paragraph') last.children.push(qed);
        else node.children.push({ type: 'paragraph', data: { hProperties: { className: ['qed-line'] } }, children: [qed] });
      }

      node.data = {
        hName: 'div',
        hProperties: { className: ['thm', `thm-${type}`], ...(attrs.id ? { id: attrs.id } : {}) },
      };
    });

    // [](#id) -> "Theorem 3"
    visit(tree, 'link', (node) => {
      if (!node.url?.startsWith('#') || node.children.length) return;
      const heading = numbers.get(node.url.slice(1));
      if (heading) node.children = [text(heading)];
    });
  };
}
