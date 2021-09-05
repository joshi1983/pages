import { colorListFixer } from
'./colorListFixer.js';
import { FixLogger } from
'../../../../components/code-editor/code-fixer/FixLogger.js';
import { formatCode } from
'../../../../components/code-editor/format/formatCode.js';
import { getProceduresMap } from
'../../../parse-tree-analysis/getProceduresMap.js';
import { ifElseFixer } from
'./ifElseFixer.js';
import { LogoParser } from
'../../../LogoParser.js';
import { minusSignSpaceInsertFixer } from
'../../../../components/code-editor/code-fixer/fixers/minusSignSpaceInsertFixer.js';
import { operatorFixer } from
'./operatorFixer.js';
import { ParseLogger } from
'../../../loggers/ParseLogger.js';
import { repeatFixer } from
'./repeatFixer.js';
import { runAllFixers } from
'../../../../components/code-editor/code-fixer/runAllFixers.js';
import { scan } from
'../scanning/scan.js';
import { scanTokensToCode } from
'../../../../components/code-editor/code-fixer/fixers/helpers/scanTokensToCode.js';
import { wrappedFix } from
'../../../../components/code-editor/code-fixer/wrappedFix.js';
await LogoParser.asyncInit();

const fix = runAllFixers([
	colorListFixer,
	ifElseFixer,
	minusSignSpaceInsertFixer,
	operatorFixer,
	repeatFixer
]);

export function translateLorinczWebLogoToWebLogo(code) {
	const tokens = scan(code);
	const webLogoCode = scanTokensToCode(tokens);
	const parseLogger = new ParseLogger();
	const fixLogger = new FixLogger(parseLogger);
	const tree = LogoParser.getParseTree(webLogoCode, parseLogger);
	const proceduresMap = getProceduresMap(tree);
	const fixedCode = wrappedFix(webLogoCode, fix, fixLogger, proceduresMap);
	return formatCode(fixedCode);
};