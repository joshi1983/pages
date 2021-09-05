import { analyzeCodeQuality } from
'../../../../../modules/parsing/parse-tree-analysis/validation/analyzeCodeQuality.js';
import { BufferedParseLogger } from
'../../../../../modules/parsing/loggers/BufferedParseLogger.js';
import { fetchJson } from
'../../../../../modules/fetchJson.js';
import { fetchText } from
'../../../../../modules/fetchText.js';
import { getCachedParseTreeFromCode } from
'../../../../helpers/getCachedParseTreeFromCode.js';
import { StringBuffer } from
'../../../../../modules/StringBuffer.js';

const filenames = await fetchJson('logo-scripts/python-turtle-content/index.json');
const content = new StringBuffer();
for (const filename of filenames) {
	content.append(await fetchText('logo-scripts/python-turtle-content/' + filename));
	content.append('\n');
}
export function testWebLogoSnippets(logger) {
	const code = content.toString();
	const tree = getCachedParseTreeFromCode(code, logger);
	const parseLogger = new BufferedParseLogger();
	const proceduresMap = tree.getProceduresMap();
	const initialVariablesMap = new Map();
	analyzeCodeQuality(tree.root, parseLogger, proceduresMap,
		initialVariablesMap, {'isCompleteProgram': false});
	if (parseLogger.hasLoggedErrorsOrWarnings()) {
		logger(`Not expected any errors or warnings but got some.  Messages were: ${
			parseLogger._messages.map(m => m.msg)}, code = ${code}`);
	}
};