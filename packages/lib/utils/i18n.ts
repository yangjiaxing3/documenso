import type { I18n, MessageDescriptor } from '@lingui/core';
import { i18n } from '@lingui/core';
import type { MacroMessageDescriptor } from '@lingui/core/macro';

import type { I18nLocaleData, SupportedLanguageCodes } from '../constants/i18n';
import { APP_I18N_OPTIONS } from '../constants/i18n';
import { env } from './env';

// shortcut: 簽署閘道仍送 zh，繁體目錄是 zh-TW。閘道改送 zh-TW 後刪除
export function catalogFor(locale: string) {
  return locale === 'zh' ? 'zh-TW' : locale;
}

export async function getTranslations(locale: string) {
  const extension = env('NODE_ENV') === 'development' ? 'po' : 'mjs';
  const catalog = catalogFor(locale);

  const { messages } = await import(`../translations/${catalog}/web.${extension}`);

  return messages;
}

export async function dynamicActivate(locale: string) {
  const catalog = catalogFor(locale);
  const messages = await getTranslations(catalog);

  i18n.loadAndActivate({ locale: catalog, messages });
}

const parseLanguageFromLocale = (locale: string): SupportedLanguageCodes | null => {
  const normalized = locale.trim().toLowerCase();
  const exact = APP_I18N_OPTIONS.supportedLangs.find((lang) => lang.toLowerCase() === normalized);

  if (exact) {
    return exact;
  }

  const [language] = normalized.split('-');

  return APP_I18N_OPTIONS.supportedLangs.find((lang) => lang.toLowerCase() === language) ?? null;
};

type ExtractLocaleDataOptions = {
  headers: Headers;
};

/**
 * Extract the supported language from the header.
 *
 * Will return the default fallback language if not found.
 */
export const extractLocaleData = ({ headers }: ExtractLocaleDataOptions): I18nLocaleData => {
  const headerLocales = (headers.get('accept-language') ?? '').split(',');

  const unknownLanguages = headerLocales
    .map((locale) => parseLanguageFromLocale(locale))
    .filter((value): value is SupportedLanguageCodes => value !== null);

  // Filter out locales that are not valid.
  const languages = (unknownLanguages ?? []).filter((language) => {
    try {
      new Intl.Locale(language);
      return true;
    } catch {
      return false;
    }
  });

  return {
    lang: languages[0] || APP_I18N_OPTIONS.sourceLang,
    locales: headerLocales,
  };
};

export const parseMessageDescriptor = (_: I18n['_'], value: string | MessageDescriptor) => {
  return typeof value === 'string' ? value : _(value);
};

export const parseMessageDescriptorMacro = (
  t: (descriptor: MacroMessageDescriptor) => string,
  value: string | MessageDescriptor,
) => {
  return typeof value === 'string' ? value : t(value);
};
