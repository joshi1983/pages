import { fetchJson } from
'../../../../fetchJson.js';
import { isIdentifier } from
'./isIdentifier.js';

const migration = await fetchJson('json/logo-migrations/lorinczWebLogoInterpreter.json');
const keywords = new Set();
for (const keywordInfo of migration.keywords)
	keywords.add(keywordInfo.from.toLowerCase());

export function isStrictIdentifier(s) {
	s = s.toLowerCase();
	if (keywords.has(s))
		return false;
	
	return isIdentifier(s);
};