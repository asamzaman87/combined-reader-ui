import * as source from "react/jsx-dev-runtime";
import { translatedProps as translateProps } from "@/lib/i18n/translate";

export const Fragment = source.Fragment;

export function jsxDEV(type: unknown, props: Record<string, unknown>, key: unknown, isStaticChildren: boolean, location: unknown, self: unknown) {
  return source.jsxDEV(type as never, translateProps(type, props) as never, key as never, isStaticChildren, location as never, self as never);
}
