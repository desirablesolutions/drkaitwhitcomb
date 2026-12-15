/**
 * Lightweight, zero-dependency EDN (Extensible Data Notation) parser and serializer.
 * Supports maps, vectors, lists, sets, keywords, strings, numbers, booleans, nil, and comments.
 */

export type EdnValue =
  | string
  | number
  | boolean
  | null
  | EdnValue[]
  | { [key: string]: EdnValue };

class EdnParser {
  private pos = 0;
  private readonly len: number;

  constructor(private readonly input: string) {
    this.len = input.length;
  }

  parse(): EdnValue {
    this.skipWhitespace();
    if (this.pos >= this.len) {
      return {};
    }
    return this.readValue();
  }

  private skipWhitespace(): void {
    while (this.pos < this.len) {
      const ch = this.input[this.pos];
      if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === ",") {
        this.pos++;
      } else if (ch === ";") {
        while (this.pos < this.len && this.input[this.pos] !== "\n") {
          this.pos++;
        }
      } else {
        break;
      }
    }
  }

  private readValue(): EdnValue {
    this.skipWhitespace();
    if (this.pos >= this.len) {
      throw new SyntaxError("Unexpected end of EDN input");
    }

    const ch = this.input[this.pos];

    if (ch === "{") return this.readMap();
    if (ch === "[") return this.readVector("]");
    if (ch === "(") return this.readVector(")");
    if (ch === "#") {
      if (this.input[this.pos + 1] === "{") {
        this.pos++;
        return this.readVector("}");
      }
      throw new SyntaxError(`Unsupported EDN dispatch at position ${this.pos}`);
    }
    if (ch === '"') return this.readString();
    if (ch === ":") return this.readKeyword();

    return this.readAtom();
  }

  private readMap(): { [key: string]: EdnValue } {
    this.pos++; // skip '{'
    const map: { [key: string]: EdnValue } = {};
    while (true) {
      this.skipWhitespace();
      if (this.pos >= this.len) {
        throw new SyntaxError("Unterminated EDN map");
      }
      if (this.input[this.pos] === "}") {
        this.pos++;
        return map;
      }
      const key = this.readValue();
      const val = this.readValue();
      map[String(key)] = val;
    }
  }

  private readVector(closing: string): EdnValue[] {
    this.pos++; // skip opening delimiter
    const items: EdnValue[] = [];
    while (true) {
      this.skipWhitespace();
      if (this.pos >= this.len) {
        throw new SyntaxError(`Unterminated EDN collection, expected '${closing}'`);
      }
      if (this.input[this.pos] === closing) {
        this.pos++;
        return items;
      }
      items.push(this.readValue());
    }
  }

  private readString(): string {
    this.pos++; // skip opening '"'
    let out = "";
    while (this.pos < this.len) {
      const ch = this.input[this.pos++];
      if (ch === '"') return out;
      if (ch === "\\") {
        const esc = this.input[this.pos++];
        if (esc === "n") out += "\n";
        else if (esc === "t") out += "\t";
        else if (esc === "r") out += "\r";
        else if (esc === '"') out += '"';
        else if (esc === "\\") out += "\\";
        else out += esc;
      } else {
        out += ch;
      }
    }
    throw new SyntaxError("Unterminated EDN string");
  }

  private readKeyword(): string {
    this.pos++; // skip ':'
    if (this.input[this.pos] === ":") this.pos++; // allow ::keyword
    const start = this.pos;
    while (this.pos < this.len && !this.isDelimiter(this.input[this.pos])) {
      this.pos++;
    }
    return this.input.slice(start, this.pos);
  }

  private readAtom(): EdnValue {
    const start = this.pos;
    while (this.pos < this.len && !this.isDelimiter(this.input[this.pos])) {
      this.pos++;
    }
    const token = this.input.slice(start, this.pos);
    if (token === "nil") return null;
    if (token === "true") return true;
    if (token === "false") return false;
    if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(token)) {
      return Number(token);
    }
    return token;
  }

  private isDelimiter(ch: string): boolean {
    return (
      ch === " " ||
      ch === "\t" ||
      ch === "\n" ||
      ch === "\r" ||
      ch === "," ||
      ch === ";" ||
      ch === "{" ||
      ch === "}" ||
      ch === "[" ||
      ch === "]" ||
      ch === "(" ||
      ch === ")" ||
      ch === '"'
    );
  }
}

export function parseEdn<T = EdnValue>(input: string): T {
  return new EdnParser(input).parse() as T;
}

export function stringifyEdn(value: unknown, indent = 0): string {
  const pad = " ".repeat(indent);
  const childPad = " ".repeat(indent + 2);

  if (value === null || value === undefined) return "nil";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "nil";
  if (typeof value === "string") return JSON.stringify(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const items = value.map((item) => `${childPad}${stringifyEdn(item, indent + 2)}`);
    return `[\n${items.join("\n")}\n${pad}]`;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    const lines = entries.map(
      ([k, v]) => `${childPad}:${k} ${stringifyEdn(v, indent + 2)}`
    );
    return `{\n${lines.join("\n")}\n${pad}}`;
  }

  return String(value);
}
