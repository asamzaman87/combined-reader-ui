import * as source from "react/jsx-runtime";
import { translatedProps as translateProps } from "@/lib/i18n/translate";

export const Fragment = source.Fragment;

export function jsx(type: unknown, props: Record<string, unknown>, key?: unknown) {
  return source.jsx(type as never, translateProps(type, props) as never, key as never);
}

export function jsxs(type: unknown, props: Record<string, unknown>, key?: unknown) {
  return source.jsxs(type as never, translateProps(type, props) as never, key as never);
}
