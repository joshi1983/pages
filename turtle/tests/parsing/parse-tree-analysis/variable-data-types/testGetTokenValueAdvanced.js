import { DeepEquality } from
'../../../../modules/DeepEquality.js';
import { findToken } from
'../../../helpers/findToken.js';
import { flatten } from
'../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getTokenValueAdvanced } from
'../../../../modules/parsing/parse-tree-analysis/variable-data-types/getTokenValueAdvanced.js';
import { LogoParser } from
'../../../../modules/parsing/LogoParser.js';
import { ParseLogger } from
'../../../../modules/parsing/loggers/ParseLogger.js';
import { ParseTreeTokenType } from
'../../../../modules/parsing/ParseTreeTokenType.js';
import { prefixWrapper } from
'../../../helpers/prefixWrapper.js';

export function testGetTokenValueAdvanced(logger) {
	const cases = [
		{'code': `1 + 3`,
			'tokenValues': [
				{
					'token': {
						'val': 1
					}, 'val': 1
				},
				{
					'token': {
						'val': 3
					}, 'val': 3
				}
			],
			'checks': [
				{
					'token': {'val': '+'},
					'val': 4
				}
			]
		},
		{'code': `1 - 3`,
			'tokenValues': [
				{
					'token': {
						'val': 1
					}, 'val': 1
				},
				{
					'token': {
						'val': 3
					}, 'val': 3
				}
			],
			'checks': [
				{
					'token': {'val': '-'},
					'val': -2
				}
			]
		},
		{'code': `to p
	output pi
end

print p`,
			'tokenValues': [
				{
					'token': {
						'val': 'pi'
					}, 'val': 3.14
				},
			],
			'checks': [
				{
					'token': {
						'val': 'p',
						'type': ParseTreeTokenType.PARAMETERIZED_GROUP
					},
					'val': 3.14
				}
			]
		},
		{'code': 'number? 3',
			'tokenValues': [
				{
					'token': {
						'val': 3
					}, 'val': 3
				},
			],
			'checks': [
				{
					'token': {
						'val': 'number?'
					},
					'val': true
				}
			]
		},
		{'code': 'integer? 3',
			'tokenValues': [
				{
					'token': {
						'val': 3
					}, 'val': 3
				},
			],
			'checks': [
				{
					'token': {
						'val': 'integer?'
					},
					'val': true
				}
			]
		}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const parseLogger = new ParseLogger();
		const tree = LogoParser.getParseTree(caseInfo.code, parseLogger);
		if (tree === undefined) {
			plogger(`Failed to parse the code`);
			return;
		}
		const tokens = flatten(tree);
		const tokenValues = new Map();
		for (const tokenValueInfo of caseInfo.tokenValues) {
			const token = findToken(tokenValueInfo.token, tokens, plogger);
			if (token === undefined)
				return;

			tokenValues.set(token, tokenValueInfo.val);
		}
		for (const checkInfo of caseInfo.checks) {
			const token = findToken(checkInfo.token, tokens, plogger);
			if (token === undefined)
				return;

			const result = getTokenValueAdvanced(token, tokenValues);
			if (!DeepEquality.equals(result, checkInfo.val))
				plogger(`Expected ${checkInfo.val} but got ${result}`);
		}
	});
};