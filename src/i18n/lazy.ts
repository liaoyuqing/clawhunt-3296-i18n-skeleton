import { useEffect, useState } from 'react';
import i18n, { currentAppLanguage } from './index';
import { type AppLanguage } from './languages';

type NamespaceModule = { default: Record<string, string> };

const moduleLoaders = import.meta.glob<NamespaceModule>('../locales/*/modules/*.json');

const MODULE_PATH = /^\.\.\/locales\/([^/]+)\/modules\/([^/]+)\.json$/;

export function listLazyNamespaces(): string[] {
  const namespaces = new Set<string>();
  for (const path of Object.keys(moduleLoaders)) {
    const match = MODULE_PATH.exec(path);
    if (match) namespaces.add(match[2]);
  }
  return [...namespaces].sort();
}

function loaderFor(language: AppLanguage, namespace: string) {
  return moduleLoaders[`../locales/${language}/modules/${namespace}.json`];
}

/**
 * Imports src/locales/<language>/modules/<namespace>.json on demand and merges
 * it into the running i18next instance. Business namespaces never ship in the
 * initial bundle.
 */
export async function loadNamespace(
  language: AppLanguage,
  namespace: string,
): Promise<void> {
  if (i18n.hasResourceBundle(language, namespace)) return;
  const loader = loaderFor(language, namespace);
  if (!loader) {
    throw new Error(`No lazy i18n namespace "${namespace}" for language "${language}"`);
  }
  const module = await loader();
  i18n.addResourceBundle(language, namespace, module.default, true, true);
}

export interface LazyNamespaceState {
  ready: boolean;
  error: Error | null;
}

export function useLazyNamespace(namespace: string): LazyNamespaceState {
  const language = currentAppLanguage();
  const [state, setState] = useState<LazyNamespaceState>(() => ({
    ready: i18n.hasResourceBundle(language, namespace),
    error: null,
  }));

  useEffect(() => {
    let active = true;
    if (i18n.hasResourceBundle(language, namespace)) {
      setState({ ready: true, error: null });
      return () => {
        active = false;
      };
    }
    setState({ ready: false, error: null });
    loadNamespace(language, namespace)
      .then(() => {
        if (active) setState({ ready: true, error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          ready: false,
          error: error instanceof Error ? error : new Error(String(error)),
        });
      });
    return () => {
      active = false;
    };
  }, [language, namespace]);

  return state;
}
