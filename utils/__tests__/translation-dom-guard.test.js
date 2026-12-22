import { describe, it, expect, beforeEach } from 'vitest';

import { guardAgainstTranslatedDom } from 'utils/translation-dom-guard';

// Just enough of Node to throw the way the browser does when a child is not where React left it
function makeNodeClass() {
  return class FakeNode {
    constructor(name) {
      this.name = name;
      this.parentNode = null;
      this.childNodes = [];
    }

    removeChild(child) {
      const i = this.childNodes.indexOf(child);
      if (i < 0) throw new Error('NotFoundError: The node to be removed is not a child of this node.');
      this.childNodes.splice(i, 1);
      child.parentNode = null;
      return child;
    }

    insertBefore(node, reference) {
      const i = reference ? this.childNodes.indexOf(reference) : this.childNodes.length;
      if (i < 0) throw new Error('NotFoundError: The node before which the new node is to be inserted is not a child of this node.');
      this.childNodes.splice(i, 0, node);
      node.parentNode = this;
      return node;
    }
  };
}

const names = (parent) => parent.childNodes.map((n) => n.name);

describe('guardAgainstTranslatedDom', () => {
  let NodeClass;
  let parent;
  let text;
  let font;

  beforeEach(() => {
    NodeClass = makeNodeClass();
    parent = new NodeClass('div');
    text = parent.insertBefore(new NodeClass('text'), null);
    parent.insertBefore(new NodeClass('button'), null);

    // what a translator does: the text node React rendered is replaced by its own element
    font = new NodeClass('font');
    parent.childNodes[0] = font;
    font.parentNode = parent;
    text.parentNode = null;
  });

  it('throws on a translated node without the guard', () => {
    expect(() => parent.removeChild(text)).toThrow('NotFoundError');
    expect(() => parent.insertBefore(new NodeClass('span'), text)).toThrow('NotFoundError');
  });

  it('skips removing a node the translator already took out', () => {
    guardAgainstTranslatedDom(NodeClass);

    expect(parent.removeChild(text)).toBe(text);
    expect(names(parent)).toEqual(['font', 'button']);
  });

  it('appends when inserting before a node the translator took out', () => {
    guardAgainstTranslatedDom(NodeClass);

    parent.insertBefore(new NodeClass('span'), text);

    expect(names(parent)).toEqual(['font', 'button', 'span']);
  });

  it('leaves normal removes and inserts alone', () => {
    guardAgainstTranslatedDom(NodeClass);
    const [, button] = parent.childNodes;

    parent.insertBefore(new NodeClass('span'), button);
    parent.removeChild(font);

    expect(names(parent)).toEqual(['span', 'button']);
  });

  it('does nothing on the server, where there is no Node', () => {
    expect(() => guardAgainstTranslatedDom()).not.toThrow();
  });
});
