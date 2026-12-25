export interface ProfileType<Data = any> {
  css: string[];
  js: string[];
  editorJs: string[];
  starter(name: string): unknown;
  validate(input: unknown): Data;
  description(data: Data): string;
  seoHtml(data: Data): string;
}
