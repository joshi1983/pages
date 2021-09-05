import { initGenericParsing } from '../helpers/initGenericParsing.js';
import { LogoParser } from
'../../modules/parsing/LogoParser.js';
import { ParseLogger } from
'../../modules/parsing/loggers/ParseLogger.js';
import { ParseTreeTokenType } from
'../../modules/parsing/ParseTreeTokenType.js';
import { scan } from
'../../modules/parsing/other-languages/lorincz-web-logo/scanning/scan.js';
import { translateLorinczWebLogoToWebLogo } from
'../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';

let lorinczCode;
lorinczCode = `rep x 3 { print x }`;

function parse(code) {
	const parseLogger = new ParseLogger();
	const tokens = scan(code);
	const tree = LogoParser.getParseTree(tokens, parseLogger);
	return tree;
}

initGenericParsing(ParseTreeTokenType, parse, lorinczCode,
	undefined, undefined, translateLorinczWebLogoToWebLogo);