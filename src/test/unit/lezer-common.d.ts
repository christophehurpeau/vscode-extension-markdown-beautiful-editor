// @lezer/common implements Tree.prototype.toString(), which prints the tree
// shape the grammar tests assert, but its declarations do not list it.
import "@lezer/common";

declare module "@lezer/common" {
  interface Tree {
    toString(): string;
  }
}
