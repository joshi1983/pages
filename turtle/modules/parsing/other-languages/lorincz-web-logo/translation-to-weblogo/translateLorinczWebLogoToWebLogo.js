import { FixLogger } from
'../../../../components/code-editor/code-fixer/FixLogger.js';
import { getProceduresMap } from
'../../../parse-tree-analysis/getProceduresMap.js';
import { LogoParser } from
'../../../LogoParser.js';
import { minusSignSpaceInsertFixer } from
'../../../../components/code-editor/code-fixer/fixers/minusSignSpaceInsertFixer.js';
import { ParseLogger } from
'../../../loggers/ParseLogger.js';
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
	minusSignSpaceInsertFixer
]);

export function translateLorinczWebLogoToWebLogo(code) {
	const tokens = scan(code);
	const webLogoCode = scanTokensToCode(tokens);
	const parseLogger = new ParseLogger();
	const fixLogger = new FixLogger(parseLogger);
	const tree = LogoParser.getParseTree(webLogoCode, parseLogger);
	const proceduresMap = getProceduresMap(tree);
	const fixedCode = wrappedFix(webLogoCode, fix, fixLogger, proceduresMap);
	return fixedCode;
};