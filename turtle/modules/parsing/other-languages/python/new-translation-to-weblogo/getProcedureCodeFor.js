import { fetchJson } from
'../../../../fetchJson.js';
import { fetchText } from
'../../../../fetchText.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { LogoParser } from
'../../../LogoParser.js';
import { ParseLogger } from
'../../../loggers/ParseLogger.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
import { scrapeProcedures } from
'../../../parse-tree-analysis/scrapeProcedures.js';
import { StringBuffer } from
'../../../../StringBuffer.js';
import { StringUtils } from
'../../../../StringUtils.js';

await LogoParser.asyncInit();
const pathPrefix = 'logo-scripts/python-turtle-content/';
const procedureSnippets = await fetchJson(pathPrefix + 'index.json');
const procedureNames = new Map();
const nameDependencies = new Map();
const parseLogger = new ParseLogger();
for (const filename of procedureSnippets) {
	const procedureName = StringUtils.removeFileExtension(filename);
	const code = await fetchText(pathPrefix + filename);
	procedureNames.set(procedureName.toLowerCase(), code);
	const containedProcedures = scrapeProcedures(code, parseLogger);
	for (const containedProc of containedProcedures) {
		nameDependencies.set(containedProc.name, procedureName);
	}
}

export function getProcedureCodeFor(webLogoCode) {
	const parseLogger = new ParseLogger();
	const tree = LogoParser.getParseTree(webLogoCode, parseLogger);
	if (tree === undefined)
		return '';

	const leafNames = getDescendentsOfType(tree, ParseTreeTokenType.LEAF).
		map(t => t.val.toLowerCase()).
		filter(name => nameDependencies.has(name));
	const independentProcedureNames = Array.from(new Set(leafNames.map(name => nameDependencies.get(name))));
	independentProcedureNames.sort();
	const result = new StringBuffer();

	for (const procedureName of independentProcedureNames) {
		const procedureCode = procedureNames.get(procedureName.toLowerCase());
		result.append(procedureCode + '\n\n');
	}
	return result.toString();
};