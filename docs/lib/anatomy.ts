import "server-only";

import ts from "typescript";

/**
 * Reads a component's source with the TypeScript compiler and describes its
 * anatomy: the main component, its variant props, the library components it
 * imports and anything else it defines. Nothing here is written by hand, so a
 * new component is documented as soon as its file exists.
 */

export interface VariantProp {
  name: string;
  /** The allowed values, e.g. ["primary", "secondary"] or ["true", "false"]. */
  options: string[];
  defaultValue: string | null;
  description: string;
}

/** A prop that takes text or a number: typed `string` or `number`, or `children` / `message` / `label` typed ReactNode. */
export interface TextProp {
  name: string;
  defaultValue: string | null;
  description: string;
  required: boolean;
  number: boolean;
}

export interface Anatomy {
  /** Name of the default-exported component. */
  main: string | null;
  variants: VariantProp[];
  textProps: TextProp[];
  /** Specifiers of imports that point at other library components, e.g. "./label". */
  componentImports: string[];
  /** Other PascalCase components declared in the same file. */
  internalComponents: string[];
}

const isPascalCase = (name: string) => /^[A-Z][A-Za-z0-9]*$/.test(name);

function jsDocText(node: ts.Node): string {
  const docs = (node as { jsDoc?: ts.JSDoc[] }).jsDoc;
  const comment = docs?.[0]?.comment;
  if (!comment) return "";
  return typeof comment === "string"
    ? comment
    : comment.map((part) => part.text).join("");
}

/**
 * The options of a prop whose type is a union of literals or a boolean, else null.
 * A reference to a type alias declared in the same file (`type State = "a" | "b"`) is followed.
 */
function literalOptions(
  type: ts.TypeNode | undefined,
  aliases: Map<string, ts.TypeNode> = new Map(),
): string[] | null {
  if (!type) return null;
  if (
    ts.isTypeReferenceNode(type) &&
    ts.isIdentifier(type.typeName) &&
    !type.typeArguments
  ) {
    const name = type.typeName.text;
    const target = aliases.get(name);
    // Drop the alias being followed, so a self-referencing type can't loop.
    return target
      ? literalOptions(
          target,
          new Map([...aliases].filter(([k]) => k !== name)),
        )
      : null;
  }
  if (type.kind === ts.SyntaxKind.BooleanKeyword) return ["true", "false"];
  const members = ts.isUnionTypeNode(type) ? type.types : [type];
  const options: string[] = [];
  for (const member of members) {
    if (!ts.isLiteralTypeNode(member)) return null;
    const literal = member.literal;
    if (ts.isStringLiteral(literal)) options.push(literal.text);
    else if (ts.isNumericLiteral(literal)) options.push(literal.text);
    else if (literal.kind === ts.SyntaxKind.TrueKeyword) options.push("true");
    else if (literal.kind === ts.SyntaxKind.FalseKeyword) options.push("false");
    else return null;
  }
  return options.length > 1 ? options : null;
}

/** Default values from `const { size = "sm" } = props`. */
function destructuredDefaults(source: ts.SourceFile): Map<string, string> {
  const defaults = new Map<string, string>();
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isObjectBindingPattern(node.name)
    ) {
      for (const element of node.name.elements) {
        if (!element.initializer) continue;
        const key = (element.propertyName ?? element.name).getText(source);
        defaults.set(
          key,
          element.initializer.getText(source).replace(/^["'`]|["'`]$/g, ""),
        );
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return defaults;
}

function isComponentInitializer(node: ts.Expression | undefined): boolean {
  return !!node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node));
}

/**
 * Text and numbers an example gives the component: attributes (`label="Button"`, `value={128}`) and
 * destructured defaults (`const { children = "Body" } = props`).
 */
export function readExampleText(code: string): Map<string, string> {
  const source = ts.createSourceFile(
    "example.tsx",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const found = destructuredDefaults(source);
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(source);
      const given = ts.isJsxExpression(node.initializer)
        ? node.initializer.expression
        : node.initializer;
      if (
        given &&
        (ts.isStringLiteral(given) || ts.isNumericLiteral(given)) &&
        !found.has(name)
      )
        found.set(name, given.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

export function readAnatomy(code: string, fileName = "component.tsx"): Anatomy {
  const source = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );

  let main: string | null = null;
  const declared: string[] = [];
  const componentImports: string[] = [];
  let props: ts.InterfaceDeclaration | ts.TypeAliasDeclaration | undefined;

  for (const statement of source.statements) {
    if (
      ts.isExportAssignment(statement) &&
      ts.isIdentifier(statement.expression)
    ) {
      main = statement.expression.text;
    } else if (
      ts.isFunctionDeclaration(statement) &&
      statement.name &&
      isPascalCase(statement.name.text)
    ) {
      declared.push(statement.name.text);
      const mods = ts.getModifiers(statement) ?? [];
      if (mods.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword))
        main = statement.name.text;
    } else if (ts.isVariableStatement(statement)) {
      for (const decl of statement.declarationList.declarations) {
        if (
          ts.isIdentifier(decl.name) &&
          isPascalCase(decl.name.text) &&
          isComponentInitializer(decl.initializer)
        ) {
          declared.push(decl.name.text);
        }
      }
    } else if (
      ts.isImportDeclaration(statement) &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      const spec = statement.moduleSpecifier.text;
      // Sibling component files ("./label") or the library path ("@/components/kai/label").
      // Asset imports ("./checkbox/icon.svg") have an extension and are skipped.
      const isSibling = /^\.\/[^/]+$/.test(spec);
      const isLibrary = spec.startsWith("@/components/kai/");
      if ((isSibling || isLibrary) && !/\.[a-z]+$/i.test(spec))
        componentImports.push(spec);
    } else if (
      (ts.isInterfaceDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement)) &&
      /Props$/.test(statement.name.text)
    ) {
      props ??= statement;
    }
  }

  // Local type aliases, so `state?: State` is read as State's literal union.
  const aliases = new Map<string, ts.TypeNode>();
  for (const statement of source.statements) {
    if (ts.isTypeAliasDeclaration(statement))
      aliases.set(statement.name.text, statement.type);
  }

  const defaults = destructuredDefaults(source);
  const members: readonly ts.TypeElement[] = !props
    ? []
    : ts.isInterfaceDeclaration(props)
      ? props.members
      : ts.isTypeLiteralNode(props.type)
        ? props.type.members
        : [];

  const variants: VariantProp[] = [];
  const textProps: TextProp[] = [];
  for (const member of members) {
    if (!ts.isPropertySignature(member) || !member.name) continue;
    const propName = member.name.getText(source);
    const typeText = member.type?.getText(source) ?? "";
    if (
      typeText === "string" ||
      typeText === "number" ||
      (typeText === "ReactNode" && /^(children|message|label)$/.test(propName))
    ) {
      textProps.push({
        name: propName,
        defaultValue: defaults.get(propName) ?? null,
        description: jsDocText(member),
        required: !member.questionToken,
        number: typeText === "number",
      });
    }
    const options = literalOptions(member.type, aliases);
    if (!options) continue;
    const name = member.name.getText(source);
    variants.push({
      name,
      options,
      defaultValue: defaults.get(name) ?? null,
      description: jsDocText(member),
    });
  }

  return {
    main,
    variants,
    textProps,
    componentImports,
    internalComponents: declared.filter((name) => name !== main),
  };
}
