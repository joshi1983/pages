import { assertEquals } from
'../../../helpers/assertEquals.js';
import { DataTypes } from
'../../../../modules/parsing/data-types/DataTypes.js';
import { findToken } from
'../../../helpers/findToken.js';
import { flatten } from
'../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getRequiredTypesForTokenAdvanced } from
'../../../../modules/parsing/parse-tree-analysis/variable-data-types/getRequiredTypesForTokenAdvanced.js';
import { LogoParser } from
'../../../../modules/parsing/LogoParser.js';
import { prefixWrapper } from
'../../../helpers/prefixWrapper.js';
import { TestParseLogger } from
'../../../helpers/TestParseLogger.js';
await LogoParser.asyncInit();
await DataTypes.asyncInit();

export function testGetRequiredTypesForTokenAdvanced(logger) {
	const cases = [
		{
			'code': `forward :x`,
			'token': {
				'val': 'x'
			}, 'out': 'num(finite)'
		},
		{
			'code': 'jumpTo :x',
			'token': {
				'val': 'x'
			}, 'out': 'list<num(finite)>(minlen=2)'
		},
		{
			'code': 'print mix :x 1.1 0.3',
			'tokenTypes': [
				{
					'token': {'val': 1.1},
					'types': 'num'
				}
			],
			'token': {
				'val': 'x'
			}, 'out': 'alphacolor|num'
		},
		{
			'code': 'print mix :x transparent 0.3',
			'tokenTypes': [
				{
					'token': {'val': 'transparent'},
					'types': 'transparent'
				}
			],
			'token': {
				'val': 'x'
			}, 'out': 'alphacolor'
		},
		{
			'code': `print :x < 4`,
			'tokenTypes': [
				{
					'token': {'val': 4},
					'types': 'int(min=4,max=4)'
				}
			],
			'token': {
				'val': 'x',
			}, 'out': 'num'
		},
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const parseLogger = new TestParseLogger(plogger, caseInfo.code);
		const tree = LogoParser.getParseTree(caseInfo.code, parseLogger);
		if (tree !== undefined) {
			const tokens = flatten(tree);
			const token = findToken(caseInfo.token, tokens, plogger);
			const tokenTypesMap = new Map();
			if (caseInfo.tokenTypes !== undefined) {
				for (const tokenTypesInfo of caseInfo.tokenTypes) {
					const token_ = findToken(tokenTypesInfo.token, tokens, plogger);
					if (token_ === undefined)
						return;
					tokenTypesMap.set(token_, new DataTypes(tokenTypesInfo.types));
				}
			}
			const result = getRequiredTypesForTokenAdvanced(token, tokenTypesMap);
			assertEquals(caseInfo.out, result, plogger);
		}
	});
};