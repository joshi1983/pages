import { DataTypes } from '../../../../../modules/parsing/data-types/DataTypes.js';
import { getCachedParseTreeFromCode } from '../../../../helpers/getCachedParseTreeFromCode.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { getMockTokenValuesMap } from
'./getMockTokenValuesMap.js';
import { getSatisfyingDataTypes } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getSatisfyingDataTypes.js';
import { prefixWrapper } from '../../../../helpers/prefixWrapper.js';
await DataTypes.asyncInit();

export function testGetSatisfyingDataTypes(logger) {
	const cases = [
		{'code': ':x',
			'types': 'bool'
			// :x must be true for this case.  true is a bool.
		},
		{'code': ':x = 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'int(max=3,min=3)'},
		{'code': ':x < 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': ':x <= 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': ':x > 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': ':x >= 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': ':x < "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x <= "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x > "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x >= "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x = "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string(minlen=2)'},
		{'code': ':x = true',
			'tokenTypes': [
				{'token': {'val': true},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': true},
					'value': true
				}
			],
			'types': 'bool'},
		{'code': ':x = false',
			'tokenTypes': [
				{'token': {'val': false},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': false},
					'value': false
				}
			],
			'types': 'bool'},
		{'code': 'equal? :x false',
			'tokenTypes': [
				{'token': {'val': false},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': false},
					'value': false
				}
			],
			'types': 'bool'},
		{'code': 'color? :x', 'types': 'color'},
		{'code': 'string? :x', 'types': 'string'},
		{'code': 'finite? :x', 'types': 'num(finite)'},
		{'code': 'number? :x', 'types': 'num'},
		{'code': 'boolean? :x', 'types': 'bool'},
		{'code': 'list? :x', 'types': 'list'},
		{'code': '(list? :x)', 'types': 'list'},
		{'code': 'list? :y', 'types': undefined},
		{'code': 'or list? :x number? :x', 'types': 'list|num'},
		{'code': 'or list? :x (1 < 2)', 'types': undefined},
		{'code': '(or list? :x list? :x (1 < 2))', 'types': undefined},
		{'code': 'or (1 < 2) list? :x', 'types': undefined},
		{'code': 'and color? :x number? :x', 'types': 'int'},
		{'code': 'and number? :x color? :x', 'types': 'int'},
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const tree = getCachedParseTreeFromCode(caseInfo.code, plogger);
		const conditionToken = tree.root.children[0];
		const tokenTypesMap = getMockTokenTypesMap(tree.root, caseInfo.tokenTypes, plogger);
		const tokenValuesMap = getMockTokenValuesMap(tree.root, caseInfo.tokenValues, plogger);
		const result = getSatisfyingDataTypes(conditionToken, 'x', tokenTypesMap, tokenValuesMap);
		if (result === undefined) {
			if (caseInfo.types !== undefined)
				plogger(`Expected ${caseInfo.types} but got undefined`);
		}
		else {
			const resultString = DataTypes.stringify(result);
			if (caseInfo.types === undefined)
				plogger(`Expected undefined but got ${resultString}`);
			else if (resultString !== caseInfo.types)
				plogger(`Expected ${caseInfo.types} but got ${resultString}`);
		}
	});
};