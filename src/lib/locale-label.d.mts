export interface CatalogLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag?: string;
  badge?: string;
  base?: string;
  script?: string;
}
export interface LanguageCatalog {
  templateVersion?: number;
  languages: CatalogLanguage[];
  variants?: CatalogLanguage[];
}
export interface LocaleLabel {
  code: string;
  base: string;
  nativeName: string;
  name: string;
  flag?: string;
  badge?: string;
  /** Primary line: badge/flag + nativeName. */
  label: string;
  /** Faint secondary line: English name, empty when it equals the native. */
  description: string;
  ariaLabel: string;
}
export function findLocaleOption(catalog: LanguageCatalog, code: string): CatalogLanguage | null;
export function localeLabel(catalog: LanguageCatalog, code: string): LocaleLabel | null;
