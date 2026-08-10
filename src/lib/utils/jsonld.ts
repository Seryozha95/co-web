/** JSON-LD value types used by our SEO helpers. */
export type JsonLdValue = string | number | boolean | null | JsonLdObject | JsonLdValue[];

export type JsonLdObject = {
	[key: string]: JsonLdValue;
};

export type JsonLd = JsonLdObject | JsonLdObject[];
